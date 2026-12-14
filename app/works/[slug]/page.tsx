import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAllWorks, getWork } from "@/lib/works";
import { servicePath, services } from "@/lib/services";
import { pageMetadata } from "@/lib/metadata";
import { toJsonLd, workGraph } from "@/lib/structured-data";
import { ButtonLink, MoreLinks } from "../../_components/more-link";
import { Section } from "../../_components/section";
import { WorkFigure, hasWorkFigure } from "./figures";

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
    description: work.summary,
    path: `/works/${work.slug}`,
  });
}

export default async function WorkDetailPage({ params }: Props) {
  const work = getWork(resolveSlug((await params).slug));
  if (!work) notFound();
  // この実績を「関連する実績」に挙げている提供サービス（lib/services.ts の works が正本）
  const relatedServices = services.filter((service) =>
    service.works.includes(work.slug),
  );

  return (
    <article>
      <header className="section-y bg-paper">
        <div className="container-x">
          <Link
            href="/#works"
            className="text-label font-bold tracking-[0.08em] text-sub uppercase hover:text-ink"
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
          {!work.isSideJob && (
            <p className="mt-2 text-sm text-sub">
              在籍企業（{work.org}）での担当業務
            </p>
          )}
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
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              // ```figure の中に図の名前を書くと、figures.tsx の図に置き換える
              pre({ node, children, ...props }) {
                const code = node?.children[0];
                if (
                  code?.type === "element" &&
                  code.tagName === "code" &&
                  [code.properties.className].flat().includes("language-figure")
                ) {
                  const first = code.children[0];
                  const name = first?.type === "text" ? first.value.trim() : "";
                  if (hasWorkFigure(name)) return <WorkFigure name={name} />;
                }
                return <pre {...props}>{children}</pre>;
              },
            }}
          >
            {work.content}
          </ReactMarkdown>
        </div>
        {relatedServices.length > 0 && (
          <nav
            aria-labelledby="related-services"
            className="mt-10 max-w-[56rem] md:mt-14"
          >
            <h2 id="related-services" className="text-xl font-bold">
              この経験を活かせる提供サービス
            </h2>
            <MoreLinks>
              {relatedServices.map((service) => (
                <ButtonLink key={service.slug} href={servicePath(service)}>
                  {`${service.titleJa}について見る`}
                </ButtonLink>
              ))}
            </MoreLinks>
          </nav>
        )}
        <MoreLinks>
          <ButtonLink href="/#works">実績一覧へ戻る</ButtonLink>
          <ButtonLink href="/#contact" variant="solid">
            同じような課題を相談する
          </ButtonLink>
        </MoreLinks>
      </Section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(workGraph(work)) }}
      />
    </article>
  );
}
