// @vitest-environment happy-dom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ServiceSections } from "@/app/_components/service-sections";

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

  it("旧リンク #service #pricing #packages #homepage #offer-system の着地先がある", () => {
    const dom = render();
    for (const id of [
      "service",
      "pricing",
      "packages",
      "homepage",
      "offer-system",
    ]) {
      expect(dom.querySelector(`#${id}`), id).not.toBeNull();
    }
    expect(dom.querySelector("#homepage h3")?.textContent).toBe(
      "Web サイト制作",
    );
    expect(dom.querySelector("#offer-system h3")?.textContent).toBe(
      "既存システムの改修・モダン化",
    );
  });

  it("メニューのカードは、段（主なサービス・導入後の運用・小さく始める）の順に並ぶ", () => {
    const tiers = [...render().querySelectorAll("#packages > li")].map(
      (card) => card.querySelector("p")?.textContent,
    );
    expect(tiers).toEqual([
      "主なサービス",
      "主なサービス",
      "主なサービス",
      "主なサービス",
      "導入後の運用",
      "小さく始める",
      "小さく始める",
      "小さく始める",
    ]);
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
});
