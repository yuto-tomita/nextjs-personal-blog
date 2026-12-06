import Link from "next/link";
import { Section } from "./section";
import { ButtonLink, MoreLinks } from "./more-link";
import { PackageCta } from "./contact/package-cta";
import {
  assurances,
  homepage,
  intake,
  services,
  stack,
  workflow,
} from "@/lib/services";
import { faqs, offers } from "@/lib/pricing";

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-sm leading-relaxed">
          <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-ink" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** 提供サービスまわりのセクション一式（トップの 1 ページ内に並べる） */
export function ServiceSections() {
  return (
    <>
      <Section
        id="service"
        tone="dark"
        no="03"
        label="Service"
        title="提供サービス"
        lead="Web サイトの制作や業務ツールの実装から、生成 AI を活用した業務の自動化、依頼・テスト・確認の流れづくりまで。よくあるご依頼はパッケージとして、内容と料金の目安を公開しています。"
      >
        <ol className="grid gap-3 md:grid-cols-2">
          {services.map((service) => (
            <li
              key={service.no}
              className="rounded-lg border border-line bg-card p-6 md:p-8"
            >
              <p className="flex gap-3 text-label font-bold tracking-[0.08em] text-sub uppercase">
                <span className="tabular-nums">{service.no}</span>
                {service.title}
              </p>
              <h3 className="mt-3 text-xl font-bold">{service.titleJa}</h3>
              <p className="mt-5 text-body leading-[1.9]">{service.summary}</p>
              <div className="mt-6 text-sub">
                <Bullets items={service.points} />
              </div>
            </li>
          ))}
        </ol>

        <section
          id="intake"
          aria-labelledby="intake-title"
          className="mt-3 scroll-mt-16 rounded-lg border border-line bg-card p-6 md:p-10"
        >
          <p className="text-label font-bold tracking-[0.08em] text-sub uppercase">
            Booking &amp; Estimate Intake
          </p>
          <h3 id="intake-title" className="mt-3 text-2xl font-bold">
            {intake.title}
          </h3>
          <p className="mt-5 max-w-[46rem] text-body leading-[1.9]">
            {intake.lead}
          </p>
          <div className="mt-8">
            <p className="mb-3 text-sm font-bold">ご相談いただける形</p>
            <Bullets items={intake.points} />
          </div>
          <p className="mt-8 border-t border-line pt-6 text-sm leading-relaxed text-sub">
            {intake.price}
          </p>
          <div className="mt-8">
            <PackageCta type="受付の仕組み作り" />
          </div>
        </section>

        <section
          id="homepage"
          aria-labelledby="homepage-title"
          className="mt-3 scroll-mt-16 rounded-lg border border-line bg-card p-6 md:p-10"
        >
          <p className="text-label font-bold tracking-[0.08em] text-sub uppercase">
            Website for Companies &amp; Shops
          </p>
          <h3 id="homepage-title" className="mt-3 text-2xl font-bold">
            {homepage.title}
          </h3>
          <p className="mt-5 max-w-[46rem] text-body leading-[1.9]">
            {homepage.lead}
          </p>

          <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-12">
            <div>
              <p className="mb-3 text-sm font-bold">
                ご依頼の例
                <span className="ml-2 font-normal text-sub">（架空の例）</span>
              </p>
              <ul className="space-y-3">
                {homepage.examples.map((item) => (
                  <li
                    key={item.label}
                    className="flex gap-3 text-sm leading-relaxed"
                  >
                    <span className="h-fit shrink-0 rounded-full border border-line px-2.5 text-label leading-6 font-bold">
                      {item.label}
                    </span>
                    {item.body}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-3 text-sm font-bold">対応する内容</p>
              <Bullets items={homepage.includes} />
            </div>
          </div>

          <p className="mt-8 border-t border-line pt-6 text-sm leading-relaxed text-sub">
            金額は、ページ数や内容をお伺いしたうえでお見積りします。
            <Link href="#pricing" className="underline underline-offset-4">
              料金の目安
            </Link>
            もあわせてご覧ください。
          </p>
          <div className="mt-8">
            <PackageCta type="ホームページ制作・改修" />
          </div>
        </section>
      </Section>

      <Section
        id="pricing"
        tone="gray"
        no="04"
        label="Menu & Pricing"
        title="メニューと料金の目安"
        lead="よくあるご依頼の内容と、期間・料金の目安です。実際の金額は、内容をお伺いしたうえでお見積りします。初回のご相談とお見積りは無料で、制作・調査の作業は有料です。"
      >
        {/* 旧「パッケージ」へのリンク（/#packages）もここに着くようにする */}
        <ul id="packages" className="grid scroll-mt-16 gap-3 lg:grid-cols-2">
          {offers.map((item) => (
            <li
              key={item.id}
              className="flex flex-col rounded-lg border border-line bg-card p-6 md:p-10"
            >
              <p className="text-label font-bold tracking-[0.08em] text-sub uppercase">
                {item.label}
              </p>
              <h3 className="mt-3 text-2xl font-bold tracking-[0.02em]">
                {item.name}
              </h3>

              <div className="mt-6 border-y border-line py-5">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <p className="text-3xl font-bold tabular-nums">
                    {item.price}
                  </p>
                  <p className="text-sm text-sub">期間の目安：{item.period}</p>
                </div>
                <p className="mt-2 text-sm text-sub">目安：{item.note}</p>
              </div>

              <div className="mt-6 rounded-lg bg-mist px-5 py-4">
                <p className="text-sm font-bold">こんな方に</p>
                <p className="mt-1 text-sm leading-relaxed">{item.forWhom}</p>
              </div>

              <p className="mt-6 text-body leading-[1.9]">{item.summary}</p>

              <div className="mt-6">
                <p className="mb-3 text-sm font-bold">含まれるもの</p>
                <Bullets items={item.includes} />
              </div>
              {item.separately && (
                <p className="mt-6 text-sm leading-relaxed text-sub">
                  ※ {item.separately}
                </p>
              )}

              <div className="mt-auto pt-10">
                <PackageCta type={item.inquiryType} />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="process" no="05" label="Process" title="進め方">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {workflow.map((item) => (
            <li
              key={item.step}
              className="rounded-lg border border-line bg-card p-6 md:p-8"
            >
              <p className="text-label font-bold text-sub tabular-nums">
                STEP {item.step}
              </p>
              <h3 className="mt-3 text-lg font-bold">{item.title}</h3>
              <p className="mt-4 text-sm leading-[1.9] text-sub">{item.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="why"
        tone="gray"
        no="06"
        label="Why Me"
        title="個人に依頼して大丈夫？"
        lead="個人への依頼でご不安に思われやすい点について、どのように進めているかをまとめました。"
      >
        <ul className="grid gap-3 md:grid-cols-2">
          {assurances.map((item) => (
            <li
              key={item.no}
              className="rounded-lg border border-line bg-card p-6 md:p-8"
            >
              <p className="text-label font-bold text-sub tabular-nums">
                {item.no}
              </p>
              <h3 className="mt-3 text-lg font-bold md:text-xl">
                {item.title}
              </h3>
              <p className="mt-4 text-body leading-[1.9]">{item.body}</p>
            </li>
          ))}
        </ul>
        <MoreLinks>
          <ButtonLink href="#works">これまでの実績を見る</ButtonLink>
        </MoreLinks>
      </Section>

      <Section id="faq" no="07" label="FAQ" title="よくある質問">
        <div className="grid gap-3">
          {faqs.map((faq) => (
            <details
              key={faq.q}
              className="group rounded-lg border border-line bg-card"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 p-6 font-bold md:px-8 [&::-webkit-details-marker]:hidden">
                <span className="flex gap-4">
                  <span aria-hidden className="text-sub">
                    Q
                  </span>
                  {faq.q}
                </span>
                <span
                  aria-hidden
                  className="text-xl leading-none text-sub transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="flex gap-4 px-6 pb-6 text-body leading-[1.9] md:px-8">
                <span aria-hidden className="font-bold text-sub">
                  A
                </span>
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </Section>

      <Section
        id="skills"
        tone="gray"
        no="08"
        label="Skills"
        title="技術スタック"
      >
        <dl className="divide-y divide-line rounded-lg border border-line bg-card px-6 md:px-8">
          {stack.map((row) => (
            <div
              key={row.group}
              className="grid gap-3 py-6 md:grid-cols-[11rem_1fr] md:gap-8"
            >
              <dt className="text-sm font-bold text-sub">{row.group}</dt>
              <dd className="flex flex-wrap gap-2">
                {row.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-line px-3 py-0.5 text-sm"
                  >
                    {item}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
