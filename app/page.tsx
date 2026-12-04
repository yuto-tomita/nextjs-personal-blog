import Image from "next/image";
import { Section } from "./_components/section";
import { WorkList } from "./_components/work-list";
import { ButtonLink, MoreLink, MoreLinks } from "./_components/more-link";
import { ContactCta } from "./_components/contact-cta";
import { services } from "@/lib/services";
import { getAllWorks } from "@/lib/works";
import { site } from "@/lib/site";

export default function Home() {
  const works = getAllWorks().slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="section-y bg-paper">
        <div className="container-x md:py-8">
          <p className="text-[13px] font-bold tracking-[0.08em] text-sub uppercase">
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
            <ButtonLink href="/works" variant="solid">
              実績を見る
            </ButtonLink>
            <ButtonLink href="/service">提供サービスを見る</ButtonLink>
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
            <div className="mt-6 max-w-[46rem] space-y-4 text-[15px] leading-[1.9]">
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
                現在はヘルスケアテックカンパニーでプロダクト開発と、生成 AI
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
        no="02"
        label="Works"
        title="実績"
        lead="これまでに携わってきたプロジェクトの一部をご紹介します。"
      >
        <WorkList works={works} />
        <MoreLink href="/works">すべての実績を見る</MoreLink>
      </Section>

      {/* Service */}
      <Section tone="gray" no="03" label="Service" title="提供サービス">
        <ul className="grid gap-3 md:grid-cols-2">
          {services.map((service) => (
            <li
              key={service.no}
              className="rounded-lg border border-line bg-card p-6 md:p-8"
            >
              <p className="flex gap-3 text-[13px] font-bold tracking-[0.08em] text-sub uppercase">
                <span className="tabular-nums">{service.no}</span>
                {service.title}
              </p>
              <h3 className="mt-3 text-lg font-bold md:text-xl">
                {service.titleJa}
              </h3>
              <p className="mt-5 text-sm leading-[1.9]">{service.summary}</p>
            </li>
          ))}
        </ul>
        <MoreLinks>
          <ButtonLink href="/service#packages">
            パッケージと料金を見る
          </ButtonLink>
          <ButtonLink href="/service#faq">よくある質問</ButtonLink>
        </MoreLinks>
      </Section>

      <ContactCta />
    </>
  );
}
