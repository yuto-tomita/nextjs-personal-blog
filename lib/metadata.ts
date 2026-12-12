import type { Metadata } from "next";
import { site } from "./site";

/**
 * ページ固有の metadata を作る。
 * openGraph / twitter はルートから浅くマージされ丸ごと置き換わるため、共通項目もここで毎回指定する。
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = title ? `${title} | ${site.name}` : site.title;
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "ja_JP",
      title: fullTitle,
      description,
      url: path,
      // ページごとに openGraph を書くとルートの画像が引き継がれないため、毎回指定する
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: site.ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      creator: "@qualidea04",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
  };
}
