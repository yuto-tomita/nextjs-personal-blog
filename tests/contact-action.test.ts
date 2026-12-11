import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContactState } from "@/app/_components/contact/schema";

/** テストごとに別の IP にして、レート制限が他のテストに影響しないようにする */
let ip = "203.0.113.1";
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ "x-forwarded-for": `${ip}, 10.0.0.1` }),
}));

const { sendInquiry } = await import("@/app/_components/contact/actions");

const ENV = {
  RESEND_API_KEY: "re_test_secret_value",
  CONTACT_FROM: "Devanect <contact@notify.devanect.com>",
  CONTACT_TO: "owner@example.com",
};

const VALID = {
  name: "山田 太郎",
  company: "テスト株式会社",
  email: "  taro@example.com ",
  type: "LP 制作・更新",
  message: "相談内容の本文です",
};

const initial: ContactState = { status: "idle", attempt: 0 };

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.append(key, value);
  return data;
}

let fetchMock: ReturnType<typeof vi.fn>;
let errorLog: ReturnType<typeof vi.spyOn>;
let ipCount = 0;

/** 送ったリクエストの本文（JSON）を取り出す */
function sentBody(call = 0) {
  const [, init] = fetchMock.mock.calls[call] as [string, RequestInit];
  return JSON.parse(String(init.body));
}

/** ログに秘密やフォームの内容が出ていないこと */
function expectNoSensitiveLogs() {
  const logged = errorLog.mock.calls.flat().map(String).join("\n");
  for (const secret of [
    ENV.RESEND_API_KEY,
    ENV.CONTACT_TO,
    "contact@notify.devanect.com",
    VALID.name,
    "taro@example.com",
    VALID.message,
    VALID.company,
  ]) {
    expect(logged).not.toContain(secret);
  }
}

beforeEach(() => {
  ip = `203.0.113.${++ipCount}`;
  for (const [key, value] of Object.entries(ENV)) vi.stubEnv(key, value);
  fetchMock = vi.fn(async () => new Response('{"id":"x"}', { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("sendInquiry（Resend 経由）", () => {
  it("固定の送信元・宛先に、検証済みのメールアドレスを Reply-To にして 1 通送る", async () => {
    const result = await sendInquiry(initial, form(VALID));

    expect(result).toEqual({ status: "success", attempt: 1 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("authorization")).toBe(
      `Bearer ${ENV.RESEND_API_KEY}`,
    );
    const body = sentBody();
    expect(body.from).toBe(ENV.CONTACT_FROM);
    expect(body.to).toEqual([ENV.CONTACT_TO]);
    expect(body.reply_to).toBe("taro@example.com");
    expect(body.subject).toBe("【サイトからのご相談】LP 制作・更新");
    expect(body.text).toContain("お名前: 山田 太郎");
    expect(body.text).toContain(VALID.message);
  });

  it("フォームに to / from / reply_to を足しても、宛先・送信元は変わらない", async () => {
    await sendInquiry(
      initial,
      form({
        ...VALID,
        to: "attacker@example.com",
        from: "attacker@example.com",
        reply_to: "attacker@example.com",
      }),
    );

    const body = sentBody();
    expect(body.to).toEqual([ENV.CONTACT_TO]);
    expect(body.from).toBe(ENV.CONTACT_FROM);
    expect(body.reply_to).toBe("taro@example.com");
  });

  it("改行を含むメールアドレス（ヘッダー差し込み）は入力エラーにして送らない", async () => {
    const result = await sendInquiry(
      initial,
      form({ ...VALID, email: "taro@example.com\r\nBcc: x@example.com" }),
    );

    expect(result.status).toBe("invalid");
    expect(result.errors?.email).toBeDefined();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ご相談の種類は未選択でも受け付け、件名と本文に（未選択）と書く", async () => {
    const result = await sendInquiry(initial, form({ ...VALID, type: "" }));

    expect(result.status).toBe("success");
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.subject).toBe("【サイトからのご相談】（未選択）");
    expect(body.text).toContain("ご相談の種類: （未選択）");
  });

  it("会社名は任意（未入力でも受け付ける）", async () => {
    const result = await sendInquiry(initial, form({ ...VALID, company: "" }));
    expect(result.status).toBe("success");
  });

  it("新しい種類（社内文書の AI 検索）も受け付ける", async () => {
    const result = await sendInquiry(
      initial,
      form({ ...VALID, type: "社内文書の AI 検索" }),
    );
    expect(result.status).toBe("success");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).subject).toBe(
      "【サイトからのご相談】社内文書の AI 検索",
    );
  });

  it("掲載をやめた種類（技術顧問）は、開いたままのフォームからの送信として受け付ける", async () => {
    const result = await sendInquiry(
      initial,
      form({ ...VALID, type: "技術顧問" }),
    );
    expect(result.status).toBe("success");
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).subject).toBe(
      "【サイトからのご相談】技術顧問",
    );
  });

  it("一覧に無い種類は入力エラーにして送らない（入力値は返す）", async () => {
    const result = await sendInquiry(
      initial,
      form({ ...VALID, type: "改ざんされた値" }),
    );
    expect(result.status).toBe("invalid");
    expect(result.errors?.type).toBeDefined();
    expect(result.values?.message).toBe(VALID.message);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("入力ミスは送らず、入力値を返す", async () => {
    const result = await sendInquiry(
      initial,
      form({ name: "テスト", email: "bad", type: "", message: "" }),
    );

    expect(result.status).toBe("invalid");
    expect(result.values?.name).toBe("テスト");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ハニーポットに入力があれば、送ったふりをして何もしない", async () => {
    const result = await sendInquiry(
      initial,
      form({ ...VALID, website: "https://spam.example" }),
    );

    expect(result).toEqual({ status: "success", attempt: 1 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("同じ IP からの 6 回目は送らない（1 時間に 5 回まで）", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await sendInquiry(initial, form(VALID))).status).toBe("success");
    }
    const sixth = await sendInquiry(initial, form(VALID));

    expect(sixth.status).toBe("limited");
    expect(fetchMock).toHaveBeenCalledTimes(5);
  });

  it("Resend がエラーを返したら成功にせず、入力値を返す（ログに内容・秘密を出さない）", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response('{"message":"The from domain is not verified"}', {
        status: 403,
      }),
    );

    const result = await sendInquiry(initial, form(VALID));

    expect(result.status).toBe("error");
    expect(result.values?.message).toBe(VALID.message);
    expect(errorLog).toHaveBeenCalledWith(expect.stringContaining("HTTP 403"));
    expectNoSensitiveLogs();
  });

  it("通信エラー・タイムアウトでも成功にしない（ログに内容・秘密を出さない）", async () => {
    fetchMock.mockRejectedValueOnce(
      new DOMException("The operation was aborted", "TimeoutError"),
    );

    const result = await sendInquiry(initial, form(VALID));

    expect(result.status).toBe("error");
    expect(errorLog).toHaveBeenCalledWith(
      expect.stringContaining("TimeoutError"),
    );
    expectNoSensitiveLogs();
  });

  it("環境変数が欠けていれば送らず、ログには変数名だけを出す", async () => {
    vi.stubEnv("CONTACT_TO", "");

    const result = await sendInquiry(initial, form(VALID));

    expect(result.status).toBe("error");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(errorLog).toHaveBeenCalledWith(
      expect.stringContaining("CONTACT_TO"),
    );
    expectNoSensitiveLogs();
  });
});
