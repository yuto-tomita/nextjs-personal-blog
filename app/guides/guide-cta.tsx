import { ButtonLink, MoreLinks } from "../_components/more-link";

/** ガイドの末尾: 関連サービスと相談の入口（トップの提供サービス・お問い合わせへ） */
export function GuideCta() {
  return (
    <aside
      aria-labelledby="guide-cta-title"
      className="mt-10 max-w-[56rem] rounded-lg border border-line bg-card p-6 md:mt-14 md:p-10"
    >
      <h2 id="guide-cta-title" className="text-xl font-bold">
        ご相談・ご依頼について
      </h2>
      <p className="mt-4 text-body leading-[1.9]">
        ホームページの制作・改修や、お問い合わせフォームの確認についてご相談いただけます。まだ内容が固まっていない段階でもかまいません。
      </p>
      <MoreLinks>
        <ButtonLink href="/#contact" variant="solid">
          相談する
        </ButtonLink>
        <ButtonLink href="/#service">提供サービスを見る</ButtonLink>
      </MoreLinks>
    </aside>
  );
}
