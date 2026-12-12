import Link from "next/link";
import { Section } from "../_components/section";
import { GuideCta } from "./guide-cta";
import { formatDate, getAllGuides } from "@/lib/guides";
import { pageMetadata } from "@/lib/metadata";

// 予約公開の記事を公開日に一覧へ出すため、1 時間ごとに作り直す
export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "ガイド",
  description:
    "ホームページ制作のご依頼前の準備や、お問い合わせフォームのメールが届かないときの確認手順など、ご相談の前によくある疑問にお答えする記事の一覧です。",
  path: "/guides",
});

export default function GuidesPage() {
  const guides = getAllGuides();

  return (
    <Section
      label="Guides"
      title="ガイド"
      as="h1"
      lead="ご依頼の前によくいただく疑問に、公開前の点検で実際に確認している項目を添えてお答えします。"
    >
      <ul className="grid max-w-[56rem] gap-3">
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link
              href={`/guides/${guide.slug}`}
              className="group block rounded-lg border border-line bg-card p-6 transition-colors hover:border-ink md:p-8"
            >
              <time
                dateTime={guide.published}
                className="text-sm text-sub tabular-nums"
              >
                {formatDate(guide.published)}
              </time>
              <h2 className="mt-2 text-lg leading-snug font-bold group-hover:underline md:text-xl">
                {guide.title}
              </h2>
              <p className="mt-3 text-sm leading-[1.9] text-sub">
                {guide.description}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <GuideCta />
    </Section>
  );
}
