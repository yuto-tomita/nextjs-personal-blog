import { site } from "@/lib/site";
import { assurances, services, workflow } from "@/lib/services";
import {
  displayPrice,
  faqs,
  offerById,
  offers,
  tierLabels,
  type Offer,
} from "@/lib/pricing";
import { caseStudies } from "@/lib/case-studies";
import { getWorksByCareer } from "@/lib/works";

/**
 * /llms.txt: AI（LLM）向けに、サイトの要点を Markdown 1 枚にまとめたもの（https://llmstxt.org/）。
 * 画面と同じデータから作るので、サイトを更新すれば自動で揃う。ビルド時に 1 回だけ生成する。
 */
export const dynamic = "force-static";

/** 料金の行。期間・目安・見積もりの決め方は、あるものだけを並べる（無いものは書かない） */
function priceLine(item: Offer) {
  const details = [
    item.period && `期間の目安 ${item.period}`,
    item.note,
    item.estimate,
  ].filter(Boolean);
  const price = displayPrice(item);
  return details.length > 0 ? `${price}（${details.join("・")}）` : price;
}

export function GET() {
  const url = (hash: string) => `${site.url}/${hash}`;
  const lines = [
    `# ${site.nameJa}（${site.name}）`,
    "",
    `> ${site.description}`,
    "",
    "社内に技術者がいない会社のために、AI の導入と既存システムの改善を、試作で終わらせず毎日使えるところまで個人で担当しているエンジニアのサイトです。料金は目安で、ご依頼内容をお伺いしたうえでお見積りします。",
    "",
    "## 経歴",
    "",
    ...site.career.map(
      (item) => `- ${item.period}: ${item.org}（${item.role}）`,
    ),
    "",
    "## 提供サービス",
    "",
    ...services.flatMap((item) => [
      `- [${item.titleJa}](${url("#service")})（${tierLabels[item.tier]}）: ${item.summary}`,
      `  - 該当するメニュー: ${item.menus.map((id) => offerById(id).name).join("、")}（あてはまらない場合も個別にご相談いただけます）`,
    ]),
    "",
    "## メニューと料金の目安",
    "",
    "初回のご相談とお見積りは無料です。制作・調査の作業は有料です。実際の金額は内容をお伺いしたうえでお見積りします。",
    "",
    ...offers.flatMap((item) => [
      `- [${item.name}](${url(`#${item.anchor}`)}): ${priceLine(item)}。${item.summary}`,
      `  - 区分: ${tierLabels[item.tier]}`,
      ...(item.subtitle ? [`  - 内容: ${item.subtitle}`] : []),
      `  - こんな方に: ${item.forWhom}`,
      `  - ${item.includesLabel ?? "含まれるもの"}: ${item.includes.join("、")}`,
      ...(item.examples ?? []).map(
        (example) => `  - 依頼例（架空）・${example.label}: ${example.body}`,
      ),
      ...(item.separately ? [`  - 別途ご相談: ${item.separately}`] : []),
    ]),
    "",
    "## 進め方",
    "",
    ...workflow.map((item) => `${item.step}. ${item.title}: ${item.body}`),
    "",
    "## 個人に依頼して大丈夫？",
    "",
    ...assurances.map((item) => `- ${item.title}: ${item.body}`),
    "",
    "## 主な実績",
    "",
    ...caseStudies.flatMap((item) => [
      `- ${item.title}（${item.context}）`,
      `  - 課題: ${item.challenge}`,
      `  - やったこと: ${item.approach}`,
      ...(item.result ? [`  - 結果: ${item.result}`] : []),
    ]),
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
