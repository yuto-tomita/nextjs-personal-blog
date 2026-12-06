import { describe, expect, it } from "vitest";
import { offers } from "@/lib/pricing";
import { inquiryTypes } from "@/lib/inquiry";
import { homepage, intake } from "@/lib/services";

describe("メニューと料金の目安（元データ 1 か所）", () => {
  it("6 つのメニューと価格をそのまま維持している", () => {
    expect(offers.map((item) => [item.name, item.price])).toEqual([
      ["Web サイト制作", "¥6万〜"],
      ["LP 制作・更新", "¥15万〜"],
      ["既存 Web システムの機能追加・改修", "¥4万〜"],
      ["AI 業務自動化の試験導入（PoC）", "¥20万〜"],
      ["スポット修正・調査", "¥1万〜"],
      ["技術顧問", "月 ¥5万〜"],
    ]);
  });

  it("各メニューのボタンが選ぶ種類は、フォームの一覧にあり重複しない", () => {
    const types = offers.map((item) => item.inquiryType);
    for (const type of types) expect(inquiryTypes).toContain(type);
    expect(new Set(types).size).toBe(types.length);
  });

  it("フォームの種類は指定の 8 つ", () => {
    expect(inquiryTypes).toEqual([
      "受付の仕組み作り",
      "ホームページ制作・改修",
      "LP 制作・更新",
      "AI 業務自動化",
      "スポット修正・調査",
      "技術顧問",
      "既存 Web システムの機能追加・改修",
      "その他・まだ決まっていない",
    ]);
  });

  it("「こんな方に」は全メニューで 1 文ずつ", () => {
    for (const item of offers) {
      expect(item.forWhom).toMatch(/^[^。\n]+。$/);
    }
  });

  it("おすすめ等のバッジ用の文言を持たない", () => {
    expect(JSON.stringify(offers)).not.toMatch(/おすすめ|人気|No\.1/);
  });

  it("Web サイト制作の料金に、予約・見積もりの受付や外部連携は含めない（別途と明記）", () => {
    const website = offers.find((item) => item.id === "website")!;
    expect(website.separately).toMatch(/予約・見積もりの受付/);
    expect(website.separately).toMatch(/外部サービスとの連携/);
    expect(website.includes).toEqual(homepage.includes);
    expect(JSON.stringify(website.includes)).not.toMatch(/予約|見積|連携/);
  });

  it("受付の仕組み作りは料金を決めず、お見積りとする", () => {
    expect(intake.price).toMatch(/お見積り/);
    expect(intake.price).not.toMatch(/¥|円/);
  });
});
