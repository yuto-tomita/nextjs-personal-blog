import type { Metadata } from "next";
import Image from "next/image";
import { Section } from "./_components/section";
import { WorkList } from "./_components/work-list";
import { CaseStudyList } from "./_components/case-study-list";
import { ButtonLink, MoreLinks } from "./_components/more-link";
import {
  ProcessSections,
  ServiceSections,
} from "./_components/service-sections";
import { ContactForm } from "./_components/contact/contact-form";
import { getWorksByCareer } from "@/lib/works";
import { caseStudies } from "@/lib/case-studies";
import { site } from "@/lib/site";
import { homeGraph, toJsonLd } from "@/lib/structured-data";

/**
 * トップだけ、検索結果に画像のサムネイルを出さない（プロフィールの顔写真を検索結果に出さないため）。
 * ページ自体は従来どおり index / follow。ほかのページには引き継がない。
 */
export const metadata: Metadata = {
  robots: { index: true, follow: true, "max-image-preview": "none" },
};

export default function Home() {
  // 主な実績（課題 → やったこと → 結果）に出したものは「その他の実績」に重ねて出さない
  const featured = new Set(
    caseStudies.flatMap((item) => (item.workSlug ? [item.workSlug] : [])),
  );
  const otherWorksByCareer = getWorksByCareer()
    .map(({ career, works }) => ({
      career,
      works: works.filter((work) => !featured.has(work.slug)),
    }))
    .filter((group) => group.works.length > 0);

  return (
    <>
      {/* Hero */}
      {/*
        背景は装飾なので CSS 背景で敷く。波は画像の右下にあるため、PC は右下を基準に置き、
        左（文字側）から白を重ねて文字の可読性を保つ。スマホは縦長で文字が全幅にかかるので、
        下寄せにして上（文字側）を白く強めに覆い、波は下端にだけ見せる。
      */}
      <section className="relative isolate overflow-hidden bg-paper bg-[url(/images/hero-background.webp)] bg-cover bg-[position:75%_bottom] bg-no-repeat section-y md:bg-[position:right_bottom]">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-b from-white/90 via-white/75 to-white/35 md:bg-linear-to-r md:from-white/85 md:via-white/55 md:to-white/0"
        />
        <div className="container-x md:py-8">
          <p className="text-label font-bold tracking-[0.08em] text-sub uppercase">
            {site.nameJa} / {site.name} — {site.jobTitle}
          </p>
          <h1 className="mt-6 text-[clamp(1.75rem,6vw,4.25rem)] leading-[1.3] font-bold tracking-[0.02em]">
            AI と業務システムを、
            <br className="hidden sm:block" />
            試作で終わらせず「毎日使える」ところまで。
          </h1>
          <p className="mt-8 max-w-[46rem] text-base leading-[1.9] md:mt-10 md:text-lg">
            エンジニア歴 7
            年、事業会社ではテックリードも担当。要件の整理から開発、運用まで、相談を受けた本人が一人で担当します。
          </p>
          <p className="mt-4 max-w-[46rem] text-sm leading-relaxed text-sub md:text-base">
            社内にエンジニアがいない会社の、AI
            の導入と既存システムの改善をお手伝いしています。
          </p>
          <MoreLinks>
            <ButtonLink href="#contact" variant="solid">
              無料で相談する
            </ButtonLink>
            <ButtonLink href="#service">提供サービスを見る</ButtonLink>
          </MoreLinks>
          <p className="mt-5 max-w-[46rem] text-sm leading-relaxed text-sub">
            要件が固まっていなくても大丈夫です。内容を確認し、メールで進め方をご案内します。
            <br />
            初回のご相談とお見積りは無料です（制作・調査の作業は有料です）。
          </p>
        </div>
      </section>

      {/* Service / Pricing */}
      <ServiceSections />

      {/* Profile */}
      <Section
        id="profile"
        tone="gray"
        no="03"
        label="Profile"
        title="プロフィール"
      >
        <div className="grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="relative aspect-square overflow-hidden rounded-lg bg-card md:col-span-4">
            <Image
              src="/profile.jpg"
              alt={`${site.nameJa}のポートレート`}
              fill
              sizes="(min-width: 768px) 30vw, 100vw"
              className="object-cover"
              priority
              // 最適化版（/_next/image）ではなく /profile.jpg をそのまま使い、検索に出さないヘッダーを確実に付ける
              unoptimized
            />
          </div>
          <div className="md:col-span-8">
            <p className="text-xl font-bold">
              {site.nameJa}
              <span className="ml-3 text-sm font-normal text-sub">
                {site.name}
              </span>
            </p>
            <p className="mt-1 text-sm text-sub">{site.jobTitle}</p>
            <div className="mt-6 max-w-[46rem] space-y-4 text-body leading-[1.9]">
              <p>
                フロントエンド領域を得意とするソフトウェアエンジニアです。2019
                年から IT
                業界に従事し、インフラの運用保守、受託開発、事業会社におけるプロダクト開発を経験してきました。
              </p>
              <p>
                Vue.js・TypeScript
                を中心としたフロントエンド開発を得意とし、バックエンド開発、データベース設計、技術選定、開発環境の構築、チームリードなど、プロダクト開発に必要な領域を幅広く担当してきました。
              </p>
              <p>
                現在は都内のヘルスケアテックカンパニーでプロダクト開発と、生成
                AI
                を活用した業務改善に取り組んでいます。機能を実装するだけでなく、事業や現場の課題を理解し、課題の特定から解決策の設計・実装・運用まで一貫して取り組むことを大切にしています。
              </p>
              <p>
                また、個人事業主として、社内にエンジニアがいない会社の AI
                の導入や業務システムの改善に携わっています。
              </p>
            </div>
          </div>
        </div>

        <dl className="mt-10 divide-y divide-line rounded-lg border border-line bg-card px-6 md:mt-14 md:px-8">
          {site.career.map((item) => (
            <div
              key={item.period}
              className="grid gap-1 py-5 text-sm md:grid-cols-[11rem_1fr_auto] md:items-center md:gap-8"
            >
              <dt className="text-sub tabular-nums">{item.period}</dt>
              <dd className="font-bold">{item.role}</dd>
              <dd className="text-sub">{item.org}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {/* Works */}
      <Section
        id="works"
        no="04"
        label="Works"
        title="実績"
        lead="主なサービスにつながる 3 件を、課題・やったこと・結果の順にまとめています。そのほかの実績は、経歴ごとに下に並べています。"
      >
        <CaseStudyList />

        <h3 className="mt-16 text-xl font-bold md:mt-20">その他の実績</h3>
        <div className="mt-8 grid gap-12 md:gap-16">
          {otherWorksByCareer.map(({ career, works }, index) => (
            <section
              key={career.org}
              aria-labelledby={`career-${index}`}
              className="grid gap-6 border-t border-line pt-8 md:grid-cols-[16rem_1fr] md:gap-12 md:pt-10"
            >
              <header>
                <p className="text-sm text-sub tabular-nums">{career.period}</p>
                <h4
                  id={`career-${index}`}
                  className="mt-2 text-lg leading-snug font-bold md:text-xl"
                >
                  {career.org}
                </h4>
                <p className="mt-2 text-sm text-sub">{career.role}</p>
              </header>
              <WorkList works={works} />
            </section>
          ))}
        </div>
      </Section>

      {/* Process / Why / FAQ / Skills */}
      <ProcessSections />

      {/* Contact */}
      <Section
        id="contact"
        tone="gray"
        no="09"
        label="Contact"
        title="ご相談・お見積り"
        lead="要件が固まっていなくても大丈夫です。内容を確認し、ご入力いただいたメールアドレスに、メールで進め方をご案内します。"
      >
        <div className="max-w-[56rem]">
          <ul className="mb-6 grid gap-2 text-sm leading-relaxed">
            <li className="flex gap-3">
              <span
                aria-hidden
                className="mt-[0.7em] h-px w-3 shrink-0 bg-ink"
              />
              初回のご相談とお見積りは無料です。制作・調査の作業は、お見積りに合意いただいてから有料で進めます。
            </li>
            <li className="flex gap-3">
              <span
                aria-hidden
                className="mt-[0.7em] h-px w-3 shrink-0 bg-ink"
              />
              業務委託契約書や
              NDA（秘密保持契約）の締結にも対応しています。貴社でご用意の書式でもかまいません。
            </li>
          </ul>
          <ContactForm />
        </div>
      </Section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(homeGraph()) }}
      />
    </>
  );
}
