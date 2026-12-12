"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { Faro } from "@grafana/faro-web-sdk";
import { parseFaroVisitorEvent, publicPath, visitorIdPattern } from "@/lib/analytics/events";

const allowedHosts = ["adamandp.com", "www.adamandp.com"];
const visitorKey = "dam_visitor_v1";
const sessionKey = "dam_visit_session_v1";
let instance: Faro | null = null;
let initialization: Promise<Faro | null> | null = null;

function enabled() {
  try {
    return process.env.NEXT_PUBLIC_FARO_ENABLED === "true" &&
      allowedHosts.includes(location.hostname) &&
      publicPath(location.pathname) &&
      !/bot|crawler|spider|headless|preview/i.test(navigator.userAgent) &&
      navigator.doNotTrack !== "1" &&
      !(navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl &&
      localStorage.getItem("dam_analytics_opt_out") !== "1";
  } catch {
    return false;
  }
}

function identity() {
  const now = Date.now();
  let visitor: {id:string; expires:number} | null = null;
  let session: {id:string; seen:number; source:string} | null = null;
  try { visitor = JSON.parse(localStorage.getItem(visitorKey) || "null"); } catch {}
  if (!visitor || typeof visitor.id !== "string" || !visitorIdPattern.test(visitor.id) || !Number.isFinite(visitor.expires) || visitor.expires <= now) {
    visitor = {id: crypto.randomUUID(), expires: now + 30 * 86400000};
    localStorage.setItem(visitorKey, JSON.stringify(visitor));
  }
  try { session = JSON.parse(sessionStorage.getItem(sessionKey) || "null"); } catch {}
  if (!session || typeof session.id !== "string" || !visitorIdPattern.test(session.id) || !Number.isFinite(session.seen) || now - session.seen > 30 * 60000) {
    let source = "direct";
    try { if (document.referrer) source = new URL(document.referrer).hostname; } catch {}
    session = {id: crypto.randomUUID(), seen: now, source};
  }
  session.seen = now;
  sessionStorage.setItem(sessionKey, JSON.stringify(session));
  return {visitor: visitor.id, session: session.id, source: session.source};
}

function getFaro(): Promise<Faro | null> {
  if (!enabled()) return Promise.resolve(null);
  if (instance) return Promise.resolve(instance);
  if (initialization) return initialization;
  const initialPath = location.pathname;
  initialization = import("@grafana/faro-web-sdk").then(({initializeFaro, WebVitalsInstrumentation, ErrorsInstrumentation, TransportItemType}) => {
    if (!enabled()) return null;
    instance = initializeFaro({
      url: "https://alloy.adamandp.com/collect",
      app: {name: "dam-portofolio", environment: "production"},
      instrumentations: [new WebVitalsInstrumentation(), new ErrorsInstrumentation()],
      sessionTracking: {enabled: false},
      trackGeolocation: false,
      requestCompression: false,
      preventGlobalExposure: true,
      batching: {enabled: false},
      beforeSend(item) {
        if (!enabled()) return null;
        const meta = {
          app: {name: "dam-portofolio", environment: "production"},
          sdk: item.meta.sdk,
          page: {url: location.origin + (item.type === TransportItemType.MEASUREMENT ? initialPath : location.pathname)}
        };
        if (item.type === TransportItemType.EVENT && "name" in item.payload && item.payload.domain === "visitor_analytics") {
          const event = parseFaroVisitorEvent(item.payload.name, item.payload.attributes);
          if (!event) return null;
          const {event: name, ...fields} = event;
          return {...item, meta: {...meta, page: {url: location.origin + fields.path}}, payload: {
            name, domain: "visitor_analytics", timestamp: item.payload.timestamp,
            attributes: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, String(value)]))
          }};
        }
        if (item.type === TransportItemType.MEASUREMENT && "values" in item.payload && item.payload.type === "web-vitals") {
          const values: Record<string, number> = {};
          for (const name of ["cls", "lcp", "inp", "fcp", "ttfb"]) {
            const value = item.payload.values[name];
            if (typeof value === "number" && Number.isFinite(value) && value >= 0) values[name] = value;
          }
          if (!Object.keys(values).length) return null;
          return {...item, meta, payload: {type: "web-vitals", values, timestamp: item.payload.timestamp}};
        }
        if (item.type === TransportItemType.EXCEPTION && "value" in item.payload && "type" in item.payload) {
          const safeTypes = ["Error", "TypeError", "ReferenceError", "SyntaxError", "RangeError", "URIError", "EvalError"];
          const type = safeTypes.includes(item.payload.type) ? item.payload.type : "Error";
          return {...item, meta, payload: {type, value: "Redacted browser error", timestamp: item.payload.timestamp}};
        }
        return null;
      }
    });
    return instance;
  }).catch(() => null).finally(() => { initialization = null; });
  return initialization;
}

export default function FaroMonitoring() {
  const path = usePathname();
  const lastPath = useRef("");
  const [privacyRevision, setPrivacyRevision] = useState(0);

  useEffect(() => {
    const changed = () => setPrivacyRevision(n => n + 1);
    window.addEventListener("dam-analytics-preference", changed);
    const storageChanged = (event: StorageEvent) => { if (event.key === "dam_analytics_opt_out" || event.key === null) changed(); };
    window.addEventListener("storage", storageChanged);
    return () => {
      window.removeEventListener("dam-analytics-preference", changed);
      window.removeEventListener("storage", storageChanged);
    };
  }, []);

  useEffect(() => {
    if (!publicPath(path) || !enabled()) { lastPath.current = ""; return; }
    let disposed = false;
    let since: number | null = document.visibilityState === "visible" ? performance.now() : null;
    const send = (event: "page_view" | "heartbeat", active_seconds = 0) => {
      if (!instance || !enabled()) return;
      try {
        const ids = identity();
        const width = window.innerWidth;
        const device = width < 640 ? "mobile" : width < 1024 ? "tablet" : "desktop";
        instance.api.pushEvent(event, {...ids, path, device, active_seconds: String(active_seconds)}, "visitor_analytics", {skipDedupe: true});
      } catch { /* Telemetry must not interrupt the website. */ }
    };
    void getFaro().then(faro => {
      if (disposed || !faro || !enabled()) return;
      if (lastPath.current !== path) {
        lastPath.current = path;
        send("page_view");
      }
    });
    const flush = () => {
      if (since === null) return;
      const now = performance.now();
      const seconds = Math.min(60, Math.round((now - since) / 1000));
      since = now;
      if (seconds > 0) send("heartbeat", seconds);
    };
    const visibility = () => {
      if (document.visibilityState === "hidden") { flush(); since = null; }
      else since = performance.now();
    };
    const pagehide = () => { flush(); since = null; };
    const pageshow = (event: PageTransitionEvent) => {
      if (event.persisted && document.visibilityState === "visible") since = performance.now();
    };
    const timer = window.setInterval(flush, 60000);
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("pagehide", pagehide);
    window.addEventListener("pageshow", pageshow);
    return () => {
      disposed = true;
      flush();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", pagehide);
      window.removeEventListener("pageshow", pageshow);
    };
  }, [path, privacyRevision]);
  return null;
}
