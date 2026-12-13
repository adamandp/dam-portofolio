"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Code2, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changeAdminPassword, loginAdmin, logoutAdmin, refreshAdmin } from "@/lib/portfolio-auth-actions";

export function AdminLoginForm({ restore, mustChangePassword }: { restore: boolean; mustChangePassword: boolean }) {
  const [pending, setPending] = useState(restore);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!restore) return;
    let active = true;
    const run = async () => {
      if (!active) return;
      try {
        const result = await refreshAdmin();
        if (!active) return;
        if (result.path) window.location.replace(result.path);
        else setError(result.error ?? "");
      } catch { if (active) setError("Unable to restore session."); }
      finally { if (active) setPending(false); }
    };
    if (navigator.locks) void navigator.locks.request("portfolio-session", run);
    else void run();
    return () => { active = false; };
  }, [restore]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    const value = (key: string) => String(form.get(key) ?? "");
    const run = () => mustChangePassword
      ? changeAdminPassword(value("password"), value("newPassword"), value("confirmPassword"))
      : loginAdmin(value("username").trim(), value("password"));
    try {
      const result = navigator.locks ? await navigator.locks.request("portfolio-session", run) : await run();
      if (result.path) window.location.replace(result.path);
      else setError(result.error ?? "Unable to sign in.");
    } catch { setError("Unable to connect. Please try again."); }
    finally { setPending(false); }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/20 px-5 py-10">
      <section className="flex w-full max-w-sm flex-col gap-6 rounded-xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground"><Code2 className="size-5" /></span>
          <div><p className="text-sm font-semibold">Dam Portfolio</p><p className="text-xs text-muted-foreground">Administration</p></div>
        </div>
        <div><h1 className="text-xl font-semibold tracking-tight">{mustChangePassword ? "Change your password" : "Sign in"}</h1><p className="mt-1 text-sm text-muted-foreground">{mustChangePassword ? "Set a new password before accessing the dashboard." : "Access your portfolio workspace."}</p></div>
        <form onSubmit={submit} className="flex flex-col gap-4">
          {!mustChangePassword && <div className="grid gap-2"><Label htmlFor="username">Username</Label><Input id="username" name="username" autoComplete="username" required maxLength={50} className="h-11 px-3 text-base md:text-sm" /></div>}
          <div className="grid gap-2">
            <Label htmlFor="password">{mustChangePassword ? "Current password" : "Password"}</Label>
            <div className="relative isolate w-full">
              <Input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required className="h-11 w-full px-3 pr-11 text-base md:text-sm" />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                aria-controls="password"
                title={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-1.5 z-10 flex w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              </button>
            </div>
          </div>
          {mustChangePassword && <>
            <div className="grid gap-2"><Label htmlFor="newPassword">New password</Label><Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" required className="h-11 text-base md:text-sm" /></div>
            <div className="grid gap-2"><Label htmlFor="confirmPassword">Confirm password</Label><Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required className="h-11 text-base md:text-sm" /></div>
          </>}
          {error && <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
          <Button type="submit" className="mt-1 h-11 w-full" disabled={pending}>{pending && <LoaderCircle className="animate-spin" />}{pending ? "Please wait…" : mustChangePassword ? "Change password" : "Sign in"}</Button>
          {mustChangePassword && <Button type="button" variant="ghost" disabled={pending} onClick={async () => { await logoutAdmin(); window.location.replace("/admin-login"); }}>Sign out</Button>}
        </form>
      </section>
    </main>
  );
}
