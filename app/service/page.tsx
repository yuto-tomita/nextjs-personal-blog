import type { Metadata } from "next";
import { PageHero, Section } from "../_components/section";
import { ButtonLink, MoreLinks } from "../_components/more-link";
import { ContactCta } from "../_components/contact-cta";
import { assurances, services, stack, workflow } from "@/lib/services";
import { faqs, packages, priceList } from "@/lib/pricing";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Service",
  description:
    "LP 制作・更新、AI 業務自動化 PoC、スポット修正・調査、技術顧問のパッケージと料金の目安、よくある質問をまとめています。",
  path: "/service",
});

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

export default function ServicePage() {
  return (
    <>
      <PageHero
        label="Service"
        title="提供サービス"
        lead="Web サイトの制作や業務ツールの実装から、生成 AI を活用した業務の自動化、依頼・テスト・確認の流れづくりまで。よくあるご依頼はパッケージとして、内容と料金の目安を公開しています。"
      />

      <Section
        id="packages"
        tone="gray"
        no="01"
        label="Packages"
        title="パッケージ"
        lead="よくあるご依頼を、内容・期間・料金の目安が分かる形にまとめました。当てはまらないご依頼もご相談ください。"
      >
        <ul className="grid gap-3 lg:grid-cols-2">
          {packages.map((item) => (
            <li
              key={item.id}
              className="flex flex-col rounded-lg border border-line bg-card p-6 md:p-10"
            >
              <p className="text-[13px] font-bold tracking-[0.08em] text-sub uppercase">
                {item.label}
              </p>
              <h3 className="mt-3 text-2xl font-bold tracking-[0.02em]">
                {item.name}
              </h3>
              <p className="mt-2 text-sm text-sub">{item.catch}</p>

              <div className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-y border-line py-5">
                <p className="text-3xl font-bold tabular-nums">{item.price}</p>
                <p className="text-sm text-sub">期間の目安：{item.period}</p>
              </div>

              <p className="mt-6 text-[15px] leading-[1.9]">{item.summary}</p>

              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                <div>
                  <p className="mb-3 text-sm font-bold">含まれるもの</p>
                  <Bullets items={item.includes} />
                </div>
                <div>
                  <p className="mb-3 text-sm font-bold">こんな方に</p>
                  <Bullets items={item.forWhom} />
                </div>
              </div>

              <div className="mt-auto pt-10">
                <ButtonLink href={`/contact?type=${item.id}`}>
                  このパッケージを相談する
                </ButtonLink>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section
        id="pricing"
        no="02"
        label="Pricing"
        title="料金の目安"
        lead="代表的なご依頼の料金の目安です。実際の金額は、内容をお伺いしたうえでご提案します。"
      >
        <dl className="divide-y divide-line rounded-lg border border-line bg-card px-6 md:px-8">
          {priceList.map((row) => (
            <div
              key={row.name}
              className="grid gap-2 py-6 md:grid-cols-[1fr_10rem_9rem] md:items-center md:gap-8"
            >
              <dt>
                <span className="block font-bold">{row.name}</span>
                <span className="mt-1 block text-sm text-sub">{row.note}</span>
              </dt>
              <dd className="text-sm text-sub">{row.period}</dd>
              <dd className="text-xl font-bold tabular-nums md:text-right">
                {row.price}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section tone="gray" no="03" label="Capabilities" title="対応できること">
        <ol className="grid gap-3 md:grid-cols-2">
          {services.map((service) => (
            <li
              key={service.no}
              className="rounded-lg border border-line bg-card p-6 md:p-8"
            >
              <p className="flex gap-3 text-[13px] font-bold tracking-[0.08em] text-sub uppercase">
                <span className="tabular-nums">{service.no}</span>
                {service.title}
              </p>
              <h3 className="mt-3 text-xl font-bold">{service.titleJa}</h3>
              <p className="mt-5 text-[15px] leading-[1.9]">
                {service.summary}
              </p>
              <div className="mt-6 text-sub">
                <Bullets items={service.points} />
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section no="04" label="Process" title="進め方">
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {workflow.map((item) => (
            <li
              key={item.step}
              className="rounded-lg border border-line bg-card p-6 md:p-8"
            >
              <p className="text-[13px] font-bold text-sub tabular-nums">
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
        no="05"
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
              <p className="text-[13px] font-bold text-sub tabular-nums">
                {item.no}
              </p>
              <h3 className="mt-3 text-lg font-bold md:text-xl">
                {item.title}
              </h3>
              <p className="mt-4 text-[15px] leading-[1.9]">{item.body}</p>
            </li>
          ))}
        </ul>
        <MoreLinks>
          <ButtonLink href="/works">これまでの実績を見る</ButtonLink>
        </MoreLinks>
      </Section>

      <Section id="faq" no="06" label="FAQ" title="よくある質問">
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
              <p className="flex gap-4 px-6 pb-6 text-[15px] leading-[1.9] md:px-8">
                <span aria-hidden className="font-bold text-sub">
                  A
                </span>
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </Section>

      <Section tone="gray" no="07" label="Skills" title="技術スタック">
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

      <ContactCta />
    </>
  );
}
