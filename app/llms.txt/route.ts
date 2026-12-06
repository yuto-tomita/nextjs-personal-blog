import { site } from "@/lib/site";
import { assurances, homepage, services, workflow } from "@/lib/services";
import { faqs, packages, priceList } from "@/lib/pricing";
import { getWorksByCareer } from "@/lib/works";

/**
 * /llms.txt: AI（LLM）向けに、サイトの要点を Markdown 1 枚にまとめたもの（https://llmstxt.org/）。
 * 画面と同じデータから作るので、サイトを更新すれば自動で揃う。ビルド時に 1 回だけ生成する。
 */
export const dynamic = "force-static";

export function GET() {
  const url = (hash: string) => `${site.url}/${hash}`;
  const lines = [
    `# ${site.nameJa}（${site.name}）`,
    "",
    `> ${site.description}`,
    "",
    "個人で Web 制作・開発、生成 AI を活用した業務自動化、技術相談を受けているエンジニアのサイトです。料金は目安で、ご依頼内容をお伺いしたうえでお見積りします。",
    "",
    "## 経歴",
    "",
    ...site.career.map(
      (item) => `- ${item.period}: ${item.org}（${item.role}）`,
    ),
    "",
    "## 提供サービス",
    "",
    ...services.map(
      (item) => `- [${item.titleJa}](${url("#service")}): ${item.summary}`,
    ),
    "",
    `### [${homepage.title}](${url("#homepage")})`,
    "",
    homepage.lead,
    "",
    ...homepage.examples.map(
      (item) => `- 依頼例（架空）・${item.label}: ${item.body}`,
    ),
    ...homepage.includes.map((item) => `- 対応する内容: ${item}`),
    "- 金額: ページ数や内容をお伺いしたうえでお見積り（料金の目安の「Web サイト制作」を参照）",
    "",
    "## パッケージ",
    "",
    ...packages.map(
      (item) =>
        `- [${item.name}](${url("#packages")}): ${item.price}（期間の目安 ${item.period}）。${item.summary}`,
    ),
    "",
    "## 料金の目安",
    "",
    ...priceList.map(
      (item) => `- ${item.name}: ${item.price}（${item.period}）${item.note}`,
    ),
    "",
    "## 進め方",
    "",
    ...workflow.map((item) => `${item.step}. ${item.title}: ${item.body}`),
    "",
    "## 個人に依頼して大丈夫？",
    "",
    ...assurances.map((item) => `- ${item.title}: ${item.body}`),
    "",
    "## 実績",
    "",
    ...getWorksByCareer().flatMap(({ career, works }) => [
      `### ${career.org}（${career.period}）`,
      "",
      ...works.map(
        (work) =>
          `- [${work.title}](${site.url}/works/${work.slug})（${work.period}）: ${work.summary}`,
      ),
      "",
    ]),
    "## よくある質問",
    "",
    ...faqs.flatMap((faq) => [`- Q. ${faq.q}`, `  A. ${faq.a}`]),
    "",
    "## お問い合わせ",
    "",
    `- [ご相談・お見積り](${url("#contact")}): サイトのお問い合わせフォームから受け付けています。`,
    ...site.sns.map((item) => `- [${item.label}](${item.href})`),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
