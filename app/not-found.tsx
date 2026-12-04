import { Section } from "./_components/section";
import { ButtonLink } from "./_components/more-link";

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
