import type { Metadata } from "next";
import { ContactCta } from "../../_components/contact-cta";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAllWorks, getWork } from "@/lib/works";
import { pageMetadata } from "@/lib/metadata";
import { ButtonLink, MoreLinks } from "../../_components/more-link";
import { Section } from "../../_components/section";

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
    <article>
      <header className="section-y bg-paper">
        <div className="container-x">
          <Link
            href="/works"
            className="text-[13px] font-bold tracking-[0.08em] text-sub uppercase hover:text-ink"
          >
            ← Works
          </Link>
          <p className="mt-8 flex items-center gap-3 text-sm text-sub tabular-nums">
            {work.period}
            {work.isSideJob && (
              <span className="rounded-full bg-ink px-3 py-0.5 text-xs text-paper">
                副業
              </span>
            )}
          </p>
          <h1 className="mt-3 max-w-[56rem] text-[1.75rem] leading-snug font-bold tracking-[0.04em] md:text-4xl">
            {work.title}
          </h1>
          <ul className="mt-6 flex flex-wrap gap-2">
            {work.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-line px-3 py-0.5 text-xs text-sub"
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </header>

      <Section tone="gray">
        <div className="markdown max-w-[56rem] rounded-lg border border-line bg-card p-6 md:p-12">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {work.content}
          </ReactMarkdown>
        </div>
        <MoreLinks>
          <ButtonLink href="/works">実績一覧へ戻る</ButtonLink>
          <ButtonLink href="/service">提供サービスを見る</ButtonLink>
        </MoreLinks>
      </Section>
      <ContactCta />
    </article>
  );
}
