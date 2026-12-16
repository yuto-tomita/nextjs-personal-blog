import Link from "next/link";
import {
  aiUseCases,
  aiUseCasesByTask,
  aiUseCasesCheckedAt,
  type AiUseCase,
} from "@/lib/ai-use-cases";
import { pageMetadata } from "@/lib/metadata";
import { ButtonLink, MoreLinks } from "../_components/more-link";
import { Section } from "../_components/section";
import { Bullets } from "../_components/service-sections";

export const metadata = pageMetadata({
  title: "中小企業の AI 活用事例",
  description:
    "公開されている他社の事例から、受発注・請求書・書類づくり・問い合わせ対応など、中小企業が事務作業に AI を使った例を出典つきで紹介します。",
  path: "/ai-use-cases",
});

/** 出典の日付表記（2026-12-16 → 2026年12月16日） */
function formatCheckedAt(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return `${y}年${m}月${d}日`;
}

/**
 * 「これまで」と「AI を使って」を縦に並べる。人の作業は塗り、AI を使った作業は破線
 */
function BeforeAfter({ before, withAi }: { before: string; withAi: string }) {
  return (
    <div className="mt-5 grid gap-2">
      <div className="rounded-md bg-mist p-4">
        <p className="text-label font-bold text-sub">これまで</p>
        <p className="mt-1.5 text-sm leading-[1.8]">{before}</p>
      </div>
      <span aria-hidden className="text-center text-sub">
        ↓
      </span>
      <div className="rounded-md border border-dashed border-ink p-4">
        <p className="text-label font-bold text-sub">AI を使って</p>
        <p className="mt-1.5 text-sm leading-[1.8]">{withAi}</p>
      </div>
    </div>
  );
}

/**
 * 1 件の事例。人の作業は塗り、AI を使った作業は破線で描き分ける
 * （/works/ai-lp-automation の図と同じ描き方）
 */
