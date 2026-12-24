import type { MetadataRoute } from "next";
import { getPublicNotices } from "@/features/content";
import { courses } from "@/features/courses";
import { site } from "@/features/site";
import { topics } from "@/features/topics";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/courses", ...courses.map((course) => `/courses/${course.slug}`), "/practice", ...topics.map((topic) => `/practice/${topic.slug}`), "/resources", "/notices", "/verify-certificate", "/privacy", "/terms"];
  return [...pages.map((page) => ({ url: `${site.url}${page}` })), ...(await getPublicNotices()).map((notice) => ({ url: `${site.url}/notices/${notice.slug}`, lastModified: notice.updatedAt }))];
}
