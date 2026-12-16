import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWork, type Work } from "@/lib/works";
import { offerById } from "@/lib/pricing";
import { pageMetadata } from "@/lib/metadata";
import { serviceBySlug, servicePath, services } from "@/lib/services";
import { serviceGraph, toJsonLd } from "@/lib/structured-data";
import { ButtonLink, MoreLinks } from "../../_components/more-link";
import { Section } from "../../_components/section";
import { WorkList } from "../../_components/work-list";
import { ContactForm } from "../../_components/contact/contact-form";
import {
  Bullets,
  FaqList,
  OfferCard,
  ProcessList,
} from "../../_components/service-sections";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

/** 関連実績の slug を実績に変える。存在しない slug はビルドを止める（黙って抜け落ちないようにする） */
function relatedWorks(slugs: readonly string[]): Work[] {
  return slugs.map((slug) => {
    const work = getWork(slug);
    if (!work)
      throw new Error(`関連実績 "${slug}" が _posts/resume にありません`);
    return work;
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = serviceBySlug((await params).slug);
  if (!service) return {};
  return pageMetadata({
    title: service.metaTitle,
    description: service.metaDescription,
    path: servicePath(service),
  });
}

export default async function ServiceDetailPage({ params }: Props) {
  const service = serviceBySlug((await params).slug);
  if (!service) notFound();
  const works = relatedWorks(service.works);
  const menus = service.menus.map(offerById);
  const others = services.filter((item) => item.slug !== service.slug);

  return (
    <article>
      <header className="section-y bg-paper">
        <div className="container-x">
          <Link
            href="/#service"
            className="text-label font-bold tracking-[0.08em] text-sub uppercase hover:text-ink"
          >
            ← Service
          </Link>
          <p className="mt-8 text-label font-bold tracking-[0.08em] text-sub uppercase">
            {service.title}
          </p>
          <h1 className="mt-3 text-[2rem] leading-tight font-bold tracking-[0.04em] md:text-5xl">
            {service.titleJa}
          </h1>
          <p className="mt-6 max-w-[46rem] text-base leading-[1.9] md:mt-8 md:text-lg">
            {service.lead}
          </p>
          <MoreLinks>
            <ButtonLink href="#contact" variant="solid">
              無料で相談する
            </ButtonLink>
            {!service.hideMenuSection && (
              <ButtonLink href="#pricing">メニューを見る</ButtonLink>
            )}
          </MoreLinks>
        </div>
      </header>

      <Section
        id="problems"
        tone="gray"
        label="For You"
        title="こんなお悩みはありませんか"
      >
        <ul className="grid gap-3 md:grid-cols-2">
          {service.problems.map((problem) => (
            <li
              key={problem}
              className="flex gap-4 rounded-lg border border-line bg-card p-6 text-body leading-[1.8] md:p-8"
            >
              <span
                aria-hidden
                className="mt-[0.85em] h-px w-4 shrink-0 bg-ink"
              />
              {problem}
            </li>
          ))}
        </ul>
      </Section>

      <Section id="scope" label="What I Do" title="対応できること">
        <dl className="divide-y divide-line rounded-lg border border-line bg-card px-6 md:px-8">
          {service.details.map((detail) => (
            <div
              key={detail.title}
              className="grid gap-2 py-6 md:grid-cols-[16rem_1fr] md:gap-8 md:py-8"
            >
              <dt className="font-bold leading-relaxed">{detail.title}</dt>
              <dd className="text-body leading-[1.9] text-sub">
                {detail.body}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-10 md:mt-14">
          <h3 className="text-sm font-bold">主に使う技術・道具</h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {service.tools.map((tool) => (
              <li
                key={tool}
                className="rounded-full border border-line bg-card px-3 py-0.5 text-sm"
              >
                {tool}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {!service.hideWorksSection && (
        <Section
          id="works"
          tone="gray"
          label="Works"
          title="関連する実績"
          lead="この分野に近いこれまでのプロジェクトです。担当範囲や工夫した点は、各プロジェクトの詳細をご覧ください。"
        >
          <WorkList works={works} />
        </Section>
      )}

      {!service.hideMenuSection && (
        <Section
          id="pricing"
          label="Menu"
          title="メニュー"
          lead="この分野で個別に頼めるメニューです。金額は、内容をお伺いしたうえでお見積りします。初回のご相談とお見積りは無料で、制作・調査の作業は有料です。"
        >
          <ul
            className={`grid gap-3 lg:gap-y-0 ${
              menus.length > 1 ? "lg:grid-cols-2" : "max-w-[44rem]"
            }`}
          >
            {menus.map((item) => (
              <OfferCard key={item.id} item={item} />
            ))}
          </ul>
          <p className="mt-6 text-sm leading-relaxed text-sub">
            あてはまるメニューが無い場合も、
            <a
              href="#contact"
              className="font-bold text-ink underline underline-offset-4 hover:text-sub"
            >
              個別にご相談いただけます
            </a>
            。
          </p>
        </Section>
      )}

      <Section id="process" tone="gray" label="Process" title="進め方">
        <ProcessList />
      </Section>

      <Section id="faq" label="FAQ" title="よくある質問">
        <FaqList items={service.faqs} />
        <MoreLinks>
          <ButtonLink href="/#faq">ほかのよくある質問を見る</ButtonLink>
        </MoreLinks>
      </Section>

      <Section
        id="contact"
        tone="gray"
        label="Contact"
        title="ご相談・お見積り"
        lead="要件が固まっていなくても大丈夫です。内容を確認し、ご入力いただいたメールアドレスに、メールで進め方をご案内します。"
      >
        <div className="max-w-[56rem]">
          <div className="mb-6 text-sub">
            <Bullets
              items={[
                "初回のご相談とお見積りは無料です。制作・調査の作業は、お見積りに合意いただいてから有料で進めます。",
                "業務委託契約書や NDA（秘密保持契約）の締結にも対応しています。貴社でご用意の書式でもかまいません。",
              ]}
            />
          </div>
          <ContactForm />
        </div>
      </Section>

      <Section id="other-services" label="Service" title="ほかの提供サービス">
        <ul className="grid gap-3 md:grid-cols-3">
          {others.map((item) => (
            <li key={item.slug}>
              <Link
                href={servicePath(item)}
                className="group flex h-full flex-col rounded-lg border border-line bg-card p-6 transition-colors hover:border-ink md:p-8"
              >
                <span className="text-label font-bold tracking-[0.08em] text-sub uppercase">
                  {item.title}
                </span>
                <span className="mt-3 text-lg font-bold">{item.titleJa}</span>
                <span className="mt-4 text-sm leading-[1.9] text-sub">
                  {item.summary}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(serviceGraph(service)) }}
      />
    </article>
  );
}