function CaseCard({ item }: { item: AiUseCase }) {
  return (
    <li
      id={item.id}
      className="flex scroll-mt-20 flex-col rounded-lg border border-line bg-card p-6 md:p-8"
    >
      <h4 className="text-lg leading-snug font-bold md:text-xl">
        {item.company}
      </h4>
      <p className="mt-1 text-sm text-sub">{item.profile}</p>

      <BeforeAfter before={item.before} withAi={item.withAi} />

      <p className="mt-5 text-sm leading-[1.9]">{item.outcome}</p>
      <p className="mt-auto pt-4 text-xs leading-relaxed text-sub">
        出典：
        <a
          href={item.source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-4 hover:text-ink"
        >
          {item.source.publisher}「{item.source.title}」
        </a>
        （{[item.source.kind, item.source.published].filter(Boolean).join("、")}
        ）
      </p>
    </li>
  );
}

export default function AiUseCasesPage() {
  const groups = aiUseCasesByTask();
  return (
    <article>
      <header className="section-y bg-paper">
        <div className="container-x">
          <p className="text-label font-bold tracking-[0.08em] text-sub uppercase">
            AI Use Cases
          </p>
          <h1 className="mt-3 text-[2rem] leading-tight font-bold tracking-[0.04em] md:text-5xl">
            中小企業の AI 活用事例
          </h1>
          <p className="mt-6 max-w-[46rem] text-base leading-[1.9] md:mt-8 md:text-lg">
            公開されている他社の事例から、事務作業に AI
            を使った例を集めました。注文の転記、請求書の処理、書類づくり、問い合わせへの返信など、毎日の手作業が中心です。御社の業務でも、同じようなことができるかもしれません。ページの後半では、Devanect
            の実績も紹介しています。
          </p>
          <p className="mt-8 max-w-[46rem] rounded-lg border border-line p-5 text-sm leading-[1.8] text-sub md:p-6">
            「他社の公開事例」に載せている事例は、Devanect
            が支援したものではありません。内容と数値は、それぞれの出典の発表にもとづいています（
            {formatCheckedAt(aiUseCasesCheckedAt)}
            時点で確認）。同じ効果が出ることを約束するものではありません。
          </p>
        </div>
      </header>

      <Section
        id="cases"
        tone="gray"
        label="Cases"
        title="他社の公開事例"
        lead={`${aiUseCases.length} 件の事例を、業務の種類ごとにまとめました。人が手で行っていた作業（塗り）と、AI を使うようになった作業（破線）を並べています。`}
      >
        <nav aria-label="業務の種類" className="mb-10">
          <ul className="flex flex-wrap gap-2">
            {groups.map((group, index) => (
              <li key={group.task}>
                <a
                  href={`#task-${index + 1}`}
                  className="inline-block rounded-full border border-line bg-paper px-4 py-1.5 text-sm hover:border-ink"
                >
                  {group.task}（{group.cases.length}）
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid gap-14">
          {groups.map((group, index) => (
            <section
              key={group.task}
              id={`task-${index + 1}`}
              aria-labelledby={`task-${index + 1}-title`}
              className="scroll-mt-20"
            >
              <h3
                id={`task-${index + 1}-title`}
                className="border-b border-line pb-3 text-xl font-bold md:text-2xl"
              >
                {group.task}
              </h3>
              <ul className="mt-6 grid gap-4 md:grid-cols-2 md:gap-6">
                {group.cases.map((item) => (
                  <CaseCard key={item.id} item={item} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Section>

      <Section
        id="own-work"
        label="Works"
        title="Devanect の実績"
        lead="ここからは、上の他社事例とは別に、Devanect（冨田）が企業の業務として手がけた AI 活用の実績です。"
      >
        <div className="max-w-[46rem] rounded-lg border border-ink bg-card p-6 md:p-8">
          <h3 className="text-lg leading-snug font-bold md:text-xl">
            広告ページの制作を、生成 AI で自動化
          </h3>
          <p className="mt-1 text-sm text-sub">
            都内のヘルスケアテックカンパニー（2026年・約3か月。業務分析から開発・運用まで担当）
          </p>
          <BeforeAfter
            before="事業部門から広告ページの制作を頼まれるたびに、エンジニアの割り当て、実装、レビュー、確認の工程がありました。小さな修正でも、エンジニアの手が空くのを待つ必要がありました。"
            withAi="チャットで依頼を受けると、AI が実装し、別の AI がレビューする仕組みをつくりました。テストや表示の確認も自動で行い、事業部門がすぐに確認できる状態まで進めます。"
          />
          <p className="mt-5 text-sm leading-[1.9]">
            制作依頼から事業部門が確認できる状態になるまでの時間が、約 2
            営業日から平均 14
            分になりました（本番公開までの時間ではありません）。
          </p>
        </div>
        <MoreLinks>
          <ButtonLink href="/works/ai-lp-automation">
            実績の詳細を見る
          </ButtonLink>
        </MoreLinks>
      </Section>

      <Section
        id="next"
        tone="gray"
        label="Next Step"
        title="御社の業務で試すなら"
      >
        <div className="max-w-[46rem] text-body">
          <Bullets
            items={[
              "まずは手間の大きい業務を 1 つ選び、小さく試すのがおすすめです。",
              "今お使いのソフトや書式は、なるべくそのまま使う形を考えます。",
              "AI が作ったものは、人が確認してから使う前提で組み立てます。",
              "どの業務が向いているかは、業務の内容をお伺いしたうえでご提案します。初回のご相談は無料です。",
            ]}
          />
        </div>
        <MoreLinks>
          <ButtonLink href="/#contact" variant="solid">
            無料で相談する
          </ButtonLink>
          <ButtonLink href="/services/ai-automation">
            AI 活用・業務自動化について
          </ButtonLink>
        </MoreLinks>
        <p className="mt-8 text-sm text-sub">
          <Link
            href="/guides"
            className="underline underline-offset-4 hover:text-ink"
          >
            業務自動化のガイド記事
          </Link>
          もあわせてご覧ください。
        </p>
      </Section>
    </article>
  );
}
