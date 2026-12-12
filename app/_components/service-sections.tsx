import Link from "next/link";
import { Section } from "./section";
import { ButtonLink, MoreLinks } from "./more-link";
import { PackageCta } from "./contact/package-cta";
import {
  assurances,
  servicePath,
  services,
  stack,
  workflow,
} from "@/lib/services";
import {
  displayPrice,
  faqs,
  offerById,
  offers,
  type Offer,
} from "@/lib/pricing";

export function Bullets({ items }: { items: readonly string[] }) {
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

/**
 * メニュー 1 件のカード。トップの「メニューと料金」と分野の詳細ページで共用する。
 * id にはメニューの anchor（旧リンク #homepage・#intake の着地先）を付ける。1 ページに同じメニューを 2 回出さないこと。
 * ボタンは同じページの #contact（お問い合わせフォーム）へ移り、ご相談の種類を選んだ状態にする。
 */
export function OfferCard({ item }: { item: Offer }) {
  return (
    <li
      // 旧リンク（/#homepage・/#intake）はこのカードに着く
      id={item.anchor}
      className="flex scroll-mt-16 flex-col rounded-lg border border-line bg-card p-6 md:p-10 lg:row-span-5 lg:mb-3 lg:grid lg:grid-rows-subgrid lg:gap-y-0"
    >
      <div>
        <p className="text-label font-bold tracking-[0.08em] text-sub uppercase">
          {item.label}
        </p>
        <h3 className="mt-3 text-2xl font-bold tracking-[0.02em]">
          {item.name}
        </h3>
        {item.subtitle && (
          <p className="mt-2 text-sm text-sub">{item.subtitle}</p>
        )}
      </div>

      <div className="mt-6 border-y border-line py-5">
        {item.priceLabel && (
          <p className="mb-2 inline-block rounded-full border border-ink px-3 text-xs leading-6 font-bold">
            {item.priceLabel}
          </p>
        )}
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <p className="text-3xl font-bold tabular-nums">{item.price}</p>
          {item.period && (
            <p className="text-sm text-sub">期間の目安：{item.period}</p>
          )}
        </div>
        {item.note && (
          <p className="mt-2 text-sm text-sub">目安：{item.note}</p>
        )}
        {item.estimate && (
          <p className="mt-2 text-sm leading-relaxed text-sub">
            {item.estimate}
          </p>
        )}
      </div>

      <div className="mt-6 rounded-lg bg-mist px-5 py-4">
        <p className="text-sm font-bold">こんな方に</p>
        <p className="mt-1 text-sm leading-relaxed">{item.forWhom}</p>
      </div>

      <div>
        <p className="mt-6 text-body leading-[1.9]">{item.summary}</p>

        {item.examples && (
          <div className="mt-6">
            <p className="mb-3 text-sm font-bold">
              ご依頼の例
              <span className="ml-2 font-normal text-sub">（架空の例）</span>
            </p>
            <ul className="space-y-3">
              {item.examples.map((example) => (
                <li
                  key={example.label}
                  className="flex gap-3 text-sm leading-relaxed"
                >
                  <span className="h-fit shrink-0 rounded-full border border-line px-2.5 text-label leading-6 font-bold">
                    {example.label}
                  </span>
                  {example.body}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6">
          <p className="mb-3 text-sm font-bold">
            {item.includesLabel ?? "含まれるもの"}
          </p>
          <Bullets items={item.includes} />
        </div>
        {item.separately && (
          <p className="mt-6 text-sm leading-relaxed text-sub">
            ※ {item.separately}
          </p>
        )}
      </div>

      <div className="mt-auto pt-10">
        <p className="mb-3 text-xs text-sub">
          ご相談の種類：{item.inquiryType}
        </p>
        <PackageCta type={item.inquiryType} />
      </div>
    </li>
  );
}

/** 提供サービスとメニュー・料金（トップの Hero の直後に並べる） */
export function ServiceSections() {
  return (
    <>
      <Section
        id="service"
        tone="gray"
        no="01"
        label="Service"
        title="提供サービス"
        lead="生成 AI やスプレッドシートを使った手作業の自動化から、Web サイトの制作・業務ツールの実装、古い画面の置き換え、テスト・確認の流れづくりまで。分野ごとの対応例と、個別に頼めるメニューへのリンクをまとめています。"
      >
        <ol className="grid gap-3 md:grid-cols-2">
          {services.map((service) => (
            <li
              key={service.no}
              className="flex flex-col rounded-lg border border-line bg-card p-6 md:p-8"
            >
              <p className="flex gap-3 text-label font-bold tracking-[0.08em] text-sub uppercase">
                <span className="tabular-nums">{service.no}</span>
                {service.title}
              </p>
              <h3 className="mt-3 text-xl font-bold">{service.titleJa}</h3>
              <p className="mt-5 text-body leading-[1.9]">{service.summary}</p>

              <div className="mt-6">
                <p className="mb-3 text-sm font-bold">対応例</p>
                <div className="text-sub">
                  <Bullets items={service.points} />
                </div>
              </div>

              <div className="mt-8 border-t border-line pt-6">
                <p className="mb-3 text-sm font-bold">該当するメニュー</p>
                <ul className="grid gap-2">
                  {service.menus.map((id) => {
                    const offer = offerById(id);
                    return (
                      <li key={id}>
                        <a
                          href={`#${offer.anchor}`}
                          className="flex items-center justify-between gap-4 rounded-lg border border-line px-4 py-3 text-sm transition-colors hover:border-ink"
                        >
                          <span className="font-bold">{offer.name}</span>
                          <span className="shrink-0 text-sub tabular-nums">
                            {displayPrice(offer)}
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="mt-auto pt-8">
                <Link
                  href={servicePath(service)}
                  className="group inline-flex items-center gap-2 text-sm font-bold underline underline-offset-4 hover:text-sub"
                >
                  {service.titleJa}について詳しく見る
                  <span
                    aria-hidden
                    className="transition-transform group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </div>

              <p className="pt-4 text-sm leading-relaxed text-sub">
                あてはまるメニューが無い場合も、
                <PackageCta
                  type="その他・まだ決まっていない"
                  label="個別に相談する"
                  variant="link"
                />
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        id="pricing"
        no="02"
        label="Menu & Pricing"
        title="メニューと料金の目安"
        lead="個別に頼めるメニューと、期間・料金の目安です。実際の金額は、内容をお伺いしたうえでお見積りします。初回のご相談とお見積りは無料で、制作・調査の作業は有料です。"
      >
        {/* 旧「パッケージ」へのリンク（/#packages）もここに着くようにする */}
        {/*
          PC（lg 以上）は 2 列。各カードを 5 段（見出し・価格・こんな方に・本文・ボタン）の subgrid にして、
          同じ行のカード同士で価格の帯・「こんな方に」・ボタンの高さをそろえる。高さは固定せず、各段は中身の多い方に合わせて伸びる。
          スマホ・タブレットは 1 列で、カードの高さは中身のまま。
        */}
        <ul
          id="packages"
          className="grid scroll-mt-16 gap-3 lg:grid-cols-2 lg:gap-y-0"
        >
          {offers.map((item) => (
            <OfferCard key={item.id} item={item} />
          ))}
        </ul>
      </Section>
    </>
  );
}

/** 進め方の 4 ステップ（トップと分野の詳細ページで共用） */
export function ProcessList() {
  return (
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
  );
}

/** よくある質問の開閉リスト（トップと分野の詳細ページで共用） */
export function FaqList({
  items,
}: {
  items: readonly { q: string; a: string }[];
}) {
  return (
    <div className="grid gap-3">
      {items.map((faq) => (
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
  );
}

/** 進め方・依頼の不安への回答・FAQ・スキル（トップのプロフィールと実績の後に並べる） */
export function ProcessSections() {
  return (
    <>
      <Section id="process" tone="gray" no="05" label="Process" title="進め方">
        <ProcessList />
      </Section>

      <Section
        id="why"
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

      <Section id="faq" tone="gray" no="07" label="FAQ" title="よくある質問">
        <FaqList items={faqs} />
      </Section>

      <Section id="skills" no="08" label="Skills" title="技術スタック">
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
