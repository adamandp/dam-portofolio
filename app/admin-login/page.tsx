import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin-login/admin-login-form";
import { getAdminSession, readSessionCookies } from "@/lib/portfolio-auth";

export const metadata: Metadata = { title: "Admin Login | Dam Portfolio", robots: { index: false, follow: false } };

export default async function Page() {
  const session = await getAdminSession();
  if (session.status === "active") redirect("/admin-dashboard");
  const { refresh } = await readSessionCookies();
  return <AdminLoginForm restore={session.status === "unauthorized" && Boolean(refresh)} mustChangePassword={session.status === "password-change"} />;
}
