import type { MetadataRoute } from "next";
import { getAllWorks } from "@/lib/works";
import { getAllGuides } from "@/lib/guides";
import { site } from "@/lib/site";
import { isAnalyticsEnabled } from "@/lib/analytics";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/guides",
    ...(isAnalyticsEnabled() ? ["/privacy"] : []),
  ].map((path) => ({
    url: `${site.url}${path}`,
  }));
  const works = getAllWorks().map((work) => ({
    url: `${site.url}/works/${work.slug}`,
  }));
  const guides = getAllGuides().map((guide) => ({
    url: `${site.url}/guides/${guide.slug}`,
    lastModified: guide.updated ?? guide.published,
  }));
  return [...pages, ...works, ...guides];
}
