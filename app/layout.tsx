import type { Metadata } from "next";
import { Inter, Noto_Sans_JP } from "next/font/google";
import { Header } from "./_components/header";
import { Footer } from "./_components/footer";
import { Analytics } from "./_components/analytics/analytics";
import { getAllGuides } from "@/lib/guides";
import { getAllWorks } from "@/lib/works";
import { servicePath, services } from "@/lib/services";
import { site } from "@/lib/site";
import { pageMetadata } from "@/lib/metadata";
import { siteGraph, toJsonLd } from "@/lib/structured-data";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const noto = Noto_Sans_JP({
  weight: ["400", "700"],
  variable: "--font-noto",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  ...pageMetadata({ description: site.description, path: "/" }),
  // favicon は設定しない（ご本人の希望。app/ にもアイコン画像を置かない）
};

/** 計測で送ってよい既知のページのパス（これ以外の URL は固定値で送る） */
function knownPaths() {
  return [
    "/",
    "/guides",
    "/ai-use-cases",
    "/about",
    "/privacy",
    ...getAllGuides().map((guide) => `/guides/${guide.slug}`),
    ...services.map(servicePath),
    ...getAllWorks().map((work) => `/works/${work.slug}`),
  ];
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="ja"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${noto.variable}`}
    >
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
        >
          本文へスキップ
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <Analytics knownPaths={knownPaths()} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(siteGraph()) }}
        />
      </body>
    </html>
  );
}
