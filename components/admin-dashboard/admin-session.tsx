"use client";

import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutAdmin, refreshAdmin } from "@/lib/portfolio-auth-actions";

export function AdminSession() {
  useEffect(() => {
    let active = true;
    let busy = false;
    async function check() {
      if (!active || busy || document.visibilityState === "hidden") return;
      busy = true;
      try {
        const run = async () => {
          if (!active) return;
          const result = await refreshAdmin();
          if (active && (result.expired || result.path === "/admin-login")) window.location.replace("/admin-login");
        };
        if (navigator.locks) await navigator.locks.request("portfolio-session", run);
        else await run();
      } catch { /* transient network failure: server guards remain authoritative */ }
      finally { busy = false; }
    }
    const timer = window.setInterval(() => void check(), 60_000);
    document.addEventListener("visibilitychange", check);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, []);
  return null;
}

export function AdminLogoutButton() {
  const [pending, setPending] = useState(false);
  async function logout() {
    setPending(true);
    try {
      const run = () => logoutAdmin();
      const result = navigator.locks ? await navigator.locks.request("portfolio-session", run) : await run();
      if (result.error) window.alert(result.error);
      window.location.replace("/admin-login");
    } catch { setPending(false); }
  }
  return <Button type="button" variant="ghost" size="icon-sm" aria-label="Sign out" title="Sign out" disabled={pending} onClick={logout}><LogOut /></Button>;
}
