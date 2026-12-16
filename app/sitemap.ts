import type { MetadataRoute } from "next";
import { getAllWorks } from "@/lib/works";
import { getAllGuides } from "@/lib/guides";
import { site } from "@/lib/site";
import { servicePath, services } from "@/lib/services";

// 予約公開のガイドを公開日に載せるため、1 時間ごとに作り直す
export const revalidate = 3600;

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/guides", "/ai-use-cases", "/about", "/privacy"].map((path) => ({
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
