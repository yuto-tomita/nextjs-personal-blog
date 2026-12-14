// @vitest-environment happy-dom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ServiceSections } from "@/app/_components/service-sections";
import { PRICE_PATTERN } from "./price-pattern";

/** 提供サービス〜技術スタックを描画した DOM（トップの #contact・#works は app/page.tsx 側なので、ここでは対象外） */
function render() {
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(<ServiceSections />);
  return container;
}

describe("提供サービスとメニューの DOM", () => {
  it("id が重複しない", () => {
    const ids = [...render().querySelectorAll("[id]")].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("旧リンク #service #pricing #packages #homepage #intake の着地先がある", () => {
    const dom = render();
    for (const id of ["service", "pricing", "packages", "homepage", "intake"]) {
      expect(dom.querySelector(`#${id}`), id).not.toBeNull();
    }
    expect(dom.querySelector("#homepage h3")?.textContent).toBe(
      "Web サイト制作",
    );
    expect(dom.querySelector("#intake h3")?.textContent).toBe(
      "予約・見積もりの受付の仕組み作り",
    );
  });

  it("ページ内リンク（トップの別セクション #contact・#works 以外）はすべて着地先がある", () => {
    const dom = render();
    const links = [...dom.querySelectorAll('a[href^="#"]')]
      .map((a) => a.getAttribute("href")!)
      // #contact・#works はトップ（app/page.tsx）側のセクション
      .filter((href) => href !== "#contact" && href !== "#works");
    expect(links.length).toBeGreaterThan(0);
    for (const href of links)
      expect(dom.querySelector(href), href).not.toBeNull();
  });

  it("提供サービスは 4 枚とも同じ構造で、特集の大型カードは無い", () => {
    const dom = render();
    const cards = [...dom.querySelectorAll("#service ol > li")];
    expect(cards).toHaveLength(4);
    for (const card of cards) {
      const headings = [...card.querySelectorAll("p.font-bold.text-sm")].map(
        (p) => p.textContent,
      );
      expect(headings).toEqual(["対応例", "該当するメニュー"]);
      expect(card.querySelector('a[href="#contact"]')?.textContent).toContain(
        "個別に相談する",
      );
    }
    expect(dom.querySelectorAll("#service section")).toHaveLength(0);
  });

  it("提供サービスは AI 活用・業務自動化が先頭で、各カードから詳細ページへ移れる", () => {
    const dom = render();
    const cards = [...dom.querySelectorAll("#service ol > li")];
    expect(cards[0].querySelector("h3")?.textContent).toBe(
      "AI 活用・業務自動化",
    );
    expect(
      cards.map((card) =>
        card.querySelector('a[href^="/services/"]')?.getAttribute("href"),
      ),
    ).toEqual([
      "/services/ai-automation",
      "/services/web-development",
      "/services/legacy-replacement",
      "/services/tech-consulting",
    ]);
  });

  it("メニューは AI 業務自動化が先頭", () => {
    expect(render().querySelector("#packages > li h3")?.textContent).toBe(
      "AI 業務自動化の試験導入（PoC）",
    );
  });

  it("画面に金額を出さない（メニューのカードにも、提供サービスのリンクにも）", () => {
    const text = render().textContent ?? "";
    expect(text).not.toMatch(PRICE_PATTERN);
    expect(text).toContain("期間の目安");
  });
});
