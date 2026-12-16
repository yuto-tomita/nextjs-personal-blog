import { site } from "@/lib/site";
import { assurances, servicePath, services, workflow } from "@/lib/services";
import { faqs, offerById, offers, type Offer } from "@/lib/pricing";
import { getWorksByCareer } from "@/lib/works";
import { aiUseCases } from "@/lib/ai-use-cases";

/**
 * /llms.txt: AI（LLM）向けに、サイトの要点を Markdown 1 枚にまとめたもの（https://llmstxt.org/）。
 * 画面と同じデータから作るので、サイトを更新すれば自動で揃う。ビルド時に 1 回だけ生成する。
 */
export const dynamic = "force-static";

/** 目安の行。期間・目安・見積もりの決め方は、あるものだけを並べる（金額は載せない） */
function detailLine(item: Offer) {
  return [item.period && `期間の目安 ${item.period}`, item.note, item.estimate]
    .filter(Boolean)
    .join("・");
}

export function GET() {
  const url = (hash: string) => `${site.url}/${hash}`;
  const lines = [
    `# ${site.nameJa}（${site.name}）`,
    "",
    `> ${site.description}`,
    "",
    `屋号: ${site.tradeName}`,
    "",
    "個人で生成 AI を活用した業務自動化、Web 制作・開発、レガシー環境のリプレイス、技術相談を受けているエンジニアのサイトです。金額は、ご依頼内容をお伺いしたうえでお見積りします。",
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
      `- [${item.titleJa}](${site.url}${servicePath(item)}): ${item.summary}`,
      `  - 該当するメニュー: ${item.menus.map((id) => offerById(id).name).join("、")}（あてはまらない場合も個別にご相談いただけます）`,
    ]),
    "",
    "## メニュー",
    "",
    "初回のご相談とお見積りは無料です。制作・調査の作業は有料です。金額は内容をお伺いしたうえでお見積りします。",
    "",
    ...offers.flatMap((item) => [
      `- [${item.name}](${url(`#${item.anchor}`)}): ${item.summary}`,
      ...(detailLine(item) ? [`  - 目安: ${detailLine(item)}`] : []),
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
    "## 他社の AI 活用事例（参考）",
    "",
    `[中小企業の AI 活用事例](${site.url}/ai-use-cases): 公開されている他社の事例を出典つきで紹介するページです。Devanect が支援した事例ではありません。`,
    "",
    ...aiUseCases.map(
      (item) =>
        `- ${item.company}（${item.task}）: ${item.outcome} 出典: [${item.source.publisher}](${item.source.url})`,
    ),
    "",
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
