import { describe, expect, it } from "vitest";
import nextConfig from "@/next.config";
import { siteGraph } from "@/lib/structured-data";

describe("顔写真を検索に出さない", () => {
  it("人物の構造化データに画像（image）を載せない", () => {
    const person = siteGraph()["@graph"].find(
      (node) => node["@type"] === "Person",
    )!;
    expect(person).not.toHaveProperty("image");
    expect(JSON.stringify(siteGraph())).not.toMatch(/profile\.jpg|MyProfile/);
  });

  it("noindex のヘッダーは顔写真の URL だけに付ける（サイト全体・画像全体には付けない）", async () => {
    const rules = await nextConfig.headers!();
    for (const rule of rules) {
      expect(rule.headers).toEqual([{ key: "X-Robots-Tag", value: "noindex" }]);
    }
    expect(rules.map((rule) => [rule.source, rule.has?.[0]?.value])).toEqual([
      ["/profile.jpg", undefined],
      ["/MyProfileImage.jpg", undefined],
      ["/_next/image", "/profile.jpg"],
      ["/_next/image", "/MyProfileImage.jpg"],
    ]);
  });
});
