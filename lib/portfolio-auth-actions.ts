"use server";

import { accountsRequest, clearSession, readAdminProfile, readSessionCookies, REQUIRED_ROLE, revokeSession, storeSession } from "./portfolio-auth";

type AuthResult = { path?: "/admin-dashboard" | "/admin-login"; error?: string; expired?: boolean };

function outcome(status: string): AuthResult {
  if (status === "active") return { path: "/admin-dashboard" };
  if (status === "password-change") return { path: "/admin-login" };
  if (status === "unavailable") return { error: "Accounts Service is temporarily unavailable." };
  return { error: "Access denied. An administrator account is required.", expired: true };
}

export async function loginAdmin(username: string, password: string): Promise<AuthResult> {
  if (typeof username !== "string" || !/^[A-Za-z0-9_.-]{3,50}$/.test(username) || typeof password !== "string" || Buffer.byteLength(password) < 8 || Buffer.byteLength(password) > 72) return { error: "Invalid username or password." };
  try {
    const response = await accountsRequest("/auth/login", { method: "POST", body: JSON.stringify({ username, password, role: REQUIRED_ROLE }) });
    if (response.status === 429) return { error: "Too many attempts. Try again later." };
    if (response.status === 401 || response.status === 403) return { error: "Invalid credentials or access denied." };
    if (response.status === 400 || response.status === 422) return { error: "Invalid username, password, or account role." };
    if (!response.ok) return { error: "Accounts Service is temporarily unavailable." };
    return outcome((await storeSession(response)).status);
  } catch { return { error: "Accounts Service is temporarily unavailable." }; }
}

export async function refreshAdmin(): Promise<AuthResult> {
  const { access, refresh } = await readSessionCookies();
  const current = await readAdminProfile(access);
  if (current.status === "unavailable") return outcome(current.status);
  if (current.status === "password-change") return outcome(current.status);
  if (current.status === "active" && access) {
    // Expiry is only a refresh scheduling hint; authorization is always verified by Accounts Service.
    try {
      const payload: unknown = JSON.parse(Buffer.from(access.split(".")[1], "base64url").toString());
      if (payload && typeof payload === "object" && "exp" in payload && typeof payload.exp === "number" && payload.exp > Date.now()/1000 + 120) return outcome(current.status);
    } catch { /* refresh when the expiry hint is unavailable */ }
  }
  if (!refresh) { await clearSession(); return { error: "Session expired. Sign in again.", expired: true }; }
  try {
    const response = await accountsRequest("/sessions/refresh", { method: "POST", headers: { Cookie: "refreshToken=" + refresh } });
    if (response.status === 401 || response.status === 403) { await clearSession(); return { error: "Session expired. Sign in again.", expired: true }; }
    if (!response.ok) return { error: "Accounts Service is temporarily unavailable." };
    const result = await storeSession(response);
    if (result.status === "unauthorized") await clearSession();
    return outcome(result.status);
  } catch { return { error: "Accounts Service is temporarily unavailable." }; }
}

export async function logoutAdmin(): Promise<AuthResult> {
  const { access, refresh } = await readSessionCookies();
  const revoked = await revokeSession(access, refresh);
  await clearSession();
  return { path: "/admin-login", ...(revoked ? {} : { error: "Signed out locally; remote session revocation could not be confirmed." }) };
}

export async function changeAdminPassword(currentPassword: string, newPassword: string, confirmPassword: string): Promise<AuthResult> {
  if (typeof currentPassword !== "string" || typeof newPassword !== "string" || newPassword !== confirmPassword || ![currentPassword, newPassword].every(value => Buffer.byteLength(value) >= 8 && Buffer.byteLength(value) <= 72)) return { error: "Passwords must match and be 8–72 bytes." };
  const { access } = await readSessionCookies();
  const session = await readAdminProfile(access);
  if (!access || session.status !== "password-change") return { error: "Password change is not authorized." };
  try {
    const response = await accountsRequest("/users/me/password", { method: "PUT", headers: { Authorization: "Bearer " + access }, body: JSON.stringify({ currentPassword, newPassword }) });
    if (!response.ok) return { error: "Unable to change password. Check your current password." };
    await clearSession();
    return { path: "/admin-login" };
  } catch { return { error: "Accounts Service is temporarily unavailable." }; }
}
