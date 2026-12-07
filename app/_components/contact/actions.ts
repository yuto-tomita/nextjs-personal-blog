"use server";

import { headers } from "next/headers";
import { takeRateLimit } from "@/lib/rate-limit";
import { isAcceptedInquiryType, type ContactState } from "./schema";

const LIMITS = { name: 100, company: 100, email: 254, message: 5000 } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Resend のメール送信 API（https://resend.com/docs/api-reference/emails/send-email） */
const RESEND_ENDPOINT = "https://api.resend.com/emails";
/** Resend が応答しないときに待つ上限 */
const RESEND_TIMEOUT_MS = 10_000;
/** 送信に必要な環境変数（値はログに出さない） */
const REQUIRED_ENV = ["RESEND_API_KEY", "CONTACT_FROM", "CONTACT_TO"] as const;

/** 同じ IP アドレスから送れるのは 1 時間に 5 回まで */
const RATE_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 } as const;

/** 送信元の IP アドレス。Vercel などのプロキシが付ける x-forwarded-for の先頭を使う */
async function clientIp() {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

/** 改行を含めない 1 行の値として取り出す（メールヘッダーへの差し込み対策） */
function line(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.replace(/[\r\n]+/g, " ").trim() : "";
}

export async function sendInquiry(
  prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // ボット対策: 人には見えない欄に入力があれば、送ったふりをして何もしない
  const attempt = prev.attempt + 1;
  if (line(formData, "website")) return { status: "success", attempt };

  const name = line(formData, "name");
  const company = line(formData, "company");
  const email = line(formData, "email");
  const type = line(formData, "type");
  const rawMessage = formData.get("message");
  const message = typeof rawMessage === "string" ? rawMessage.trim() : "";

  const errors: NonNullable<ContactState["errors"]> = {};
  if (!name) errors.name = "お名前を入力してください";
  else if (name.length > LIMITS.name)
    errors.name = "100 文字以内で入力してください";
  if (company.length > LIMITS.company)
    errors.company = "100 文字以内で入力してください";
  if (!email || email.length > LIMITS.email || !EMAIL.test(email))
    errors.email = "メールアドレスを正しく入力してください";
  // ご相談の種類は任意。選ぶ場合は一覧にある値（と掲載をやめた種類）だけを受け付ける
  if (type && !isAcceptedInquiryType(type))
    errors.type = "ご相談の種類を一覧から選び直してください";
  if (!message) errors.message = "ご相談内容を入力してください";
  else if (message.length > LIMITS.message)
    errors.message = "5000 文字以内で入力してください";

  const values = { name, company, email, type, message };
  if (Object.keys(errors).length > 0)
    return { status: "invalid", attempt, errors, values };

  // 入力に問題がなく、実際に送ろうとした回数だけを数える（入力ミスの直しでは減らない）
  if (!takeRateLimit(await clientIp(), RATE_LIMIT).allowed)
    return { status: "limited", attempt, values };

  // 送信元・宛先は環境変数で固定する（フォームの入力では変えられない）
  const missing = REQUIRED_ENV.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    console.error(`[contact] 環境変数が未設定です: ${missing.join(", ")}`);
    return { status: "error", attempt, values };
  }
  const { RESEND_API_KEY, CONTACT_FROM, CONTACT_TO } = process.env;
  const typeLabel = type || "（未選択）";

  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO],
        // 返信先だけは、上で検証したフォームのメールアドレスにする
        reply_to: email,
        subject: `【サイトからのご相談】${typeLabel}`,
        text: [
          `お名前: ${name}`,
          `会社名: ${company || "（未入力）"}`,
          `メールアドレス: ${email}`,
          `ご相談の種類: ${typeLabel}`,
          "",
          message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    });
    if (!res.ok) {
      // 応答の本文やフォームの内容は出さず、ステータスだけ残す
      console.error(`[contact] メール送信に失敗しました（HTTP ${res.status}）`);
      return { status: "error", attempt, values };
    }
    return { status: "success", attempt };
  } catch (error) {
    // 通信エラー・タイムアウト。エラーの種類だけ残す
    console.error(
      `[contact] メール送信に失敗しました（${error instanceof Error ? error.name : "unknown"}）`,
    );
    return { status: "error", attempt, values };
  }
}
