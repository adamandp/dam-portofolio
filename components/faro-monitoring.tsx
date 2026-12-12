"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { publicPath } from "@/lib/analytics/events";

const allowedHosts = ["adamandp.com", "www.adamandp.com"];
let initializing = false;

function enabled() {
  try {
    return process.env.NEXT_PUBLIC_FARO_ENABLED === "true" &&
      allowedHosts.includes(location.hostname) &&
      publicPath(location.pathname) &&
      navigator.doNotTrack !== "1" &&
      !(navigator as Navigator & {globalPrivacyControl?: boolean}).globalPrivacyControl &&
      localStorage.getItem("dam_analytics_opt_out") !== "1";
  } catch {
    return false;
  }
}

export default function FaroMonitoring() {
  const path = usePathname();
  useEffect(() => {
    if (initializing || !publicPath(path) || !enabled()) return;
    initializing = true;
    const initialPath = path;
    void import("@grafana/faro-web-sdk").then(({initializeFaro, WebVitalsInstrumentation, ErrorsInstrumentation, TransportItemType}) => {
      if (!enabled()) { initializing = false; return; }
      initializeFaro({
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
    }).catch(() => { initializing = false; });
  }, [path]);
  return null;
}
