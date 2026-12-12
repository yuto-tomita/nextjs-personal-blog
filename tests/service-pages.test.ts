import { describe, expect, it } from "vitest";
import { serviceBySlug, servicePath, services } from "@/lib/services";
import { offerById } from "@/lib/pricing";
import { getWork } from "@/lib/works";
import { homeGraph, serviceGraph } from "@/lib/structured-data";

describe("提供サービスの詳細ページ（/services/[slug]）", () => {
  it("4 分野それぞれに一意の slug があり、静的に生成される", async () => {
    const slugs = services.map((service) => service.slug);
    expect(slugs).toEqual([
      "ai-automation",
      "web-development",
      "legacy-replacement",
      "tech-consulting",
    ]);
    const { generateStaticParams } = await import("@/app/services/[slug]/page");
    expect(generateStaticParams()).toEqual(slugs.map((slug) => ({ slug })));
    for (const slug of slugs) expect(serviceBySlug(slug)?.slug).toBe(slug);
    expect(serviceBySlug("unknown")).toBeUndefined();
  });

  it("AI 活用・業務自動化が先頭で、通し番号は並び順どおり", () => {
    expect(services[0].slug).toBe("ai-automation");
    expect(services.map((service) => service.no)).toEqual([
      "01",
      "02",
      "03",
      "04",
    ]);
  });

  it("詳細ページの各項目が埋まっていて、関連実績とメニューが実在する", () => {
    for (const service of services) {
      expect(service.lead.length).toBeGreaterThan(0);
      expect(service.problems.length).toBeGreaterThan(0);
      expect(service.details.length).toBeGreaterThan(0);
      expect(service.tools.length).toBeGreaterThan(0);
      expect(service.faqs.length).toBeGreaterThan(0);
      expect(service.works.length).toBeGreaterThan(0);
      for (const slug of service.works)
        expect(getWork(slug), `${service.slug}: ${slug}`).toBeDefined();
      for (const id of service.menus) expect(() => offerById(id)).not.toThrow();
    }
  });

  it("触ったことのない道具（kintone など）や、根拠のない数字・市場規模を載せない", () => {
    const text = JSON.stringify(services);
    expect(text).not.toMatch(/kintone|キントーン|n8n|Zapier|Power Apps|GAS/i);
    expect(text).not.toMatch(/億円|兆円|倍に|%|％/);
  });

  it("構造化データの Service は slug から @id を作り、トップと詳細ページで同じ @id を使う", () => {
    const homeServices = homeGraph()["@graph"].filter(
      (node) => node["@type"] === "Service",
    ) as { "@id": string; url: string }[];
    expect(homeServices.map((node) => node.url)).toEqual(
      services.map((service) => `https://devanect.com${servicePath(service)}`),
    );
    for (const service of services) {
      const graph = serviceGraph(service)["@graph"] as {
        "@type": string;
        "@id"?: string;
      }[];
      const node = graph.find((item) => item["@type"] === "Service")!;
      expect(homeServices.map((item) => item["@id"])).toContain(node["@id"]);
      expect(node["@id"]).toBe(
        `https://devanect.com/services/${service.slug}#service`,
      );
      const ids = graph.map((item) => item["@id"]).filter(Boolean);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("sitemap と /llms.txt に 4 つの詳細ページが入る", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const urls = sitemap().map((entry) => entry.url);
    const { GET } = await import("@/app/llms.txt/route");
    const text = await GET().text();
    for (const service of services) {
      const url = `https://devanect.com${servicePath(service)}`;
      expect(urls).toContain(url);
      expect(text).toContain(`[${service.titleJa}](${url})`);
    }
  });
});
