/**
 * お問い合わせフォームの「ご相談の種類」。選ぶのは任意で、未選択でも送れる。
 * 各メニューのボタン（この内容で相談する）は、ここにある値を選んだ状態でフォームへ移る。
 */
export const inquiryTypes = [
  "受付の仕組み作り",
  "ホームページ制作・改修",
  "LP 制作・更新",
  "AI 業務自動化",
  "スポット修正・調査",
  "技術顧問",
  "既存 Web システムの機能追加・改修",
  "その他・まだ決まっていない",
] as const;

export type InquiryType = (typeof inquiryTypes)[number];

export function isInquiryType(value: string): value is InquiryType {
  return (inquiryTypes as readonly string[]).includes(value);
}
