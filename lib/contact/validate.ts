/**
 * お問い合わせフォームの入力チェック。
 * ブラウザ（入力ミスをすぐ伝える）とサーバー（Pages Functions。こちらが本番の判定）の両方で使う。
 * Node の型除去でもそのまま動くよう、enum など TypeScript 固有の構文は使わない。
 */

/** Turnstile ウィジェットに付ける action 名。サーバーで一致を確かめる */
export const TURNSTILE_ACTION = "contact";

export const CONTACT_LIMITS = { name: 100, email: 254, message: 5000 } as const;

export type ContactField = "name" | "email" | "message";
export type ContactValues = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

export type ContactValidation =
  | { ok: true; values: ContactValues }
  | { ok: false; values: ContactValues; errors: ContactErrors };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** 改行・タブ以外の制御文字（ヌル文字など） */
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

/** 1 行の値: 改行をスペースにし、前後の空白を落とす（メールヘッダーへの差し込み対策） */
function oneLine(value: unknown) {
  return typeof value === "string" ? value.replace(/[\r\n]+/g, " ").trim() : "";
}

/** 複数行の値: 改行コードを \n にそろえ、前後の空白を落とす */
function multiLine(value: unknown) {
  return typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
}

export function validateContact(input: unknown): ContactValidation {
  const source =
    input && typeof input === "object"
      ? (input as Record<string, unknown>)
      : {};
  const values: ContactValues = {
    name: oneLine(source.name),
    email: oneLine(source.email),
    message: multiLine(source.message),
  };

  const errors: ContactErrors = {};
  if (!values.name) errors.name = "お名前を入力してください";
  else if (values.name.length > CONTACT_LIMITS.name)
    errors.name = `${CONTACT_LIMITS.name} 文字以内で入力してください`;
  else if (CONTROL.test(values.name))
    errors.name = "使用できない文字が含まれています";

  if (!values.email) errors.email = "メールアドレスを入力してください";
  else if (
    values.email.length > CONTACT_LIMITS.email ||
    !EMAIL.test(values.email) ||
    CONTROL.test(values.email)
  )
    errors.email = "メールアドレスを正しく入力してください";

  if (!values.message) errors.message = "ご相談内容を入力してください";
  else if (values.message.length > CONTACT_LIMITS.message)
    errors.message = `${CONTACT_LIMITS.message} 文字以内で入力してください`;
  else if (CONTROL.test(values.message))
    errors.message = "使用できない文字が含まれています";

  return Object.keys(errors).length > 0
    ? { ok: false, values, errors }
    : { ok: true, values };
}
