import { ButtonLink } from "./more-link";
import { Section } from "./section";

/** 各ページの締めくくり。暗い面でご相談への導線を出す */
export function ContactCta() {
  return (
    <Section
      tone="dark"
      label="Contact"
      title="ご相談・お見積りはこちらから"
      lead="何をどこまで頼めばいいか決まっていない段階でも、お気軽にご相談ください。"
    >
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/contact" variant="solid">
          相談する
        </ButtonLink>
        <ButtonLink href="/service#pricing">料金の目安を見る</ButtonLink>
      </div>
    </Section>
  );
}
