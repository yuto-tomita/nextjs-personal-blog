/**
 * POST /api/contact の処理（functions/api/contact.ts）のテスト。
 * Turnstile と Resend への通信はモックに差し替え、実際の外部送信は行わない。
 * 実行: pnpm test（Node の型除去で .ts をそのまま動かす）
 */
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  handleContact,
  RESEND_EMAILS_URL,
  TURNSTILE_VERIFY_URL,
  type ContactDeps,
  type ContactEnv,
} from "../functions/api/contact.ts";
import { validateContact } from "../lib/contact/validate.ts";

const ORIGIN = "https://example.test";

/** テスト用のダミー設定（実在しない値） */
const env: ContactEnv = {
  TURNSTILE_SECRET_KEY: "test-turnstile-secret",
  RESEND_API_KEY: "test-resend-key",
  CONTACT_FROM_EMAIL: "Site <contact@mail.example.test>",
  CONTACT_TO_EMAIL: "owner@example.test",
};

const valid = {
  name: "山田 太郎",
  email: "taro@example.test",
  message: "サイト制作の相談です。\n予算は未定です。",
  turnstileToken: "token-ok",
};

type Call = { url: string; init?: RequestInit };

function mockDeps(
  respond: {
    turnstile?: () => Response | Promise<Response>;
    resend?: () => Response | Promise<Response>;
  } = {},
) {
  const calls: Call[] = [];
  const logs: string[] = [];
  const deps: ContactDeps = {
    fetch: async (url, init) => {
      calls.push({ url, init });
      if (url === TURNSTILE_VERIFY_URL)
        return respond.turnstile
          ? respond.turnstile()
          : Response.json({ success: true, action: "contact" });
      if (url === RESEND_EMAILS_URL)
        return respond.resend
          ? respond.resend()
          : Response.json({ id: "mock-id" });
      throw new Error(`unexpected fetch: ${url}`);
    },
    log: (message) => logs.push(message),
  };
  return { deps, calls, logs };
}

