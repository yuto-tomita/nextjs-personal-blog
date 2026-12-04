/**
 * Cloudflare Pages Functions: POST /api/contact
 * public/_routes.json で Functions を動かすのはこのパスだけに絞っている。
 *
 * 流れ: 送信元・形式・サイズの確認 → 入力チェック → Turnstile をサーバーで検証 → Resend で管理者へ通知。
 * - 宛先（To）と送信元（From）はサーバーの環境変数だけで決め、投稿者のアドレスは Reply-To にだけ使う。
 * - ログには入力内容・メールアドレス・秘密情報を出さない（出すのは処理の段階と HTTP ステータスだけ）。
 * - 外部 API の呼び出しは deps.fetch 経由にし、テストでは差し替えて実際には送らない。
 * - Next 側の型チェックとテスト（Node）からも読むため、Workers 専用の型（PagesFunction）は使わない。
 */
import {
  TURNSTILE_ACTION,
  validateContact,
  type ContactErrors,
} from "../../lib/contact/validate.ts";

export type ContactEnv = {
  /** Turnstile のシークレットキー（秘密情報） */
  TURNSTILE_SECRET_KEY?: string;
  /** Resend の API キー（秘密情報） */
  RESEND_API_KEY?: string;
  /** Resend で検証済みのドメインの送信元。例: "Devanect お問い合わせ <contact@mail.example.com>" */
  CONTACT_FROM_EMAIL?: string;
  /** 通知を受け取る管理者のアドレス（固定） */
  CONTACT_TO_EMAIL?: string;
};

export type ContactDeps = {
  fetch: (input: string, init?: RequestInit) => Promise<Response>;
  log: (message: string) => void;
};

export type ContactErrorCode =
  | "bad_request"
  | "forbidden"
  | "too_large"
  | "unsupported_media_type"
  | "invalid"
  | "turnstile"
  | "unavailable";

export type ContactResponseBody =
  { ok: true } | { ok: false; error: ContactErrorCode; fields?: ContactErrors };

export const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
export const RESEND_EMAILS_URL = "https://api.resend.com/emails";

/** リクエスト本文の上限（入力の上限 5000 文字 + 余裕。全角は UTF-8 で 3 バイト） */
const MAX_BODY_BYTES = 32 * 1024;
const UPSTREAM_TIMEOUT_MS = 10_000;

const REQUIRED_ENV = [
  "TURNSTILE_SECRET_KEY",
  "RESEND_API_KEY",
  "CONTACT_FROM_EMAIL",
  "CONTACT_TO_EMAIL",
] as const;

function json(body: ContactResponseBody, status: number) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

const fail = (
  error: ContactErrorCode,
  status: number,
  fields?: ContactErrors,
) => json({ ok: false, error, ...(fields && { fields }) }, status);

function defaultDeps(): ContactDeps {
  return {
    fetch: (input, init) => fetch(input, init),
    log: (message) => console.warn(`[contact] ${message}`),
  };
}

async function readBody(request: Request): Promise<string | null> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return null;
  const buffer = await request.arrayBuffer();
  if (buffer.byteLength > MAX_BODY_BYTES) return null;
  return new TextDecoder().decode(buffer);
}

type TurnstileResult = "ok" | "rejected" | "unavailable";

async function verifyTurnstile(
  token: string,
  secret: string,
  remoteIp: string | null,
  deps: ContactDeps,
): Promise<TurnstileResult> {
  const form = new URLSearchParams({ secret, response: token });
  if (remoteIp) form.set("remoteip", remoteIp);
  try {
    const res = await deps.fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!res.ok) {
      deps.log(`turnstile verify http ${res.status}`);
      return "unavailable";
    }
    const data = (await res.json()) as {
      success?: boolean;
      action?: string;
      "error-codes"?: unknown;
    };
    if (data.success !== true) {
      const codes = Array.isArray(data["error-codes"])
        ? data["error-codes"].filter((c) => typeof c === "string").join(",")
        : "";
      deps.log(`turnstile rejected ${codes}`.trim());
      return "rejected";
    }
    // ダッシュボードのテスト用キーは action を返さないので、返ってきたときだけ照合する
    if (data.action && data.action !== TURNSTILE_ACTION) {
      deps.log("turnstile action mismatch");
      return "rejected";
    }
    return "ok";
  } catch {
    deps.log("turnstile verify request failed");
    return "unavailable";
  }
}

async function sendMail(
  values: { name: string; email: string; message: string },
  env: Required<ContactEnv>,
  deps: ContactDeps,
): Promise<boolean> {
  try {
    const res = await deps.fetch(RESEND_EMAILS_URL, {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL,
        to: [env.CONTACT_TO_EMAIL],
        reply_to: [values.email],
        subject: `【サイトからのご相談】${values.name} 様`,
        text: [
          "Web サイトのお問い合わせフォームから、次のご相談が届きました。",
          "このメールに返信すると、ご相談者に届きます。",
          "",
          `お名前: ${values.name}`,
          `メールアドレス: ${values.email}`,
          "",
          "ご相談内容:",
          values.message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!res.ok) {
      // 本文には宛先などが含まれうるため、ステータスだけを残す
      deps.log(`resend failed http ${res.status}`);
      return false;
    }
    return true;
  } catch {
    deps.log("resend request failed");
    return false;
  }
}

export async function handleContact(
  request: Request,
  env: ContactEnv,
  deps: ContactDeps = defaultDeps(),
): Promise<Response> {
  if (request.method !== "POST") {
    const res = fail("bad_request", 405);
    res.headers.set("allow", "POST");
    return res;
  }

  // 同一オリジンのフォームからだけ受け付ける（ブラウザは POST に Origin を付ける）
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return fail("forbidden", 403);

  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("application/json"))
    return fail("unsupported_media_type", 415);

  const raw = await readBody(request);
  if (raw === null) return fail("too_large", 413);

  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return fail("bad_request", 400);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload))
    return fail("bad_request", 400);

  const result = validateContact(payload);
  if (!result.ok) return fail("invalid", 400, result.errors);

  const token = (payload as Record<string, unknown>).turnstileToken;
  if (typeof token !== "string" || !token || token.length > 2048)
    return fail("turnstile", 400);

  const missing = REQUIRED_ENV.filter((key) => !env[key]);
  if (missing.length > 0) {
    // 名前だけを出す（値は出さない）
    deps.log(`missing env: ${missing.join(", ")}`);
    return fail("unavailable", 503);
  }
  const config = env as Required<ContactEnv>;

  const turnstile = await verifyTurnstile(
    token,
    config.TURNSTILE_SECRET_KEY,
    request.headers.get("cf-connecting-ip"),
    deps,
  );
  if (turnstile === "rejected") return fail("turnstile", 403);
  if (turnstile === "unavailable") return fail("unavailable", 503);

  const sent = await sendMail(result.values, config, deps);
  if (!sent) return fail("unavailable", 502);

  return json({ ok: true }, 200);
}

type Context = { request: Request; env: ContactEnv };

export const onRequestPost = ({ request, env }: Context) =>
  handleContact(request, env);

/** POST 以外は 405（静的ファイルへは流さない） */
export const onRequest = ({ request, env }: Context) =>
  handleContact(request, env);
