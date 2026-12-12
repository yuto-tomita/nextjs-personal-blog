import { ButtonLink, MoreLinks } from "../_components/more-link";
import { servicePath, serviceBySlug } from "@/lib/services";

/**
 * ガイドの末尾: 関連サービスと相談の入口。
 * 記事の frontmatter に service があれば、その詳細ページ（/services/[slug]）へ直接リンクする。
 */
export function GuideCta({ service: slug }: { service?: string } = {}) {
  const service = slug ? serviceBySlug(slug) : undefined;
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
        {service ? (
          <ButtonLink href={servicePath(service)}>
            {`${service.titleJa}の内容と料金を見る`}
          </ButtonLink>
        ) : (
          <ButtonLink href="/#service">提供サービスを見る</ButtonLink>
        )}
      </MoreLinks>
    </aside>
  );
}
