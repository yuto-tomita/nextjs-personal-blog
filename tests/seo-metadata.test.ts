import { describe, expect, it } from "vitest";
import { site } from "@/lib/site";
import { services } from "@/lib/services";
import { getAllGuides, getAllGuidesIncludingScheduled } from "@/lib/guides";
import { pageMetadata } from "@/lib/metadata";
import { siteGraph } from "@/lib/structured-data";
import { PRICE_PATTERN } from "./price-pattern";

describe("検索結果に出す title と説明文", () => {
  it("トップの title に提供内容の言葉が入っている", () => {
    expect(site.title).toMatch(/業務自動化/);
    expect(site.title).toMatch(/Web 制作/);
    expect(site.title).toMatch(/依頼/);
  });

  it("サービスの title は分野ごとに違い、サイト名を自分では付けない（テンプレートが付ける）", () => {
    const titles = services.map((service) => service.metaTitle);
    expect(new Set(titles).size).toBe(services.length);
    for (const title of titles) {
      expect(title).not.toContain(site.name);
      expect(title).not.toContain(site.nameJa);
    }
  });

  it("サービスの説明文は 160 字以内で、分野ごとに違う", () => {
    const descriptions = services.map((service) => service.metaDescription);
    expect(new Set(descriptions).size).toBe(services.length);
    for (const description of descriptions) {
      expect(description.length).toBeLessThanOrEqual(160);
    }
  });

  it("title と説明文に金額を書かない（2026-12-14 に価格の掲載をやめた）", () => {
    for (const text of [
      site.description,
      ...services.flatMap((s) => [s.metaTitle, s.metaDescription]),
    ]) {
      expect(text).not.toMatch(PRICE_PATTERN);
    }
  });
});

describe("サイト名をそろえる", () => {
  it("WebSite の name は og:site_name と同じ", () => {
    const website = siteGraph()["@graph"].find(
      (node) => node["@type"] === "WebSite",
    )!;
    const og = pageMetadata({ description: "x", path: "/" }).openGraph as {
      siteName: string;
    };
    expect(website.name).toBe(og.siteName);
  });
});

describe("ガイドから関連サービスへのリンク", () => {
  it("どのガイドも関連する提供サービスを指定している", () => {
    const slugs = services.map((service) => service.slug);
    for (const guide of getAllGuidesIncludingScheduled()) {
      expect(slugs).toContain(guide.service);
    }
  });
});

describe("実績と提供サービスのつながり", () => {
  it("どの提供サービスの関連実績も、実在する実績を指している", async () => {
    const { getAllWorks } = await import("@/lib/works");
    const slugs = getAllWorks().map((work) => work.slug);
    for (const service of services) {
      for (const slug of service.works) expect(slugs).toContain(slug);
    }
  });
});

describe("転送", () => {
  it("/services（一覧ページは無い）はトップの提供サービスへ恒久転送する", async () => {
    const { default: nextConfig } = await import("@/next.config");
    const rules = await nextConfig.redirects!();
    expect(rules).toContainEqual({
      source: "/services",
      destination: "/#service",
      permanent: true,
    });
  });

  it("/blog は内容の違うトップへ転送しない（404 を返す）", async () => {
    const { default: nextConfig } = await import("@/next.config");
    const rules = await nextConfig.redirects!();
    expect(rules.some((rule) => rule.source.startsWith("/blog"))).toBe(false);
  });
});

describe("屋号", () => {
  it("構造化データに屋号の Organization と WebSite の別名がある", () => {
    const graph = siteGraph()["@graph"] as Array<Record<string, unknown>>;
    const org = graph.find((node) => node["@type"] === "Organization");
    expect(org?.name).toBe(site.tradeName);
    const website = graph.find((node) => node["@type"] === "WebSite");
    expect(website?.alternateName).toContain(site.tradeName);
  });
});

describe("運営者情報・プライバシー・実績の説明文", () => {
  it("sitemap に /about と /privacy が入る", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toContain(`${site.url}/about`);
    expect(urls).toContain(`${site.url}/privacy`);
  });

  it("実績の説明文は 120 文字以内で重複しない", async () => {
    const { getAllWorks } = await import("@/lib/works");
    const summaries = getAllWorks().map((work) => work.summary);
    for (const summary of summaries)
      expect(summary.length).toBeLessThanOrEqual(120);
    expect(new Set(summaries).size).toBe(summaries.length);
  });
});

describe("記事の構造化データ", () => {
  it("datePublished はタイムゾーン付き", async () => {
    const { guideGraph } = await import("@/lib/structured-data");
    const guide = getAllGuides()[0];
    const json = JSON.stringify(guideGraph(guide));
    expect(json).toContain(
      `"datePublished":"${guide.published}T00:00:00+09:00"`,
    );
  });
});

describe("ガイドの予約公開", () => {
  it("公開日が未来の記事は出さない", async () => {
    const { getAllGuides, getAllGuidesIncludingScheduled } =
      await import("@/lib/guides");
    const all = getAllGuidesIncludingScheduled();
    const first = [...all].sort((a, b) =>
      a.published.localeCompare(b.published),
    )[0];
    const before = getAllGuides("2000-01-01");
    expect(before).toHaveLength(0);
    expect(getAllGuides(first.published).map((g) => g.slug)).toContain(
      first.slug,
    );
    expect(getAllGuides("9999-12-31")).toHaveLength(all.length);
  });

  it("日本時間の日付で判定する", async () => {
    const { todayJst } = await import("@/lib/guides");
    expect(todayJst(new Date("2026-12-31T15:00:00Z"))).toBe("2027-01-01");
    expect(todayJst(new Date("2026-12-31T14:59:59Z"))).toBe("2026-12-31");
  });
});

describe("ガイド記事に金額を書かない（2026-12-14 に価格の掲載をやめた）", () => {
  it("予約公開前のものも含め、どのガイドの title・説明・本文にも金額が無い", () => {
    for (const guide of getAllGuidesIncludingScheduled()) {
      expect(
        `${guide.title}\n${guide.description}\n${guide.content}`,
      ).not.toMatch(PRICE_PATTERN);
    }
  });
});
