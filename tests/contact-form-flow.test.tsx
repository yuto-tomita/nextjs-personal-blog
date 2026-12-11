// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ContactState } from "@/app/_components/contact/schema";

// 送信（Server Action）は差し替える（実際のメール送信は行わない）
const sendInquiry =
  vi.fn<(prev: ContactState, data: FormData) => Promise<ContactState>>();
vi.mock("@/app/_components/contact/actions", () => ({
  sendInquiry: (prev: ContactState, data: FormData) => sendInquiry(prev, data),
}));
const trackLead = vi.fn();
vi.mock("@/lib/analytics", () => ({ trackLead: () => trackLead() }));

const { ContactForm } = await import("@/app/_components/contact/contact-form");
const { PackageCta, SELECT_INQUIRY_EVENT } =
  await import("@/app/_components/contact/package-cta");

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
  await act(async () =>
    root.render(
      <>
        <PackageCta type="LP 制作・更新" />
        <ContactForm />
      </>,
    ),
  );
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

const $ = <T extends Element>(selector: string) =>
  container.querySelector(selector) as T;
const select = () => $<HTMLSelectElement>("#type");

function type(id: string, value: string) {
  const el = $<HTMLInputElement | HTMLTextAreaElement>(`#${id}`);
  el.value = value;
}

async function choose(value: string) {
  await act(async () => {
    select().value = value;
    select().dispatchEvent(new Event("change", { bubbles: true }));
  });
}

async function submit() {
  await act(async () => {
    $<HTMLButtonElement>('button[type="submit"]').click();
  });
}

describe("フォームの必須項目", () => {
  it("必須はお名前・メールアドレス・ご相談内容だけ", () => {
    expect($<HTMLInputElement>("#name").required).toBe(true);
    expect($<HTMLInputElement>("#email").required).toBe(true);
    expect($<HTMLTextAreaElement>("#message").required).toBe(true);
    expect($<HTMLInputElement>("#company").required).toBe(false);
    expect(select().required).toBe(false);
  });

  it("初期値は「選択しない」で、記入例と返信先の説明がある", () => {
    expect(select().value).toBe("");
    expect(
      $<HTMLTextAreaElement>("#message").placeholder.startsWith("例："),
    ).toBe(true);
    expect(container.textContent).toContain(
      "ご返信は、このメールアドレスにお送りします。",
    );
  });
});

describe("メニューのボタンからの引き継ぎ", () => {
  it("ボタンで種類が選ばれ、ほかの入力は消えない", async () => {
    type("name", "山田");
    type("message", "途中まで書いた内容");
    await act(async () => {
      $<HTMLAnchorElement>('a[href="#contact"]').click();
    });
    expect(select().value).toBe("LP 制作・更新");
    expect($<HTMLInputElement>("#name").value).toBe("山田");
    expect($<HTMLTextAreaElement>("#message").value).toBe("途中まで書いた内容");
  });

  it("選ばれた種類は、本人が変更・解除できる", async () => {
    await act(async () => {
      window.dispatchEvent(
        new CustomEvent(SELECT_INQUIRY_EVENT, {
          detail: "既存システムの現状診断",
        }),
      );
    });
    expect(select().value).toBe("既存システムの現状診断");
    await choose("AI 業務自動化");
    expect(select().value).toBe("AI 業務自動化");
    await choose("");
    expect(select().value).toBe("");
  });

  it("一覧に無い値のイベントは無視する", async () => {
    await act(async () => {
      window.dispatchEvent(
        new CustomEvent(SELECT_INQUIRY_EVENT, { detail: "<script>" }),
      );
    });
    expect(select().value).toBe("");
  });
});

describe("送信", () => {
  it("種類を選ばずに送れる（送られる種類は空）", async () => {
    sendInquiry.mockImplementation(async (prev) => ({
      status: "success",
      attempt: prev.attempt + 1,
    }));
    type("name", "山田");
    type("email", "yamada@example.com");
    type("message", "相談です");
    await submit();
    expect(sendInquiry).toHaveBeenCalledTimes(1);
    expect(sendInquiry.mock.calls[0][1].get("type")).toBe("");
    expect(container.textContent).toContain("ご相談を受け付けました");
    expect(trackLead).toHaveBeenCalledTimes(1);
  });

  it("入力エラーのとき、入力内容と選んだ種類を保ったままエラーを出す", async () => {
    sendInquiry.mockImplementation(async (prev, data) => ({
      status: "invalid",
      attempt: prev.attempt + 1,
      errors: { email: "メールアドレスを正しく入力してください" },
      values: {
        name: String(data.get("name")),
        email: String(data.get("email")),
        message: String(data.get("message")),
        type: String(data.get("type")),
      },
    }));
    await act(async () => {
      window.dispatchEvent(
        new CustomEvent(SELECT_INQUIRY_EVENT, { detail: "既存システムの現状診断" }),
      );
    });
    type("name", "山田");
    type("email", "bad");
    type("message", "写真付きで見積もりを受けたい");
    await submit();
    expect($<HTMLInputElement>("#name").value).toBe("山田");
    expect($<HTMLTextAreaElement>("#message").value).toBe(
      "写真付きで見積もりを受けたい",
    );
    expect(select().value).toBe("既存システムの現状診断");
    expect($<HTMLInputElement>("#email").getAttribute("aria-invalid")).toBe(
      "true",
    );
    expect($<HTMLInputElement>("#email").getAttribute("aria-describedby")).toBe(
      "email-hint email-error",
    );
    expect(trackLead).not.toHaveBeenCalled();
  });

  it("送信に失敗したときは成功表示にならず、入力を保つ", async () => {
    sendInquiry.mockImplementation(async (prev, data) => ({
      status: "error",
      attempt: prev.attempt + 1,
      values: { name: String(data.get("name")) },
    }));
    type("name", "山田");
    await submit();
    expect(container.textContent).toContain("送信できませんでした");
    expect($<HTMLInputElement>("#name").value).toBe("山田");
    expect(trackLead).not.toHaveBeenCalled();
  });
});
