import type { ReactNode } from "react";

/**
 * 実績詳細の Markdown に埋め込む図。
 * Markdown 側で ```figure と書き、中身に図の名前（例: lead-time）を 1 行だけ書くと、ここの図に置き換わる。
 * 内容は 2026 年の社外勉強会の発表資料（社名・サービス名・人名を伏せた版）から起こしている。
 */

/** 誰が担う工程か。人の工程は塗り、AI・自動の工程は破線の枠で描き分ける */
type Actor = "人" | "AI" | "自動" | "自動 + AI";

function ActorChip({ actor }: { actor: Actor }) {
  const isHuman = actor === "人";
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs leading-5 whitespace-nowrap ${
        isHuman
          ? "bg-ink text-paper"
          : "border border-dashed border-ink text-ink"
      }`}
    >
      {actor}
    </span>
  );
}

function Figure({
  title,
  caption,
  children,
}: {
  title: string;
  caption?: string;
  children: ReactNode;
}) {
  return (
    <figure className="my-10 -mx-2 rounded-lg bg-mist p-4 sm:mx-0 md:p-8">
      <figcaption>
        <span className="block font-bold">{title}</span>
      </figcaption>
      <div className="mt-5">{children}</div>
      {caption && (
        <p className="mt-5 text-xs leading-relaxed text-sub">{caption}</p>
      )}
    </figure>
  );
}

/** 図 1: 依頼から公開までにかかっていた時間と、依頼の内訳 */
function LeadTimeFigure() {
  const stats = [
    {
      value: "4",
      unit: "営業日",
      label: "依頼から公開まで（全体）",
      note: "中央値。平均は 5.2 営業日（42 件）",
    },
    {
      value: "2",
      unit: "営業日",
      label: "やり直しのない小さな依頼",
      note: "中央値。早いものは当日〜翌営業日",
    },
    {
      value: "約 68",
      unit: "分",
      label: "依頼から担当が決まるまで",
      note: "中央値。半日以上かかることもあった",
    },
    {
      value: "7〜15",
      unit: "営業日",
      label: "やり直しの多い大きな依頼",
      note: "確認のやり直し 1 回ごとに 1〜2 営業日のびる",
    },
  ];
  const mix = [
    { label: "公開中の LP の細かい修正・派生", share: 77 },
    { label: "新規制作", share: 10 },
    { label: "その他", share: 13 },
  ];
  return (
    <Figure
      title="依頼の大半は小さな修正なのに、公開まで日数がかかっていた"
      caption="発表時点の社内データ（チャットと GitHub の記録を集計）。新規制作は「約 1 割」、その他は残りの割合です。"
    >
      <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {stats.map((stat) => (
          <div key={stat.label} className="border-t border-line pt-4">
            <dt className="text-sm text-sub">{stat.label}</dt>
            <dd className="mt-1">
              <span className="text-3xl font-bold tabular-nums">
                {stat.value}
              </span>
              <span className="ml-1 text-sm font-bold">{stat.unit}</span>
              <span className="mt-1 block text-xs text-sub">{stat.note}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-sm font-bold">どんな依頼が来ていたか</p>
      <div
        className="mt-3 flex h-3 overflow-hidden rounded-full bg-paper"
        aria-hidden="true"
      >
        {mix.map((item, i) => (
          <span
            key={item.label}
            style={{ width: `${item.share}%` }}
            className={i === 0 ? "bg-ink" : i === 1 ? "bg-sub" : "bg-line"}
          />
        ))}
      </div>
      <ul className="plain mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        {mix.map((item, i) => (
          <li key={item.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-2.5 rounded-full ${
                i === 0 ? "bg-ink" : i === 1 ? "bg-sub" : "bg-line"
              }`}
            />
            {item.label}
            <span className="text-sub tabular-nums">
              {i === 1 ? "約 1 割" : i === 0 ? "約 77%" : "残り"}
            </span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}

