import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin-dashboard/admin-dashboard";
import { AdminSession } from "@/components/admin-dashboard/admin-session";
import { listPortfolioProjects } from "@/lib/portfolio-projects";
import { getAdminSession } from "@/lib/portfolio-auth";

export const metadata: Metadata = { title: "Admin Dashboard | Dam Portfolio", robots: { index: false, follow: false } };

export default async function Page() {
  const session = await getAdminSession();
  if (session.status !== "active") redirect("/admin-login");
  return <><AdminSession /><AdminDashboard initialProjects={await listPortfolioProjects()} /></>;
}
