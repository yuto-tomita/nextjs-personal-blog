import type { MetadataRoute } from "next";
import { getAllWorks } from "@/lib/works";
import { getAllGuides } from "@/lib/guides";
import { site } from "@/lib/site";
import { servicePath, services } from "@/lib/services";
import { isAnalyticsEnabled } from "@/lib/analytics";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    "",
    "/guides",
    ...(isAnalyticsEnabled() ? ["/privacy"] : []),
  ].map((path) => ({
    url: `${site.url}${path}`,
  }));
  const servicePages = services.map((service) => ({
    url: `${site.url}${servicePath(service)}`,
  }));
  const works = getAllWorks().map((work) => ({
    url: `${site.url}/works/${work.slug}`,
  }));
  const guides = getAllGuides().map((guide) => ({
    url: `${site.url}/guides/${guide.slug}`,
    lastModified: guide.updated ?? guide.published,
  }));
  return [...pages, ...servicePages, ...works, ...guides];
}
