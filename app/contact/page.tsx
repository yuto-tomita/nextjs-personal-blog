import type { Metadata } from "next";
import { Section } from "../_components/section";
import { ContactForm } from "../_components/contact/contact-form";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "お問い合わせ",
  description:
    "Web サイト制作・業務ツールの実装・生成 AI を活用した業務の自動化などのご相談はこちらから。内容を確認のうえ、ご入力いただいたメールアドレスにご連絡します。",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <Section
      as="h1"
      tone="gray"
      label="Contact"
      title="ご相談・お見積り"
      lead="まだ形になっていない段階のご相談も歓迎です。内容を確認のうえ、ご入力いただいたメールアドレスにご連絡します。"
    >
      <div className="max-w-[56rem]">
        <ContactForm />
        <p className="mt-6 text-xs leading-relaxed text-sub">
          ご入力いただいた内容は、ご相談への回答のためにのみ使用します。スパム対策として
          Cloudflare Turnstile を利用しています。
        </p>
      </div>
    </Section>
  );
}
