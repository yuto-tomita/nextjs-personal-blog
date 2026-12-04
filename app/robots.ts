import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** 静的書き出し（output: "export"）ではビルド時にファイルとして出力する */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
