import type { Metadata } from "next";
import { PageHero, Section } from "../_components/section";
import { ContactForm } from "./contact-form";
import { packages } from "@/lib/pricing";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Web 制作・開発、AI を活用した業務自動化、既存システムの修正・調査、技術顧問のご相談はこちらから。",
  path: "/contact",
});

type Props = { searchParams: Promise<{ type?: string | string[] }> };

export default async function ContactPage({ searchParams }: Props) {
  const { type } = await searchParams;
  // パッケージのボタンから来たときは、ご相談の種類を選んだ状態にする
  const defaultType = packages.find((item) => item.id === type)?.name;

  return (
    <>
      <PageHero
        label="Contact"
        title="ご相談"
        lead="まだ形になっていない段階のご相談も歓迎です。内容を確認のうえ、ご入力いただいたメールアドレスにご連絡します。"
      />
      <Section tone="gray">
        <div className="max-w-[56rem]">
          <ContactForm defaultType={defaultType} />
        </div>
      </Section>
    </>
  );
}
