import type { Metadata } from "next";
import { Section } from "./_components/section";
import { ButtonLink } from "./_components/more-link";

/** トップの title・説明文・canonical を引き継がないよう、404 専用の値にする（noindex は Next.js が付ける） */
export const metadata: Metadata = {
  title: "ページが見つかりません",
  description: "お探しのページは見つかりませんでした。",
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <Section
      as="h1"
      label="404"
      title="Page not found."
      lead="お探しのページは見つかりませんでした。"
    >
      <ButtonLink href="/">トップへ戻る</ButtonLink>
    </Section>
  );
}
