/**
 * お問い合わせフォームの「ご相談の種類」。選ぶのは任意で、未選択でも送れる。
 * 各メニューのボタン（この内容で相談する）は、ここにある値を選んだ状態でフォームへ移る。
 */
export const inquiryTypes = [
  "AI 業務自動化",
  "社内文書の AI 検索",
  "既存システムの現状診断",
  "既存システムの改修・モダン化",
  "月額の保守・改善",
  "LP 制作・更新",
  "ホームページ制作・改修",
  "技術相談（オンライン 60 分）",
  "その他・まだ決まっていない",
] as const;

export type InquiryType = (typeof inquiryTypes)[number];

export function isInquiryType(value: string): value is InquiryType {
  return (inquiryTypes as readonly string[]).includes(value);
}

/**
 * 掲載をやめた種類。一覧には出さないが、掲載終了前に開かれたままのフォームから届いた送信は受け付ける。
 * 2026-12: 技術顧問をメニューから外した。
 * 2026-12（リニューアル）: 受付の仕組み作り・スポット修正・調査・既存 Web システムの機能追加・改修をメニューから外した。
 */
export const retiredInquiryTypes = [
  "技術顧問",
  "受付の仕組み作り",
  "スポット修正・調査",
  "既存 Web システムの機能追加・改修",
] as const;

/** 送信として受け付ける種類（一覧にあるもの＋掲載をやめたもの） */
export function isAcceptedInquiryType(value: string) {
  return (
    isInquiryType(value) ||
    (retiredInquiryTypes as readonly string[]).includes(value)
  );
}
