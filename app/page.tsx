import Image from "next/image";
import { Section } from "./_components/section";
import { WorkList } from "./_components/work-list";
import { ButtonLink, MoreLinks } from "./_components/more-link";
import { ServiceSections } from "./_components/service-sections";
import { ContactForm } from "./_components/contact/contact-form";
import { getWorksByCareer } from "@/lib/works";
import { site } from "@/lib/site";
import { homeGraph, toJsonLd } from "@/lib/structured-data";

export default function Home() {
  const worksByCareer = getWorksByCareer();

  return (
    <>
      {/* Hero */}
      <section className="section-y bg-paper">
        <div className="container-x md:py-8">
          <p className="text-label font-bold tracking-[0.08em] text-sub uppercase">
            {site.nameJa} / {site.name} — {site.jobTitle}
          </p>
          <h1 className="mt-6 text-[clamp(1.75rem,7vw,5rem)] leading-[1.2] font-bold tracking-[0.02em]">
            課題解決を
            <br />
            サポートするエンジニア
          </h1>
          <p className="mt-8 max-w-[46rem] text-base leading-[1.9] md:mt-10 md:text-lg">
            ユーザーの解決したい課題を解くためのサポートを行います。
          </p>
          <MoreLinks>
            <ButtonLink href="#works" variant="solid">
              実績を見る
            </ButtonLink>
            <ButtonLink href="#service">提供サービスを見る</ButtonLink>
          </MoreLinks>
        </div>
      </section>

      {/* Profile */}
      <Section
        id="profile"
        tone="gray"
        no="01"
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
                また、個人事業主としても Web システム開発や AI
                を活用した業務効率化に携わっています。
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
        no="02"
        label="Works"
        title="実績"
        lead="これまでに携わってきたプロジェクトを、経歴ごとにまとめています。担当範囲や工夫した点は、各プロジェクトの詳細をご覧ください。"
      >
        <div className="grid gap-12 md:gap-16">
          {worksByCareer.map(({ career, works }, index) => (
            <section
              key={career.org}
              aria-labelledby={`career-${index}`}
              className="grid gap-6 border-t border-line pt-8 md:grid-cols-[16rem_1fr] md:gap-12 md:pt-10"
            >
              <header>
                <p className="text-sm text-sub tabular-nums">{career.period}</p>
                <h3
                  id={`career-${index}`}
                  className="mt-2 text-lg leading-snug font-bold md:text-xl"
                >
                  {career.org}
                </h3>
                <p className="mt-2 text-sm text-sub">{career.role}</p>
              </header>
              <WorkList works={works} />
            </section>
          ))}
        </div>
      </Section>

      {/* Service / Packages / Pricing / Process / Why / FAQ / Skills */}
      <ServiceSections />

      {/* Contact */}
      <Section
        id="contact"
        tone="gray"
        no="10"
        label="Contact"
        title="ご相談・お見積り"
        lead="まだ形になっていない段階のご相談も歓迎です。内容を確認のうえ、ご入力いただいたメールアドレスにご連絡します。"
      >
        <div className="max-w-[56rem]">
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
