import type { MetadataRoute } from "next";
import { site } from "@/features/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }, sitemap: `${site.url}/sitemap.xml` };
}
