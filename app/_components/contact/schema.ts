import { packages } from "@/lib/pricing";

/** フォームの「ご相談の種類」。パッケージ名 + その他 */
export const inquiryTypes = [
  ...packages.map((item) => item.name),
  "その他・まだ決まっていない",
] as const;

export type ContactFields = "name" | "company" | "email" | "type" | "message";

export type ContactState = {
  status: "idle" | "invalid" | "limited" | "error" | "success";
  /** 送信のたびに増やし、フォームを入力値つきで描き直すためのキーにする */
  attempt: number;
  /** エラー時に入力内容を戻すための値 */
  values?: Partial<Record<ContactFields, string>>;
  errors?: Partial<Record<ContactFields, string>>;
};
