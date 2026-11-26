import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAllWorks, getWork } from "@/lib/works";
import { pageMetadata } from "@/lib/metadata";
import { MoreLink } from "../../_components/more-link";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllWorks().map((work) => ({ slug: work.slug }));
}

/** params は通常デコード済みだが、%7E 等のエンコード済み値にも対応する */
function resolveSlug(raw: string) {
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const work = getWork(resolveSlug((await params).slug));
  if (!work) return {};
  return pageMetadata({
    title: work.title,
    description: `${work.period}｜${work.title}`,
    path: `/works/${work.slug}`,
  });
}

export default async function WorkDetailPage({ params }: Props) {
  const work = getWork(resolveSlug((await params).slug));
  if (!work) notFound();

  return (
    <article className="container-x pt-20 md:pt-32">
      <Link
        href="/works"
        className="text-xs tracking-[0.25em] text-sub uppercase hover:text-ink"
      >
        ← Works
      </Link>

      <header className="mt-10 grid gap-8 border-b border-ink pb-12 md:grid-cols-12">
        <div className="md:col-span-9">
          <p className="text-sm text-sub tabular-nums">
            {work.period}
            {work.isSideJob && (
              <span className="ml-3 rounded-full bg-ink px-3 py-1 text-xs text-paper">
                副業
              </span>
            )}
          </p>
          <h1 className="mt-6 text-2xl leading-snug font-bold tracking-tight md:text-4xl">
            {work.title}
          </h1>
        </div>
        <ul className="flex flex-wrap content-start gap-2 md:col-span-3">
          {work.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-line px-3 py-1 text-xs text-sub"
            >
              {tag}
            </li>
          ))}
        </ul>
      </header>

      <div className="grid md:grid-cols-12">
        <div className="markdown pt-12 md:col-span-8 md:col-start-4">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {work.content}
          </ReactMarkdown>
          <div className="mt-16 flex flex-wrap gap-x-10 border-t border-line pt-6">
            <MoreLink href="/works">実績一覧へ戻る</MoreLink>
            <MoreLink href="/service">提供サービスを見る</MoreLink>
          </div>
        </div>
      </div>
    </article>
  );
}
