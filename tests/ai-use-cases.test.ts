import { describe, expect, it } from "vitest";
import { aiUseCases } from "@/lib/ai-use-cases";
import { homeGraph, siteGraph } from "@/lib/structured-data";
import { PRICE_PATTERN } from "./price-pattern";

describe("他社の AI 活用事例（/ai-use-cases）", () => {
  it("事例が載っていて、ID と出典 URL が重複しない", () => {
    expect(aiUseCases.length).toBeGreaterThanOrEqual(20);
    const ids = aiUseCases.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    const urls = aiUseCases.map((item) => item.source.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  it("どの事例も会社名・内容・出典が埋まっていて、出典は https", () => {
    for (const item of aiUseCases) {
      for (const text of [
        item.task,
        item.company,
        item.profile,
        item.before,
        item.withAi,
        item.outcome,
        item.source.publisher,
        item.source.title,
      ]) {
        expect(text.trim().length, item.id).toBeGreaterThan(0);
      }
      expect(item.source.url, item.id).toMatch(/^https:\/\//);
    }
  });

  it("成果は出典の発表だと分かる書き方にする（Devanect の実績に見せない）", () => {
    for (const item of aiUseCases) {
      expect(item.outcome, item.id).toMatch(/[とが]紹介されています。$/);
      for (const text of [
        item.company,
        item.profile,
        item.before,
        item.withAi,
        item.outcome,
      ]) {
        expect(text, item.id).not.toMatch(/Devanect|弊社|当方/);
      }
    }
  });

  it("金額を載せない（サイトの価格非掲載と紛れないように）", () => {
    for (const item of aiUseCases) {
      const ownText = [
        item.task,
        item.company,
        item.profile,
        item.before,
        item.withAi,
        item.outcome,
      ].join("\n");
      expect(ownText, item.id).not.toMatch(PRICE_PATTERN);
      // 出典のタイトルは原文どおりに載せる（「年間約1万件」などの件数は残す）。金額だけは入れない
      expect(item.source.title, item.id).not.toMatch(/[¥￥]|円/);
      expect(item.source.publisher, item.id).not.toMatch(PRICE_PATTERN);
    }
  });

  it("他社の事例を構造化データ（Service・Review など）に入れない", () => {
    const graphs = JSON.stringify([siteGraph(), homeGraph()]);
    for (const item of aiUseCases) {
      expect(graphs).not.toContain(item.company);
    }
  });

  it("サイトマップに載っている", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    expect(sitemap().map((entry) => entry.url)).toContain(
      "https://devanect.com/ai-use-cases",
    );
  });
});
