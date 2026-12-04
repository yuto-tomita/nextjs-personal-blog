import type { MetadataRoute } from "next";
import { getAllWorks } from "@/lib/works";
import { site } from "@/lib/site";

/** 静的書き出し（output: "export"）ではビルド時にファイルとして出力する */
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/contact"].map((path) => ({
    url: `${site.url}${path}`,
  }));
  const works = getAllWorks().map((work) => ({
    url: `${site.url}/works/${work.slug}`,
  }));
  return [...pages, ...works];
}
