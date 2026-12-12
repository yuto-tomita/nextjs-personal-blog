import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { formatDate, getAllGuides, getGuide } from "@/lib/guides";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";
import { guideGraph, toJsonLd } from "@/lib/structured-data";
import { Section } from "../../_components/section";
import { GuideCta } from "../guide-cta";

type Props = { params: Promise<{ slug: string }> };

// 予約公開: 公開日を過ぎた記事は、再デプロイを待たずにアクセス時に生成する（公開前の slug は 404）
export const dynamicParams = true;
// 日付で公開を判定し直すため、1 時間ごとに作り直す
export const revalidate = 3600;

export function generateStaticParams() {
  return getAllGuides().map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return {};
  const metadata = pageMetadata({
    title: guide.title,
    description: guide.description,
    path: `/guides/${guide.slug}`,
  });
  return {
    ...metadata,
    authors: [{ name: site.nameJa, url: site.url }],
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: guide.published,
      ...(guide.updated && { modifiedTime: guide.updated }),
      authors: [site.nameJa],
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const others = getAllGuides().filter((item) => item.slug !== guide.slug);

  return (
    <article>
      <header className="section-y bg-paper">
        <div className="container-x">
          <Link
            href="/guides"
            className="text-label font-bold tracking-[0.08em] text-sub uppercase hover:text-ink"
          >
            ← Guides
          </Link>
          <h1 className="mt-8 max-w-[56rem] text-[1.75rem] leading-snug font-bold tracking-[0.04em] md:text-4xl">
            {guide.title}
          </h1>
          <p className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-sub">
            <span>
              公開日{" "}
              <time dateTime={guide.published} className="tabular-nums">
                {formatDate(guide.published)}
              </time>
            </span>
            {guide.updated && (
              <span>
                更新日{" "}
                <time dateTime={guide.updated} className="tabular-nums">
                  {formatDate(guide.updated)}
                </time>
              </span>
            )}
            <span>
              著者{" "}
              <Link
                href="/#profile"
                className="underline underline-offset-4 hover:text-ink"
              >
                {site.nameJa}
              </Link>
            </span>
          </p>
        </div>
      </header>

      <Section tone="gray">
        <div className="markdown max-w-[56rem] rounded-lg border border-line bg-card p-6 md:p-12">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {guide.content}
          </ReactMarkdown>
        </div>

        <GuideCta service={guide.service} />

        {others.length > 0 && (
          <nav
            aria-labelledby="other-guides"
            className="mt-10 max-w-[56rem] md:mt-14"
          >
            <h2 id="other-guides" className="text-sm font-bold">
              ほかのガイド
            </h2>
            <ul className="mt-4 space-y-3">
              {others.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/guides/${item.slug}`}
                    className="text-body underline underline-offset-4 hover:text-sub"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </Section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(guideGraph(guide)) }}
      />
    </article>
  );
}
