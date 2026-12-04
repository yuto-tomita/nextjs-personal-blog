import type { Metadata } from "next";
import { PageHero, Section } from "../_components/section";
import { services, stack, workflow } from "@/lib/services";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Service",
  description:
    "Web 制作・開発、AI 活用・業務自動化、レガシー環境のリプレイス、技術相談・品質の整備など、提供しているサービスのご紹介です。",
  path: "/service",
});

export default function ServicePage() {
  return (
    <>
      <PageHero
        label="Service"
        title="提供サービス"
        lead="Web サイトの制作や業務ツールの実装から、生成 AI を活用した業務の自動化、依頼・テスト・確認の流れづくりまで。プロダクトやチームの状況に合わせてご相談いただけます。"
      />

      <Section tone="gray">
        <ol className="grid gap-3">
          {services.map((service) => (
            <li
              key={service.no}
              className="grid gap-6 rounded-lg border border-line bg-card p-6 md:grid-cols-12 md:gap-8 md:p-10"
            >
              <div className="md:col-span-5">
                <p className="text-[13px] font-bold text-sub tabular-nums">
                  {service.no}
                </p>
                <h2 className="mt-3 text-2xl font-bold tracking-[0.02em] md:text-3xl">
                  {service.title}
                </h2>
                <p className="mt-1 text-sm text-sub">{service.titleJa}</p>
              </div>
              <div className="md:col-span-7">
                <p className="text-[15px] leading-[1.9]">{service.summary}</p>
                <ul className="mt-6 space-y-2">
                  {service.points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-3 text-sm leading-relaxed text-sub"
                    >
                      <span
                        aria-hidden
                        className="mt-[0.7em] h-px w-3 shrink-0 bg-ink"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section no="01" label="Process" title="進め方">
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

      <Section tone="dark" no="02" label="Skills" title="技術スタック">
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
