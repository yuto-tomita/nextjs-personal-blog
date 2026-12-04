import type { MetadataRoute } from "next";
import { getAllWorks } from "@/lib/works";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/service", "/works", "/contact"].map((path) => ({
    url: `${site.url}${path}`,
  }));
  const works = getAllWorks().map((work) => ({
    url: `${site.url}/works/${work.slug}`,
  }));
  return [...pages, ...works];
}
