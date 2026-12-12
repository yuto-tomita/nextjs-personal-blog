import { describe, expect, it } from "vitest";
import { displayPrice, offerById, offers } from "@/lib/pricing";
import {
  inquiryTypes,
  isAcceptedInquiryType,
  isInquiryType,
} from "@/lib/inquiry";
import { services } from "@/lib/services";

/** 料金のある 5 メニュー（2026-12 に技術顧問を掲載終了）。並びは表示順（2026-12-12 に AI 業務自動化を先頭へ）。名前・価格・期間・目安は 1 文字も変えない（Web サイト制作の目安だけ 2026-12 に「2〜3ページ程度」へ変更） */
const PRICED = [
  [
    "ai",
    "AI 業務自動化の試験導入（PoC）",
    "¥20万〜",
    "2〜4週間",
    "生成 AI・AI エージェント・スプレッドシート連携",
  ],
  ["website", "Web サイト制作", "¥6万〜", "1〜2か月", "2〜3ページ程度"],
  [
    "lp",
    "LP 制作・更新",
    "¥15万〜",
    "2〜3週間",
    "1ページ・原稿や素材をご支給いただく場合",
  ],
  [
    "system",
    "既存 Web システムの機能追加・改修",
    "¥4万〜",
    "内容に応じて",
    "現状の調査から実装・確認まで",
  ],
  [
    "spot",
    "スポット修正・調査",
    "¥1万〜",
    "内容に応じて",
    "文言・表示の修正、不具合調査、原因の切り分け",
  ],
] as const;

