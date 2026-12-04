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

      <section className="container-x pt-20 md:pt-28">
        <ol className="border-t border-ink">
          {services.map((service) => (
            <li
              key={service.no}
              className="grid gap-6 border-b border-line py-12 md:grid-cols-12 md:gap-8 md:py-16"
            >
              <p className="text-sm text-sub tabular-nums md:col-span-1">
                {service.no}
              </p>
              <div className="md:col-span-4">
                <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
                  {service.title}
                </h2>
                <p className="mt-2 text-sm text-sub">{service.titleJa}</p>
              </div>
              <div className="md:col-span-7">
                <p className="text-[15px] leading-loose">{service.summary}</p>
                <ul className="mt-6 space-y-3">
                  {service.points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-3 text-sm leading-relaxed text-sub"
                    >
                      <span
                        aria-hidden
                        className="mt-[0.6em] h-px w-4 shrink-0 bg-ink"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <Section label="Process" caption="進め方">
        <ol className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {workflow.map((item) => (
            <li key={item.step} className="bg-paper p-6 sm:p-8">
              <p className="text-xs text-sub tabular-nums">STEP {item.step}</p>
              <h3 className="mt-4 text-lg font-bold">{item.title}</h3>
              <p className="mt-4 text-sm leading-loose text-sub">{item.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section label="Skills" caption="技術スタック">
        <dl className="border-t border-ink">
          {stack.map((row) => (
            <div
              key={row.group}
              className="grid gap-3 border-b border-line py-6 md:grid-cols-[10rem_1fr] md:gap-8"
            >
              <dt className="text-sm text-sub">{row.group}</dt>
              <dd className="flex flex-wrap gap-2">
                {row.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-line px-3 py-1 text-sm"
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
