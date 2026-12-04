import type { Metadata } from "next";
import { ContactCta } from "../_components/contact-cta";
import { PageHero, Section } from "../_components/section";
import { WorkList } from "../_components/work-list";
import { MoreLink } from "../_components/more-link";
import { getAllWorks } from "@/lib/works";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Works",
  description:
    "これまでに携わったプロジェクトの実績です。生成 AI を活用した LP 制作基盤の構築、マッチングサービスのリアーキテクチャ、レガシー環境のリプレイスなど。",
  path: "/works",
});

export default function WorksPage() {
  const works = getAllWorks();

  return (
    <>
      <PageHero
        label="Works"
        title="実績"
        lead="これまでに携わってきたプロジェクトの一部をご紹介します。担当範囲や工夫した点は各プロジェクトの詳細をご覧ください。"
      />
      <Section tone="gray">
        <WorkList works={works} />
        <MoreLink href="/service">提供サービスを見る</MoreLink>
      </Section>
      <ContactCta />
    </>
  );
}
