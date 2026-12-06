// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContactState } from "@/app/_components/contact/schema";

// 送信（Server Action）は差し替え、各テストで返す結果を決める
const sendInquiry =
  vi.fn<(prev: ContactState, data: FormData) => Promise<ContactState>>();
vi.mock("@/app/_components/contact/actions", () => ({
  sendInquiry: (prev: ContactState, data: FormData) => sendInquiry(prev, data),
}));
const trackLead = vi.fn();
vi.mock("@/lib/analytics", () => ({ trackLead: () => trackLead() }));

const { ContactForm, shouldTrackLead } =
  await import("@/app/_components/contact/contact-form");

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;

beforeEach(async () => {
  sendInquiry.mockReset();
  trackLead.mockReset();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root.render(<ContactForm />));
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

/** フォームを送信し、結果の描画まで待つ */
async function submit({ honeypot = "" } = {}) {
  const form = container.querySelector("form")!;
  (form.querySelector("#website") as HTMLInputElement).value = honeypot;
  await act(async () => {
    (form.querySelector('button[type="submit"]') as HTMLButtonElement).click();
  });
}

function respond(status: ContactState["status"]) {
  sendInquiry.mockImplementation(async (prev) => ({
    status,
    attempt: prev.attempt + 1,
  }));
}

describe("お問い合わせの送信成功の計測（generate_lead）", () => {
  it("人が送って成功したときに 1 回だけ記録し、入力値は渡さない", async () => {
    respond("success");
    await submit();
    expect(container.textContent).toContain("ご相談を受け付けました");
    expect(trackLead).toHaveBeenCalledTimes(1);
    expect(trackLead).toHaveBeenCalledWith();
    // 成功画面が描き直されても重ねて記録しない
    await act(async () => root.render(<ContactForm />));
    expect(trackLead).toHaveBeenCalledTimes(1);
  });

  it.each(["invalid", "limited", "error"] as const)(
    "結果が %s のときは記録しない",
    async (status) => {
      respond(status);
      await submit();
      expect(sendInquiry).toHaveBeenCalledTimes(1);
      expect(trackLead).not.toHaveBeenCalled();
    },
  );

  it("ボット対策の欄に入力がある送信は、成功の表示でも記録しない", async () => {
    respond("success");
    await submit({ honeypot: "https://spam.example" });
    expect(container.textContent).toContain("ご相談を受け付けました");
    expect(trackLead).not.toHaveBeenCalled();
  });

  it("失敗のあと、送り直して成功したら 1 回記録する", async () => {
    respond("error");
    await submit();
    respond("success");
    await submit();
    expect(trackLead).toHaveBeenCalledTimes(1);
  });

  it("ボタンを押しただけ（送信前）では記録しない", async () => {
    sendInquiry.mockImplementation(() => new Promise(() => {}));
    await submit();
    expect(trackLead).not.toHaveBeenCalled();
  });
});

describe("shouldTrackLead", () => {
  const success: ContactState = { status: "success", attempt: 2 };
  it("その回が人の送信で、未記録の成功だけ true", () => {
    expect(shouldTrackLead(success, 2, null)).toBe(true);
    expect(shouldTrackLead(success, 2, 2)).toBe(false);
    expect(shouldTrackLead(success, null, null)).toBe(false);
    expect(shouldTrackLead(success, 1, null)).toBe(false);
    expect(shouldTrackLead({ status: "error", attempt: 2 }, 2, null)).toBe(
      false,
    );
  });
});
