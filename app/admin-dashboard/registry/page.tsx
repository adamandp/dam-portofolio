import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/portfolio-auth";
import { listPortfolioProjects } from "@/lib/portfolio-projects";
import { getRegistry } from "@/lib/portfolio-registry";
import { AdminSession } from "@/components/admin-dashboard/admin-session";
import { ProjectRegistry } from "@/components/admin-dashboard/project-registry";
export const metadata: Metadata = {title:"Project Registry | Dam Portfolio",robots:{index:false,follow:false}};
export default async function Page(){
  if((await getAdminSession()).status!=="active") redirect("/admin-login");
  const [projects,registry]=await Promise.all([listPortfolioProjects(),getRegistry()]);
  return <><AdminSession/><ProjectRegistry projects={projects} initialRegistry={registry}/></>;
}
