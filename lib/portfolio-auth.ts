import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

const REQUIRED_ROLE = "ADMIN_DASHBOARD";
const ACCESS_COOKIE = "portfolio_access";
const REFRESH_COOKIE = "portfolio_refresh";
const cookieOptions = { httpOnly: true, secure: process.env.PORTFOLIO_INSECURE_HTTP_PREVIEW !== "1", sameSite: "lax" as const, path: "/" };

export type AdminProfile = { id: string; username: string | null; mustChangePassword: boolean };
type SessionResult = { status: "active" | "password-change"; profile: AdminProfile } | { status: "unauthorized" | "unavailable" };

export async function accountsRequest(path: string, options: RequestInit = {}) {
  const base = new URL(process.env.ACCOUNTS_SERVICE_URL ?? "https://dam-portofolio-as.vercel.app");
  const isLocalPreview = process.env.PORTFOLIO_PLAYGROUND === "1" && base.origin === "http://127.0.0.1:3738";
  if ((!isLocalPreview && base.protocol !== "https:") || base.username || base.password || base.search || base.hash) throw new Error("Invalid Accounts Service URL");
  return fetch(base.origin + path, {
    ...options, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(12000),
    headers: { "Content-Type": "application/json", "X-Accounts-CSRF": "1", ...options.headers },
  });
}

function dataFrom(value: unknown): unknown {
  return value && typeof value === "object" && "data" in value ? value.data : null;
}

export async function readAdminProfile(token?: string): Promise<SessionResult> {
  if (!token) return { status: "unauthorized" };
  try {
    const response = await accountsRequest("/users/me", { headers: { Authorization: "Bearer " + token } });
    if (response.status === 401 || response.status === 403) return { status: "unauthorized" };
    if (!response.ok) return { status: "unavailable" };
    const data = dataFrom(await response.json());
    if (!data || typeof data !== "object" || !("id" in data) || typeof data.id !== "string" ||
        !("role" in data) || data.role !== REQUIRED_ROLE ||
        !("isActive" in data) || data.isActive !== true ||
        !("isGuest" in data) || data.isGuest !== false ||
        !("mustChangePassword" in data) || typeof data.mustChangePassword !== "boolean") return { status: "unauthorized" };
    const profile = { id: data.id, username: "username" in data && typeof data.username === "string" ? data.username : null, mustChangePassword: data.mustChangePassword };
    return { status: profile.mustChangePassword ? "password-change" : "active", profile };
  } catch { return { status: "unavailable" }; }
}

export async function readSessionCookies() {
  const jar = await cookies();
  return { access: jar.get(ACCESS_COOKIE)?.value, refresh: jar.get(REFRESH_COOKIE)?.value };
}

export const getAdminSession = cache(async () => readAdminProfile((await readSessionCookies()).access));

export async function storeSession(response: Response) {
  const data = dataFrom(await response.json());
  const access = data && typeof data === "object" && "accessToken" in data ? data.accessToken : null;
  const refresh = response.headers.getSetCookie().map(cookie => /^refreshToken=([^;]+)/.exec(cookie)?.[1]).find(Boolean);
  if (typeof access !== "string" || !access || !refresh) return { status: "unauthorized" } as const;
  const session = await readAdminProfile(access);
  if (session.status !== "active" && session.status !== "password-change") {
    await revokeSession(access, refresh);
    return session;
  }
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, access, { ...cookieOptions, maxAge: 900 });
  jar.set(REFRESH_COOKIE, refresh, { ...cookieOptions, maxAge: 7 * 86400 });
  return session;
}

export async function clearSession() {
  const jar = await cookies();
  for (const name of [ACCESS_COOKIE, REFRESH_COOKIE]) jar.set(name, "", { ...cookieOptions, maxAge: 0 });
}

export async function revokeSession(access?: string, refresh?: string) {
  if (!access && !refresh) return true;
  try {
    const response = await accountsRequest("/auth/logout", {
      method: "POST", headers: { ...(access ? { Authorization: "Bearer " + access } : {}), ...(refresh ? { Cookie: "refreshToken=" + refresh } : {}) },
    });
    return response.ok || response.status === 401;
  } catch { return false; }
}

export { REQUIRED_ROLE };