function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(`${ORIGIN}/api/contact`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      origin: ORIGIN,
      "cf-connecting-ip": "203.0.113.10",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

/** ログに個人情報・秘密情報が出ていないこと */
function assertCleanLogs(logs: string[]) {
  const joined = logs.join("\n");
  for (const secret of [
    valid.name,
    valid.email,
    "サイト制作",
    env.TURNSTILE_SECRET_KEY!,
    env.RESEND_API_KEY!,
    env.CONTACT_TO_EMAIL!,
    valid.turnstileToken,
  ])
    assert.ok(!joined.includes(secret), `log leaked: ${secret}`);
}

describe("正常送信", () => {
  it("Turnstile を検証してから、管理者宛てに 1 通だけ送る", async () => {
    const { deps, calls, logs } = mockDeps();
    const res = await handleContact(post(valid), env, deps);

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
    assert.equal(res.headers.get("cache-control"), "no-store");

    assert.deepEqual(
      calls.map((c) => c.url),
      [TURNSTILE_VERIFY_URL, RESEND_EMAILS_URL],
    );

    const verify = new URLSearchParams(calls[0].init?.body as URLSearchParams);
    assert.equal(verify.get("secret"), env.TURNSTILE_SECRET_KEY);
    assert.equal(verify.get("response"), "token-ok");
    assert.equal(verify.get("remoteip"), "203.0.113.10");

    const headers = new Headers(calls[1].init?.headers);
    assert.equal(headers.get("authorization"), `Bearer ${env.RESEND_API_KEY}`);
    const mail = JSON.parse(String(calls[1].init?.body));
    assert.equal(mail.from, env.CONTACT_FROM_EMAIL);
    assert.deepEqual(mail.to, [env.CONTACT_TO_EMAIL]);
    assert.deepEqual(mail.reply_to, [valid.email]);
    assert.ok(mail.text.includes(valid.message));
    assertCleanLogs(logs);
  });

  it("投稿者が to / from / cc を送ってきても、宛先はサーバー設定のまま", async () => {
    const { deps, calls } = mockDeps();
    const res = await handleContact(
      post({
        ...valid,
        to: "attacker@example.test",
        from: "attacker@example.test",
        cc: "x@example.test",
      }),
      env,
      deps,
    );
    assert.equal(res.status, 200);
    const mail = JSON.parse(String(calls[1].init?.body));
    assert.deepEqual(mail.to, [env.CONTACT_TO_EMAIL]);
    assert.equal(mail.from, env.CONTACT_FROM_EMAIL);
    assert.equal(mail.cc, undefined);
  });

  it("名前の改行は件名に入らない（ヘッダー差し込み対策）", async () => {
    const { deps, calls } = mockDeps();
    await handleContact(
      post({ ...valid, name: "太郎\r\nBcc: x@example.test" }),
      env,
      deps,
    );
    const mail = JSON.parse(String(calls[1].init?.body));
    assert.ok(!/[\r\n]/.test(mail.subject));
  });
});

describe("入力不正", () => {
  const cases: [string, Record<string, unknown>, string[]][] = [
    ["すべて空", { turnstileToken: "t" }, ["name", "email", "message"]],
    ["メール形式", { ...valid, email: "not-an-email" }, ["email"]],
    ["名前が長すぎる", { ...valid, name: "あ".repeat(101) }, ["name"]],
    ["本文が長すぎる", { ...valid, message: "あ".repeat(5001) }, ["message"]],
    [
      "空白だけ",
      { ...valid, name: "   ", message: "\n\n" },
      ["name", "message"],
    ],
    ["制御文字", { ...valid, message: "a\u0000b" }, ["message"]],
    ["文字列以外", { ...valid, email: 123 }, ["email"]],
  ];
  for (const [label, body, fields] of cases) {
    it(`${label} → 400 で項目ごとのエラー、外部には送らない`, async () => {
      const { deps, calls } = mockDeps();
      const res = await handleContact(post(body), env, deps);
      assert.equal(res.status, 400);
      const data = await res.json();
      assert.equal(data.error, "invalid");
      assert.deepEqual(Object.keys(data.fields).sort(), [...fields].sort());
      assert.equal(calls.length, 0);
    });
  }

  it("上限ちょうどの長さは受け付ける", () => {
    const result = validateContact({
      name: "あ".repeat(100),
      email: `${"a".repeat(240)}@example.test`,
      message: "あ".repeat(5000),
    });
    assert.equal(result.ok, true);
  });

  it("壊れた JSON → 400", async () => {
    const { deps, calls } = mockDeps();
    const res = await handleContact(post("{oops"), env, deps);
    assert.equal(res.status, 400);
    assert.equal(calls.length, 0);
  });

  it("JSON 以外の Content-Type → 415", async () => {
    const { deps } = mockDeps();
    const res = await handleContact(
      post("name=a", { "content-type": "application/x-www-form-urlencoded" }),
      env,
      deps,
    );
    assert.equal(res.status, 415);
  });

  it("大きすぎる本文 → 413", async () => {
    const { deps, calls } = mockDeps();
    const res = await handleContact(
      post({ ...valid, message: "x".repeat(40_000) }),
      env,
      deps,
    );
    assert.equal(res.status, 413);
    assert.equal(calls.length, 0);
  });

  it("別オリジンからの POST → 403", async () => {
    const { deps, calls } = mockDeps();
    const res = await handleContact(
      post(valid, { origin: "https://evil.example" }),
      env,
      deps,
    );
    assert.equal(res.status, 403);
    assert.equal(calls.length, 0);
  });

  it("POST 以外 → 405", async () => {
    const { deps } = mockDeps();
    const res = await handleContact(
      new Request(`${ORIGIN}/api/contact`),
      env,
      deps,
    );
    assert.equal(res.status, 405);
    assert.equal(res.headers.get("allow"), "POST");
  });
});

describe("Turnstile 拒否", () => {
  it("トークンが無い → 400、外部には送らない", async () => {
    const { deps, calls } = mockDeps();
    const { turnstileToken: _omit, ...rest } = valid;
    void _omit;
    const res = await handleContact(post(rest), env, deps);
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error, "turnstile");
    assert.equal(calls.length, 0);
  });

  it("siteverify が success:false → 403、メールは送らない", async () => {
    const { deps, calls, logs } = mockDeps({
      turnstile: () =>
        Response.json({
          success: false,
          "error-codes": ["invalid-input-response"],
        }),
    });
    const res = await handleContact(post(valid), env, deps);
    assert.equal(res.status, 403);
    assert.equal((await res.json()).error, "turnstile");
    assert.deepEqual(
      calls.map((c) => c.url),
      [TURNSTILE_VERIFY_URL],
    );
    assert.ok(logs.some((l) => l.includes("invalid-input-response")));
    assertCleanLogs(logs);
  });

  it("action が違うトークン → 403", async () => {
    const { deps, calls } = mockDeps({
      turnstile: () => Response.json({ success: true, action: "login" }),
    });
    const res = await handleContact(post(valid), env, deps);
    assert.equal(res.status, 403);
    assert.equal(calls.length, 1);
  });

  it("siteverify に届かない → 503（成功扱いにしない）", async () => {
    const { deps, calls } = mockDeps({
      turnstile: () => {
        throw new TypeError("network down");
      },
    });
    const res = await handleContact(post(valid), env, deps);
    assert.equal(res.status, 503);
    assert.equal((await res.json()).error, "unavailable");
    assert.equal(calls.length, 1);
  });
});

describe("Resend 失敗", () => {
  it("API がエラーを返す → 502、ログはステータスだけ", async () => {
    const { deps, logs } = mockDeps({
      resend: () =>
        Response.json(
          { message: `invalid to: ${env.CONTACT_TO_EMAIL}` },
          { status: 422 },
        ),
    });
    const res = await handleContact(post(valid), env, deps);
    assert.equal(res.status, 502);
    assert.deepEqual(await res.json(), { ok: false, error: "unavailable" });
    assert.ok(logs.some((l) => l.includes("422")));
    assertCleanLogs(logs);
  });

  it("通信エラー → 502", async () => {
    const { deps } = mockDeps({
      resend: () => {
        throw new TypeError("network down");
      },
    });
    const res = await handleContact(post(valid), env, deps);
    assert.equal(res.status, 502);
  });
});

describe("設定漏れ", () => {
  it("環境変数が欠けている → 503、変数名だけをログに出し外部には送らない", async () => {
    const { deps, calls, logs } = mockDeps();
    const res = await handleContact(
      post(valid),
      { ...env, RESEND_API_KEY: undefined, CONTACT_TO_EMAIL: "" },
      deps,
    );
    assert.equal(res.status, 503);
    assert.equal(calls.length, 0);
    assert.deepEqual(logs, ["missing env: RESEND_API_KEY, CONTACT_TO_EMAIL"]);
  });
});