/** 図 2: 以前の流れと、各工程でかかっていた時間 */
function BottleneckFigure() {
  const steps: { who: string; what: string; time?: string; actor: Actor }[] = [
    { who: "事業部", what: "チャットで依頼", actor: "人" },
    {
      who: "制作チーム",
      what: "受付・要件整理・担当決め",
      time: "68 分",
      actor: "人",
    },
    {
      who: "制作チーム",
      what: "実装",
      time: "当日〜2 営業日",
      actor: "人",
    },
    {
      who: "制作チーム",
      what: "チーム内レビュー",
      time: "2.5 時間",
      actor: "人",
    },
    { who: "事業部", what: "依頼者の確認", time: "4 時間", actor: "人" },
    {
      who: "制作チーム",
      what: "コードレビュー・承認・マージ",
      time: "2 時間",
      actor: "人",
    },
    { who: "システム", what: "本番公開", actor: "自動" },
  ];
  return (
    <Figure
      title="以前の流れ：ほとんどの工程に人の手と待ち時間があった"
      caption="時間はいずれも中央値（発表時点の社内データ）。"
    >
      <ol className="space-y-1.5 pl-0">
        {steps.map((step, i) => (
          <li
            key={step.what}
            className="flex items-center gap-4 rounded-md bg-paper px-4 py-3"
          >
            <span className="w-4 shrink-0 text-xs font-bold text-sub tabular-nums">
              {i + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs text-sub">{step.who}</span>
              <span className="block text-sm font-bold">{step.what}</span>
            </span>
            {step.time && (
              <span className="text-sm font-bold whitespace-nowrap tabular-nums">
                {step.time}
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm font-bold">現場へのヒアリングで分かったこと</p>
      <ul className="mt-2 space-y-1 text-sm">
        <li>
          担当が決まるまで待つのは、受付をする人の手が空くのを待っているため
        </li>
        <li>
          実装に日数がかかるのは、担当者がすでに複数の作業を抱えているため（全員がフルタイムではない）
        </li>
        <li>
          チーム内レビューは、依頼者に見せる前に品質を確かめるために行っていた
        </li>
        <li>
          実装ルールが複雑で、小さな作業にエンジニアの手を使うのはもったいない、という声もあった
        </li>
      </ul>
    </Figure>
  );
}

/** 図 3: 検討した 2 つの方向性 */
function OptionsFigure() {
  const options = [
    {
      name: "管理画面（CMS）を作って広げる",
      body: "事業部が管理画面から LP を作れるようにする。",
      pros: ["エンジニアに頼まずにページを作れる"],
      cons: [
        "事業部側の作業が増える",
        "想定するパターンが多く、開発に時間がかかりそう",
      ],
      adopted: false,
    },
    {
      name: "チャット × AI エージェント",
      body: "いつものチャットでの依頼から AI エージェントを動かし、確認用の画面まで自動で進める。",
      pros: [
        "事業部の仕事の進め方がほとんど変わらない",
        "土台を作ること自体は難しくない",
      ],
      cons: ["AI が作ったものを信用してよいのか、という不安"],
      adopted: true,
    },
  ];
  return (
    <Figure
      title="検討した 2 つの方向性"
      caption="AI への不安は、自動の検査と人の最終確認を組み合わせることで解消する方針にしました（下の「品質をそろえる仕組み」）。"
    >
      <div className="grid gap-3 md:grid-cols-2">
        {options.map((option) => (
          <section
            key={option.name}
            className={`rounded-md bg-paper p-5 ${
              option.adopted ? "ring-2 ring-ink" : ""
            }`}
          >
            <p className="flex flex-wrap items-center gap-2 font-bold">
              {option.name}
              {option.adopted && (
                <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs text-paper">
                  採用
                </span>
              )}
            </p>
            <p className="mt-2 text-sm">{option.body}</p>
            <p className="mt-4 text-xs font-bold text-sub">良い点</p>
            <ul className="mt-1 space-y-1 text-sm">
              {option.pros.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs font-bold text-sub">気になる点</p>
            <ul className="mt-1 space-y-1 text-sm">
              {option.cons.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </Figure>
  );
}

/** 図 4: 作った仕組みの 6 ステップ */
function SystemFlowFigure() {
  const steps: { name: string; tool: string; actor: Actor; body: string }[] = [
    {
      name: "依頼",
      tool: "Slack",
      actor: "人",
      body: "ワークフローのフォームで制作を依頼する",
    },
    {
      name: "実装",
      tool: "Devin",
      actor: "AI",
      body: "足りない情報を確認し、実装して Pull Request を作る",
    },
    {
      name: "検査",
      tool: "GitHub Actions",
      actor: "自動 + AI",
      body: "lint・テスト・表示の検査と、Claude によるコードレビュー",
    },
    {
      name: "確認用の環境",
      tool: "Vercel",
      actor: "自動",
      body: "Pull Request ごとに確認用の URL を発行する",
    },
    {
      name: "確認・承認",
      tool: "Slack",
      actor: "人",
      body: "依頼者が確認用の URL を見て、ボタンで承認する",
    },
    {
      name: "本番公開",
      tool: "Vercel",
      actor: "自動",
      body: "承認をきっかけに、マージと本番公開まで進む",
    },
  ];
  return (
    <Figure
      title="チャットでの依頼から本番公開まで、6 ステップの流れ"
      caption="修正の指示があれば、AI（Devin）が直して出し直します。人が手を動かすのは、最初の依頼と最後の確認だけです。"
    >
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step, i) => (
          <li key={step.name} className="rounded-md bg-paper p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-sub tabular-nums">
                STEP {i + 1}
              </span>
              <ActorChip actor={step.actor} />
            </div>
            <p className="mt-2 font-bold">{step.name}</p>
            <p className="text-xs text-sub">{step.tool}</p>
            <p className="mt-2 text-sm leading-relaxed">{step.body}</p>
          </li>
        ))}
      </ol>
      <Legend />
    </Figure>
  );
}

function Legend() {
  return (
    <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-sub">
      <span className="flex items-center gap-2">
        <ActorChip actor="人" />
        人が担う工程
      </span>
      <span className="flex items-center gap-2">
        <span className="inline-block h-5 w-8 rounded-full border border-dashed border-ink" />
        AI・自動に置き換えた工程
      </span>
    </p>
  );
}

type Segment = {
  name: string;
  time: string;
  minutes: number;
  human: boolean;
  /** 工程ごとの色（棒と凡例の色見本で使う） */
  color: string;
  /** 導入前後で変えていない工程 */
  unchanged?: boolean;
};

/** 依頼者の確認とマージ・本番反映は導入前後で同じ */
const unchangedSteps: Segment[] = [
  {
    name: "依頼者の確認",
    time: "4 時間",
    minutes: 240,
    human: true,
    color: "#a9a39e",
    unchanged: true,
  },
  {
    name: "マージ・本番反映",
    time: "2 時間",
    minutes: 120,
    human: true,
    color: "#d4cfca",
    unchanged: true,
  },
];
const beforeSteps: Segment[] = [
  {
    name: "受付・担当決め",
    time: "68 分",
    minutes: 68,
    human: true,
    color: "#d08a3c",
  },
  // 依頼から確認できるまで約 2 営業日（960 分）から、受付とレビューの時間を引いた残り
  {
    name: "実装",
    time: "当日〜2 営業日",
    minutes: 742,
    human: true,
    color: "#3f6f8f",
  },
  {
    name: "チーム内レビュー",
    time: "2.5 時間",
    minutes: 150,
    human: true,
    color: "#8a5f9e",
  },
  ...unchangedSteps,
];
const afterSteps: Segment[] = [
  {
    name: "受付〜検査（AI・自動）",
    time: "平均 14 分",
    minutes: 14,
    human: false,
    color: "#2f9a6b",
  },
  ...unchangedSteps,
];
const scaleMinutes = beforeSteps.reduce((sum, s) => sum + s.minutes, 0);

function TimeBar({
  label,
  total,
  segments,
}: {
  label: string;
  total: string;
  segments: Segment[];
}) {
  return (
    <div>
      <p className="flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="text-sm font-bold">{label}</span>
        <span className="text-right">
          <span className="block text-xs text-sub">
            依頼 → 確認できる状態まで
          </span>
          <span className="text-2xl font-bold tabular-nums md:text-3xl">
            {total}
          </span>
        </span>
      </p>
      <div className="mt-2 flex h-9 gap-0.5" aria-hidden="true">
        {segments.map((s) => (
          <span
            key={s.name}
            style={{
              width: `${(s.minutes / scaleMinutes) * 100}%`,
              backgroundColor: s.color,
            }}
            className="min-w-2.5 rounded-sm"
          />
        ))}
      </div>
      <ul className="plain mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-sub">
        {segments.map((s) => (
          <li key={s.name} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: s.color }}
            />
            {s.name}
            <span className="ml-1 font-bold text-ink tabular-nums">
              {s.time}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 図 5: 導入前と導入後の比較。棒の長さは時間の目安（1 営業日 = 8 時間で換算） */
function BeforeAfterFigure() {
  return (
    <Figure
      title="依頼から確認できる状態になるまで、約 2 営業日 → 平均 14 分"
      caption="棒の長さは時間の目安です（1 営業日を 8 時間として換算）。グレーの部分（依頼者の確認とマージ・本番反映）は導入前後で変えておらず、人の確認はそのまま残しています。大きな数字は、その手前の「依頼から確認できる状態になるまで」の時間です。14 分は依頼から確認できる状態になるまでの計測値で、本番公開までの時間ではありません。"
    >
      <div className="space-y-8">
        <TimeBar label="導入前" total="約 2 営業日" segments={beforeSteps} />
        <TimeBar label="導入後" total="平均 14 分" segments={afterSteps} />
      </div>
    </Figure>
  );
}

const figures: Record<string, () => ReactNode> = {
  "lead-time": LeadTimeFigure,
  bottleneck: BottleneckFigure,
  options: OptionsFigure,
  "system-flow": SystemFlowFigure,
  "before-after": BeforeAfterFigure,
};

export function hasWorkFigure(name: string) {
  return Object.hasOwn(figures, name);
}

export function WorkFigure({ name }: { name: string }) {
  const Render = figures[name];
  return Render ? <Render /> : null;
}
