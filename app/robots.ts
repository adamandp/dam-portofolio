import type { MetadataRoute } from "next";
import { isIndexableEnvironment, siteUrl } from "@/lib/seo";
export default function robots(): MetadataRoute.Robots {
  if (!isIndexableEnvironment()) return { rules: { userAgent:"*", disallow:"/" } };
  return { rules: { userAgent:"*", allow:"/", disallow:["/api/","/admin-dashboard/","/admin-dashboard","/admin-login","/accounts-dashboard/","/accounts-service/"] }, sitemap:siteUrl+"/sitemap.xml",host:siteUrl };
}
