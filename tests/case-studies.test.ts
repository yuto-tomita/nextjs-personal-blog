import { describe, expect, it } from "vitest";
import { caseStudies } from "@/lib/case-studies";
import { offerById } from "@/lib/pricing";
import { getAllWorks } from "@/lib/works";

describe("主な実績（課題 → やったこと → 結果）", () => {
  it("3 件で、どれも課題・やったことを持つ", () => {
    expect(caseStudies).toHaveLength(3);
    for (const item of caseStudies) {
      expect(item.challenge.length).toBeGreaterThan(0);
      expect(item.approach.length).toBeGreaterThan(0);
    }
  });

  it("詳細ページとつながるメニューが実在する", () => {
    const slugs = getAllWorks().map((work) => work.slug);
    for (const item of caseStudies) {
      if (item.workSlug) expect(slugs).toContain(item.workSlug);
      for (const id of item.menus) expect(() => offerById(id)).not.toThrow();
    }
  });

  it("社内 AI チャットの事例は企業名を出さず、担当範囲を超える書き方をしない", () => {
    const text = JSON.stringify(caseStudies[0]);
    expect(text).not.toMatch(/関電工|EraX/);
    expect(text).not.toMatch(/RAG を?(一から)?構築|本番運用を担当/);
  });
});