describe("メニューと料金の目安（個別に頼めるメニューの正本）", () => {
  it("料金のある 5 メニューは、名前・価格・期間・目安が変更前と同じ（並び順は問わない）", () => {
    for (const [id, name, price, period, note] of PRICED) {
      const item = offerById(id);
      expect([item.name, item.price, item.period, item.note]).toEqual([
        name,
        price,
        period,
        note,
      ]);
    }
  });

  it("表示順は AI 業務自動化が先頭（受付の仕組み作りは Web サイト制作の次）", () => {
    expect(offers.map((item) => item.id)).toEqual([
      "ai",
      "website",
      "intake",
      "lp",
      "system",
      "spot",
    ]);
    const priced = offers
      .filter((item) => item.id !== "intake")
      .map((item) => [item.id, item.name, item.price, item.period, item.note]);
    expect(priced).toEqual(PRICED.map((row) => [...row]));
  });

  it("受付の仕組み作りは「個別見積もり」で、金額・期間・目安の数字を持たない", () => {
    const intake = offerById("intake");
    expect(intake.price).toBe("個別見積もり");
    expect(intake.period).toBeUndefined();
    expect(intake.note).toBeUndefined();
    expect(`${intake.price}${intake.estimate}`).not.toMatch(/[0-9０-９¥円万]/);
    expect(intake.estimate).toMatch(/お見積り/);
  });

  it("メニューは 6 件で、id・リンク先の id・相談の種類は重複しない", () => {
    expect(offers).toHaveLength(6);
    for (const key of ["id", "anchor", "inquiryType"] as const) {
      const values = offers.map((item) => item[key]);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it("旧リンク #homepage は Web サイト制作、#intake は受付の仕組み作りに着く", () => {
    expect(offers.find((item) => item.anchor === "homepage")?.name).toBe(
      "Web サイト制作",
    );
    expect(offers.find((item) => item.anchor === "intake")?.name).toBe(
      "予約・見積もりの受付の仕組み作り",
    );
  });

  it("各メニューのボタンが選ぶ種類は、フォームの一覧にある", () => {
    for (const item of offers) expect(inquiryTypes).toContain(item.inquiryType);
  });

  it("フォームの種類は 7 つ（技術顧問は掲載をやめた）", () => {
    expect(inquiryTypes).toEqual([
      "受付の仕組み作り",
      "ホームページ制作・改修",
      "LP 制作・更新",
      "AI 業務自動化",
      "スポット修正・調査",
      "既存 Web システムの機能追加・改修",
      "その他・まだ決まっていない",
    ]);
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
  it("価格は ¥6万〜 のまま「モニター価格」と表示し、個別見積もりの補足がある", () => {
    const website = offerById("website");
    expect(website.price).toBe("¥6万〜");
    expect(website.priceLabel).toBe("モニター価格");
    expect(displayPrice(website)).toBe("モニター価格 ¥6万〜");
    expect(website.note).toBe("2〜3ページ程度");
    expect(website.estimate).toBe(
      "ページ数や機能によって、個別にお見積りします。",
    );
  });

  it("元の価格・値引き・期限・募集枠・モニターの条件は載せない", () => {
    const text = JSON.stringify(offerById("website"));
    expect(text).not.toMatch(
      /15万|150,?000|割引|%OFF|％|通常価格|期限|までに|\d+月\d+日|先着|名様|枠|限定|条件|義務|アンケート|レビュー/,
    );
  });

  it("モニター価格は Web サイト制作だけ（他のメニューの価格・範囲は変えない）", () => {
    expect(
      offers.filter((item) => item.priceLabel).map((item) => item.id),
    ).toEqual(["website"]);
  });
});

describe("提供サービス（4 分野）", () => {
  it("4 分野すべてが同じ項目（説明・対応例・該当メニュー）を持ち、メニューの id が実在する", () => {
    expect(services.map((item) => item.titleJa)).toEqual([
      "AI 活用・業務自動化",
      "Web 制作・開発",
      "レガシー環境のリプレイス",
      "技術相談・品質の整備",
    ]);
    for (const service of services) {
      expect(service.summary.length).toBeGreaterThan(0);
      expect(service.points.length).toBeGreaterThan(0);
      expect(service.menus.length).toBeGreaterThan(0);
      for (const id of service.menus) expect(() => offerById(id)).not.toThrow();
    }
  });

  it("どのメニューも、いずれかの分野から案内される", () => {
    const linked = new Set(services.flatMap((item) => item.menus));
    for (const item of offers) expect(linked).toContain(item.id);
  });

  it("レガシー環境のリプレイスは、架空のメニューを作らず既存の機能追加・改修へ案内する", () => {
    const legacy = services.find(
      (item) => item.titleJa === "レガシー環境のリプレイス",
    )!;
    expect(legacy.menus).toEqual(["system"]);
  });
});

describe("/llms.txt と構造化データも同じデータから作る", () => {
  it("/llms.txt に 6 メニューの名前・価格・リンクが入り、受付は数字なし", async () => {
    const { GET } = await import("@/app/llms.txt/route");
    const text = await GET().text();
    for (const item of offers) {
      expect(text).toContain(`[${item.name}](`);
      expect(text).toContain(`#${item.anchor})`);
      expect(text).toContain(`): ${displayPrice(item)}`);
    }
    expect(text).not.toMatch(/undefined/);
    const intakeLine = text
      .split("\n")
      .find((line) => line.includes("[予約・見積もりの受付の仕組み作り]"))!;
    expect(intakeLine).toContain("個別見積もり（料金は、");
    expect(text).toContain(
      "[Web サイト制作](https://devanect.com/#homepage): モニター価格 ¥6万〜（期間の目安 1〜2か月・2〜3ページ程度・ページ数や機能によって、個別にお見積りします。）",
    );
    expect(text).not.toContain("## パッケージ");
  });

  it("構造化データの OfferCatalog は 6 件で、受付だけ価格を持たない", async () => {
    const { homeGraph } = await import("@/lib/structured-data");
    const catalog = homeGraph()["@graph"].find(
      (node) => node["@type"] === "OfferCatalog",
    ) as {
      url: string;
      itemListElement: {
        name: string;
        url: string;
        priceSpecification?: { minPrice: number };
      }[];
    };
    expect(catalog.url).toMatch(/#pricing$/);
    expect(
      catalog.itemListElement.map((o) => [
        o.name,
        o.priceSpecification?.minPrice,
      ]),
    ).toEqual([
      ["AI 業務自動化の試験導入（PoC）", 200000],
      ["Web サイト制作", 60000],
      ["予約・見積もりの受付の仕組み作り", undefined],
      ["LP 制作・更新", 150000],
      ["既存 Web システムの機能追加・改修", 40000],
      ["スポット修正・調査", 10000],
    ]);
    const website = catalog.itemListElement.find(
      (o) => o.name === "Web サイト制作",
    )!;
    expect(website.url).toMatch(/#homepage$/);
    // モニター価格であることも構造化データに書く（数値は 60000 のまま）
    expect(
      (website.priceSpecification as { name?: string } | undefined)?.name,
    ).toBe("モニター価格");
  });
});
