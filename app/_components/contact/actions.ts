"use server";

import { headers } from "next/headers";
import { createTransport } from "nodemailer";
import { takeRateLimit } from "@/lib/rate-limit";
import { inquiryTypes, type ContactState } from "./schema";

const LIMITS = { name: 100, company: 100, email: 254, message: 5000 } as const;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  if (!(inquiryTypes as readonly string[]).includes(type))
    errors.type = "ご相談の種類を選んでください";
  if (!message) errors.message = "ご相談内容を入力してください";
  else if (message.length > LIMITS.message)
    errors.message = "5000 文字以内で入力してください";

  const values = { name, company, email, type, message };
  if (Object.keys(errors).length > 0)
    return { status: "invalid", attempt, errors, values };

  // 入力に問題がなく、実際に送ろうとした回数だけを数える（入力ミスの直しでは減らない）
  if (!takeRateLimit(await clientIp(), RATE_LIMIT).allowed)
    return { status: "limited", attempt, values };

  const { MAIL_USER, MAIL_PASS, MAIL_FROM } = process.env;
  if (!MAIL_USER || !MAIL_PASS || !MAIL_FROM) {
    console.error("[contact] MAIL_USER / MAIL_PASS / MAIL_FROM が未設定です");
    return { status: "error", attempt, values };
  }

  try {
    await createTransport({
      service: "gmail",
      auth: { user: MAIL_USER, pass: MAIL_PASS },
    }).sendMail({
      from: MAIL_FROM,
      to: MAIL_FROM,
      replyTo: email,
      subject: `【サイトからのご相談】${type}`,
      text: [
        `お名前: ${name}`,
        `会社名: ${company || "（未入力）"}`,
        `メールアドレス: ${email}`,
        `ご相談の種類: ${type}`,
        "",
        message,
      ].join("\n"),
    });
    return { status: "success", attempt };
  } catch (error) {
    console.error("[contact] メール送信に失敗しました", error);
    return { status: "error", attempt, values };
  }
}
