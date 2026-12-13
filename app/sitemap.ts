import type { MetadataRoute } from "next";
import { listPortfolioProjects } from "@/lib/portfolio-projects";
import { isIndexableEnvironment,projectPath,siteUrl } from "@/lib/seo";
export const dynamic="force-dynamic";
export const preferredRegion="sin1";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if(!isIndexableEnvironment()) return [];
  const projects=await listPortfolioProjects(true);
  return [{url:siteUrl},...projects.map(p=>({url:siteUrl+projectPath(p),...(p.updatedAt?{lastModified:p.updatedAt}:{}),images:p.images.filter(s=>s.startsWith("https://"))}))];
}
