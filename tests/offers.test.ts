import { describe, expect, it } from "vitest";
import { displayPrice, offerById, offers } from "@/lib/pricing";
import {
  inquiryTypes,
  isAcceptedInquiryType,
  isInquiryType,
} from "@/lib/inquiry";
import { services } from "@/lib/services";

/**
 * メニューの正本（2026-12 リニューアル案の価格表）。主役 → 積み上げ → 入口の順。
 * 名前・段・価格・期間・目安を変えるときは、この表も一緒に直す。
 */
const MENUS = [
  ["ai", "core", "AI 業務自動化の試作（PoC）", "¥30万〜", "2〜4週間"],
  ["diagnosis", "core", "既存システムの現状診断レポート", "¥10万", undefined],
  [
    "modernization",
    "core",
    "既存システムの改修・モダン化",
    "個別見積もり",
    undefined,
  ],
  ["maintenance", "recurring", "月額の保守・改善", "月 ¥3万〜", undefined],
  ["lp", "entry", "LP 制作・更新", "¥15万〜", "2〜3週間"],
  ["website", "entry", "Web サイト制作", "¥6万〜", "1〜2か月"],
  ["consult", "entry", "技術相談（オンライン 60 分）", "¥15,000", undefined],
] as const;

describe("メニューと料金の目安（個別に頼めるメニューの正本）", () => {
  it("8 メニューが主役 → 積み上げ → 入口の順に、決めた名前・価格・期間で並ぶ", () => {
    expect(
      offers.map((item) => [
        item.id,
        item.tier,
        item.name,
        item.price,
        item.period,
      ]),
    ).toEqual(MENUS.map((row) => [...row]));
  });

  it("改修・モダン化は「個別見積もり」で、金額・期間の数字を持たない", () => {
    const item = offerById("modernization");
    expect(item.price).toBe("個別見積もり");
    expect(item.period).toBeUndefined();
    expect(`${item.price}${item.estimate}`).not.toMatch(/[0-9０-９¥円万]/);
    expect(item.estimate).toMatch(/お見積り/);
  });

  it("id・リンク先の id・相談の種類は重複しない", () => {
    for (const key of ["id", "anchor", "inquiryType"] as const) {
      const values = offers.map((item) => item[key]);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it("旧リンク #homepage は Web サイト制作、#offer-system は改修・モダン化に着く", () => {
    expect(offers.find((item) => item.anchor === "homepage")?.name).toBe(
      "Web サイト制作",
    );
    expect(offers.find((item) => item.anchor === "offer-system")?.name).toBe(
      "既存システムの改修・モダン化",
    );
  });

  it("各メニューのボタンが選ぶ種類は、フォームの一覧にある", () => {
    for (const item of offers) expect(inquiryTypes).toContain(item.inquiryType);
  });

  it("フォームの種類は、メニューの順に 7 つと「その他」", () => {
    expect(inquiryTypes).toEqual([
      ...offers.map((item) => item.inquiryType),
      "その他・まだ決まっていない",
    ]);
  });

  it("掲載をやめた種類は一覧に出さず、開いたままのフォームからの送信だけ受け付ける", () => {
    for (const retired of [
      "受付の仕組み作り",
      "スポット修正・調査",
      "既存 Web システムの機能追加・改修",
    ]) {
      expect(isInquiryType(retired)).toBe(false);
      expect(isAcceptedInquiryType(retired)).toBe(true);
    }
  });

  it("技術顧問はメニュー・提供サービスのリンク・フォームの一覧に出さず、送信だけは受け付ける", () => {
    const listed = JSON.stringify({ offers, services, inquiryTypes });
    expect(listed).not.toMatch(/技術顧問|advisory/);
    expect(isInquiryType("技術顧問")).toBe(false);
    expect(isAcceptedInquiryType("技術顧問")).toBe(true);
    expect(isAcceptedInquiryType("改ざんされた値")).toBe(false);
  });

  it("「こんな方に」は全メニューで 1 文ずつ", () => {
    for (const item of offers) expect(item.forWhom).toMatch(/^[^。\n]+。$/);
  });

  it("おすすめ等のバッジ用の文言を持たない", () => {
    expect(JSON.stringify(offers)).not.toMatch(/おすすめ|人気|No\.1/);
  });

  it("Web サイト制作の料金に、予約・見積もりの受付や外部連携は含めない（別途と明記）", () => {
    const website = offerById("website");
    expect(website.subtitle).toBe("会社・店舗のホームページの新規制作・改修");
    expect(website.separately).toMatch(/予約・見積もりの受付/);
    expect(website.separately).toMatch(/外部サービスとの連携/);
    expect(JSON.stringify(website.includes)).not.toMatch(/予約|見積|連携/);
    // 依頼例は架空の例として持つ
    expect(website.examples?.map((example) => example.label)).toEqual([
      "新規",
      "改修",
    ]);
  });
});

describe("Web サイト制作のモニター価格", () => {
  it("¥6万〜 を「モニター価格（先着 3 社）」と表示し、個別見積もりの補足がある", () => {
    const website = offerById("website");
    expect(website.price).toBe("¥6万〜");
    expect(displayPrice(website)).toBe("モニター価格（先着 3 社） ¥6万〜");
    expect(website.note).toBe("2〜3ページ程度");
    expect(website.estimate).toBe(
      "ページ数や機能によって、個別にお見積りします。",
    );
  });

  it("通常価格・値引き率・期限は載せない（二重価格の表示をしない）", () => {
    const text = JSON.stringify(offerById("website"));
    expect(text).not.toMatch(
      /25万|250,?000|割引|%OFF|％|通常価格|期限|までに|\d+月\d+日/,
    );
  });

  it("モニター価格は Web サイト制作だけ", () => {
    expect(
      offers.filter((item) => item.priceLabel).map((item) => item.id),
    ).toEqual(["website"]);
  });
});

describe("提供サービス（4 分野）", () => {
  it("主役 2 分野 → 運用・保守 → はじめてのご依頼の順で、同じ項目を持ち、メニューの id が実在する", () => {
    expect(services.map((item) => [item.titleJa, item.tier])).toEqual([
      ["AI の導入", "core"],
      ["既存システムの改善", "core"],
      ["運用・保守", "recurring"],
      ["はじめてのご依頼に", "entry"],
    ]);
    for (const service of services) {
      expect(service.summary.length).toBeGreaterThan(0);
      expect(service.points.length).toBeGreaterThan(0);
      expect(service.menus.length).toBeGreaterThan(0);
      for (const id of service.menus) {
        expect(() => offerById(id)).not.toThrow();
        // 分野とメニューの段はそろえる
        expect(offerById(id).tier).toBe(service.tier);
      }
    }
  });

  it("どのメニューも、いずれかの分野から案内される", () => {
    const linked = new Set(services.flatMap((item) => item.menus));
    for (const item of offers) expect(linked).toContain(item.id);
  });
});

describe("/llms.txt と構造化データも同じデータから作る", () => {
  it("/llms.txt に全メニューの名前・価格・リンクと、主な実績が入る", async () => {
    const { GET } = await import("@/app/llms.txt/route");
    const text = await GET().text();
    for (const item of offers) {
      expect(text).toContain(`[${item.name}](`);
      expect(text).toContain(`#${item.anchor})`);
      expect(text).toContain(`): ${displayPrice(item)}`);
    }
    expect(text).not.toMatch(/undefined/);
    expect(text).toContain(
      "[Web サイト制作](https://devanect.com/#homepage): モニター価格（先着 3 社） ¥6万〜（期間の目安 1〜2か月・2〜3ページ程度・ページ数や機能によって、個別にお見積りします。）",
    );
    expect(text).toContain("## 主な実績");
  });

  it("構造化データの OfferCatalog は全メニューで、個別見積もりだけ価格を持たない", async () => {
    const { homeGraph } = await import("@/lib/structured-data");
    const catalog = homeGraph()["@graph"].find(
      (node) => node["@type"] === "OfferCatalog",
    ) as {
      url: string;
      itemListElement: {
        name: string;
        url: string;
        priceSpecification?: {
          minPrice: number;
          name?: string;
          unitText?: string;
        };
      }[];
    };
    expect(catalog.url).toMatch(/#pricing$/);
    expect(
      catalog.itemListElement.map((o) => [
        o.name,
        o.priceSpecification?.minPrice,
      ]),
    ).toEqual([
      ["AI 業務自動化の試作（PoC）", 300000],
      ["既存システムの現状診断レポート", 100000],
      ["既存システムの改修・モダン化", undefined],
      ["月額の保守・改善", 30000],
      ["LP 制作・更新", 150000],
      ["Web サイト制作", 60000],
      ["技術相談（オンライン 60 分）", 15000],
    ]);
    const byName = (name: string) =>
      catalog.itemListElement.find((o) => o.name === name)!;
    expect(byName("月額の保守・改善").priceSpecification?.unitText).toBe(
      "MONTH",
    );
    expect(byName("Web サイト制作").url).toMatch(/#homepage$/);
    expect(byName("Web サイト制作").priceSpecification?.name).toBe(
      "モニター価格（先着 3 社）",
    );
  });
});

describe("実装したことのないメニューは載せない", () => {
  it("社内文書の AI 検索はメニュー・フォームの一覧・サービス紹介に出さない", () => {
    expect(offers.map((item) => item.id)).not.toContain("ai-search");
    expect(JSON.stringify({ offers, inquiryTypes, services })).not.toMatch(/AI 検索/);
  });
});
