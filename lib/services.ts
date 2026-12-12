// NOTE: 文言は職務経歴書（2026-12-03 版）の「対応可能な領域」をもとにしている。料金・対応範囲が決まったら更新する。
// DRAFT(2026-12-12): 分野の並び（AI・業務自動化を先頭）と詳細ページ（/services/[slug]）の文言は Claude の下書き。公開前に冨田さんが確認・修正する。
//   実績・料金・使う道具は、サイトに載っている実績（_posts/resume）と技術スタックの範囲だけで書いている（触ったことのない kintone 等は書かない）。

/** 分野ごとの詳細ページの「対応できること」 */
export type ServiceDetail = { title: string; body: string };

export type Service = {
  /** 詳細ページの URL（/services/[slug]）。構造化データの @id にも使うので変えない */
  slug: string;
  no: string;
  title: string;
  titleJa: string;
  summary: string;
  points: readonly string[];
  /** lib/pricing.ts の offers の id（料金はそちらが正本） */
  menus: readonly string[];
  /** 詳細ページの見出し下の説明 */
  lead: string;
  /** こんなお悩みに */
  problems: readonly string[];
  /** 対応できること */
  details: readonly ServiceDetail[];
  /** 主に使う技術・道具（技術スタックに載せているものだけ） */
  tools: readonly string[];
  /** 関連する実績（_posts/resume の slug） */
  works: readonly string[];
  /** 分野ごとのよくある質問 */
  faqs: readonly { q: string; a: string }[];
};

/**
 * 提供サービスの 4 分野。トップでは「見出し・短い説明・対応例・該当メニュー」の同じ形で表示し、詳細ページへリンクする。
 * 並び順がそのままトップ・詳細ページの「ほかの提供サービス」の順になる（2026-12-12 に AI・業務自動化を先頭へ）。
 * どの分野のカードにも「個別に相談する」の入口を置く。直接あてはまる定額のメニューが無い分野（レガシー環境のリプレイスなど）は、
 * 実態に近い既存のメニューと個別のご相談へ案内し、架空のメニューは作らない。
 */
export const services: readonly Service[] = [
  {
    slug: "ai-automation",
    no: "01",
    title: "AI & Automation",
    titleJa: "AI 活用・業務自動化",
    summary:
      "生成 AI や AI エージェント、スプレッドシートを活用して、繰り返し発生する業務を自動化します。業務の流れを整理し、人が担う工程と自動化する工程を設計するところから伴走します。",
    points: [
      "依頼・問い合わせの受付と振り分けの自動化",
      "スプレッドシートを利用した転記・集計の効率化",
      "生成 AI による報告書・返信文などの下書き作成",
      "制作・更新フローの自動化（広告 LP の制作基盤の実績あり）",
      "生成 AI・AI エージェントの導入支援",
    ],
    menus: ["ai"],
    lead: "毎日・毎週くり返している作業を、生成 AI やスプレッドシート、Slack などを組み合わせて自動化します。いきなり大きな仕組みを作るのではなく、業務の流れを整理し、どこを自動にしてどこを人が確認するかを決めてから、小さく試して効果を確かめます。",
    problems: [
      "問い合わせや依頼の内容を、毎回手作業で転記・振り分けしている",
      "スプレッドシートの集計や報告書づくりに、毎週時間を取られている",
      "生成 AI を使ってみたいが、どの業務に使えばよいかわからない",
      "担当者の手が空かないと、ちょっとした修正や更新が止まってしまう",
    ],
    details: [
      {
        title: "業務の流れの整理",
        body: "今の作業の手順と、時間がかかっている工程をお伺いします。自動化しやすい工程と、人が判断した方がよい工程を分けてご提案します。",
      },
      {
        title: "依頼・問い合わせの受付と振り分け",
        body: "フォームや Slack に届いた依頼を整理し、担当者への通知や一覧への登録を自動で行う仕組みを作ります。",
      },
      {
        title: "転記・集計の自動化",
        body: "スプレッドシートや社内ツールの間で手作業で行っている転記や集計を、仕組みに置き換えます。",
      },
      {
        title: "生成 AI による下書き作成",
        body: "報告書・返信文・資料などの下書きを生成 AI で作り、人が確認してから使う流れを作ります。最終的な判断は人が行う前提で設計します。",
      },
      {
        title: "制作・更新フローの自動化",
        body: "依頼を受けてから確認・公開までの工程を見直し、人が介在しなくてよい工程を AI と自動化に置き換えます。広告 LP の制作・更新で構築した実績があります。",
      },
    ],
    tools: [
      "生成 AI（Claude など）",
      "AI エージェント（Claude Code・Devin）",
      "Slack",
      "スプレッドシート",
      "GitHub Actions",
      "Vercel Functions",
    ],
    works: ["ai-lp-automation", "infra-automation"],
    faqs: [
      {
        q: "自動化したい作業がまだ決まっていなくても相談できますか？",
        a: "はい。普段の業務の流れをお伺いし、自動化しやすい作業と、人が担った方がよい作業を整理するところから始めます。",
      },
      {
        q: "今使っているツールのままで自動化できますか？",
        a: "できる限り、今お使いのスプレッドシートや Slack などを活かす形でご提案します。新しいツールが必要な場合は、費用や運用の手間もあわせてご説明します。",
      },
      {
        q: "生成 AI に社内の情報を渡しても大丈夫ですか？",
        a: "生成 AI に渡す情報の範囲を事前に決め、個人情報や機密情報の扱いは貴社のルールに沿って設計します。判断が難しい情報は、AI に渡さない形でご提案します。",
      },
    ],
  },
  {
    slug: "web-development",
    no: "02",
    title: "Web Development",
    titleJa: "Web 制作・開発",
    summary:
      "Web サイト・ホームページの制作から、既存 Web システムの機能追加・改修、不具合調査まで。React・Vue と TypeScript を中心に、設計から実装まで一貫して担当します。",
    points: [
      "Web サイト・ホームページの制作",
      "LP・サービス紹介ページの制作・更新",
      "既存 Web システムの機能追加・改修",
      "業務ツール・管理画面の実装",
      "不具合調査・技術的な課題の解決",
    ],
    menus: ["website", "intake", "lp", "system", "spot"],
    lead: "会社や店舗のホームページ、LP の制作から、お使いの Web システムの機能追加・改修、不具合の調査まで。React・Vue と TypeScript を中心に、設計から実装・テスト・公開まで同じ担当者がお引き受けします。",
    problems: [
      "ホームページが無い・古くなっていて、スマートフォンで見づらい",
      "お使いの Web システムに機能を足したいが、頼める開発者がいない",
      "不具合の原因がわからず、どこから手を付ければよいか困っている",
      "広告用の LP を早く公開して、計測まで任せたい",
    ],
    details: [
      {
        title: "Web サイト・ホームページの制作",
        body: "会社や店舗のホームページを、新規制作・既存サイトの改修のどちらでもお引き受けします。お問い合わせフォームが届くかの確認まで行います。",
      },
      {
        title: "予約・見積もりの受付の仕組み",
        body: "予約の希望日や見積もりに必要な写真が、最初のお問い合わせの時点でそろって届く受付の仕組みを作ります。",
      },
      {
        title: "LP の制作・更新",
        body: "LP・サービス紹介ページの制作と、公開後の更新、Google Analytics 4・Google Tag Manager の計測設定をお引き受けします。",
      },
      {
        title: "既存 Web システムの機能追加・改修",
        body: "お使いのシステムの現状を調査したうえで、機能の追加・改修から動作の確認まで行います。業務ツール・管理画面の実装もご相談いただけます。",
      },
      {
        title: "不具合調査・原因の切り分け",
        body: "表示の崩れや動作の不具合について、原因の調査と影響範囲の確認を行います。調査だけのご依頼も可能です。",
      },
    ],
    tools: [
      "TypeScript",
      "React",
      "Next.js",
      "Vue.js",
      "Python",
      "Vercel",
      "Google Analytics 4",
    ],
    works: [
      "expert-platform-renewal",
      "matching-rearchitecture",
      "ad-report-visualization",
    ],
    faqs: [
      {
        q: "原稿や写真がそろっていなくても相談できますか？",
        a: "はい。掲載する内容や構成のご相談から始められます。必要な原稿や写真は、制作の進め方とあわせてご案内します。",
      },
      {
        q: "公開した後の修正もお願いできますか？",
        a: "はい。文言・表示の修正や不具合の調査は、スポット修正・調査として単発でお引き受けします。",
      },
    ],
  },
  {
    slug: "legacy-replacement",
    no: "03",
    title: "Legacy Replacement",
    titleJa: "レガシー環境のリプレイス",
    summary:
      "PHP テンプレートや jQuery で構築された既存画面を、既存の振る舞いを保ったまま、モダンなフロントエンド構成へ段階的に置き換えます。",
    points: [
      "jQuery / テンプレートエンジンからの SPA 化",
      "Vue 2 から Vue 3 への移行・TypeScript の段階的な導入",
      "肥大化したコンポーネントの責務整理・分割",
    ],
    menus: ["system"],
    lead: "PHP テンプレートや jQuery、Vue 2 で作られた画面を、既存の振る舞いを保ったまま、業務への影響を抑えながら段階的に置き換えます。一度にすべてを作り直すのではなく、影響の大きい画面から順に進めます。",
    problems: [
      "jQuery や PHP テンプレートで作られた画面が、改修のたびに壊れやすい",
      "Vue 2 のサポート終了後も、そのまま使い続けている",
      "一部の担当者しか触れないコードがあり、引き継ぎが不安",
      "作り直したいが、業務を止めることはできない",
    ],
    details: [
      {
        title: "現状の調査と置き換えの計画",
        body: "既存の画面と振る舞いを調査し、どの画面から、どの順で置き換えるかの計画を立てます。",
      },
      {
        title: "jQuery / テンプレートエンジンからの SPA 化",
        body: "既存の画面の振る舞いを保ったまま、Vue 3・TypeScript を使ったモダンな構成へ置き換えます。",
      },
      {
        title: "Vue 2 から Vue 3 への移行",
        body: "Vue 3 への移行と、TypeScript の段階的な導入を行います。移行の進め方は、今の開発の状況に合わせてご提案します。",
      },
      {
        title: "コンポーネントの責務整理・分割",
        body: "肥大化したコンポーネントの役割を整理・分割し、修正しやすい状態にします。仕様や背景はドキュメントとして残します。",
      },
    ],
    tools: [
      "Vue.js（Vue 2 / Vue 3）",
      "TypeScript",
      "Vite",
      "PHP",
      "Laravel",
      "Jest",
    ],
    works: ["relocation-system-replace", "ad-data-platform"],
    faqs: [
      {
        q: "今の業務への影響を抑えて置き換えられますか？",
        a: "画面や機能ごとに段階的に置き換えるため、すべてを一度に切り替える必要はありません。既存の振る舞いを確かめながら進めます。",
      },
      {
        q: "一部の画面だけでもお願いできますか？",
        a: "はい。まず改修の多い画面や影響の大きい画面から始め、効果を確かめながら範囲を広げることもできます。",
      },
    ],
  },
  {
    slug: "tech-consulting",
    no: "04",
    title: "Advisory & Quality",
    titleJa: "技術相談・品質の整備",
    summary:
      "Web システムの技術相談から、技術選定、開発ルール・テスト・確認フローの整備まで。壊れにくく、継続的に改善できる開発体制をつくります。",
    points: [
      "Web システムの技術相談・技術選定",
      "開発環境の構築・コーディング規約の整備",
      "テストコード・Storybook の整備",
      "依頼・テスト・確認フローの整備",
    ],
    menus: ["spot"],
    lead: "技術選定の相談から、開発環境・コーディング規約・テスト・確認フローの整備まで。修正のたびに不安を感じない、壊れにくく、継続的に改善できる開発の進め方を一緒に作ります。",
    problems: [
      "新しく作るシステムの技術選定に迷っている",
      "テストが無く、修正のたびに既存の機能が壊れないか不安",
      "開発のルールが人によってばらばらで、レビューに時間がかかる",
      "依頼から確認までの流れが整っておらず、手戻りが多い",
    ],
    details: [
      {
        title: "技術相談・技術選定",
        body: "目的や体制、今後の運用をお伺いしたうえで、技術の候補と選ぶ理由をご提案します。",
      },
      {
        title: "開発環境・コーディング規約の整備",
        body: "ESLint・Prettier などを使った開発環境と、チームで迷わないためのコーディング規約を整えます。",
      },
      {
        title: "テストコード・Storybook の整備",
        body: "壊れやすい箇所からテストを書き足し、Storybook で画面の部品を確認できる環境を整えます。",
      },
      {
        title: "依頼・テスト・確認フローの整備",
        body: "依頼の受け方からテスト、確認、リリースまでの流れを整理し、手戻りの少ない進め方を作ります。",
      },
    ],
    tools: [
      "Vitest",
      "Jest",
      "Storybook",
      "Testing Library",
      "ESLint",
      "Prettier",
      "GitHub Actions",
    ],
    works: ["matching-rearchitecture", "matching-operation"],
    faqs: [
      {
        q: "単発の相談だけでもお願いできますか？",
        a: "はい。技術的な調査や原因の切り分けは、スポット修正・調査として単発でお引き受けします。",
      },
      {
        q: "社内の開発チームと一緒に進められますか？",
        a: "はい。今の開発の進め方を伺ったうえで、チームの方と一緒にルールやテストを整えていきます。",
      },
    ],
  },
];

/** slug から分野を引く（存在しない slug は undefined） */
export function serviceBySlug(slug: string): Service | undefined {
  return services.find((service) => service.slug === slug);
}

/** 分野の詳細ページの URL */
export function servicePath(service: Pick<Service, "slug">) {
  return `/services/${service.slug}`;
}

export const workflow = [
  {
    step: "01",
    title: "ご相談（無料）",
    body: "フォームの内容を確認し、メールで進め方をご案内します。依頼内容や目的、現在のシステム構成をお伺いし、対応範囲を整理します。",
  },
  {
    step: "02",
    title: "ご提案・お見積り（無料）",
    body: "技術選定や進め方、体制とお見積りをご提案し、合意してから着手します。ここまで費用はかかりません。",
  },
  {
    step: "03",
    title: "開発・テスト",
    body: "いただいたご要望を踏まえながら、最終的な解決したい課題を満たすように、テストを書きながらセキュリティも高い開発を進めてまいります。",
  },
  {
    step: "04",
    title: "確認・リリース",
    body: "実際に制作したものの挙動を確認いただき、ご要望に沿った機能になっているかをご確認いただいて納品いたします。",
  },
] as const;

export const stack = [
  {
    group: "Frontend",
    items: [
      "TypeScript",
      "JavaScript",
      "Vue.js（Vue 2 / Vue 3）",
      "React",
      "Next.js",
      "Nuxt.js",
      "HTML / CSS",
      "Vite",
      "webpack",
      "TanStack Query",
    ],
  },
  {
    group: "Backend",
    items: [
      "Python",
      "Django",
      "FastAPI",
      "Node.js",
      "PHP",
      "Laravel",
      "Ruby",
      "Ruby on Rails",
    ],
  },
  { group: "Database", items: ["MySQL", "PostgreSQL", "SQL Server"] },
  {
    group: "Testing / Quality",
    items: [
      "Vitest",
      "Jest",
      "Storybook",
      "Testing Library",
      "pytest",
      "PHPUnit",
      "ESLint",
      "Prettier",
    ],
  },
  {
    group: "Infrastructure",
    items: [
      "Git / GitHub",
      "GitHub Actions",
      "Docker",
      "Linux",
      "Vercel",
      "Google Cloud Platform",
    ],
  },
  {
    group: "Analytics",
    items: [
      "Google Analytics 4",
      "Google Tag Manager",
      "Mixpanel",
      "Amplitude",
      "Sentry",
    ],
  },
  {
    group: "Generative AI",
    items: ["Claude", "Claude Code", "Devin", "Cline"],
  },
] as const;

/**
 * 「個人に依頼して大丈夫？」の根拠。職務経歴書（2026-12-03 版）と、ユーザーが決めた進め方の文言から起こした下書き。
 */
export const assurances = [
  {
    no: "01",
    title: "事業会社・受託開発での実務経験",
    body: "2019 年からインフラの運用保守、受託開発、事業会社でのプロダクト開発に携わってきました。3 度の転職はいずれもキャリアアップにつながっており、技術力と実績を社外からも評価いただいてきました。エンジニア約 26 名のリアーキテクチャでは、機能開発チームのリーダーとして要件定義から実装まで担当しています。",
  },
  {
    no: "02",
    title: "課題の整理から運用まで、同じ担当者が一貫して",
    body: "ご要望をお伺いした担当者が、そのまま設計・実装・テスト・リリース後の運用まで担当します。担当者の間で伝言が挟まらないため、意図がずれにくく、小さなご相談にもすぐ対応できます。",
  },
  {
    no: "03",
    title: "テストとレビューを前提にした品質管理",
    body: "テストを書きながら開発し、静的検査やコードレビュー、セキュリティへの配慮を欠かさずに進めます。納品前には実際の挙動をご確認いただき、ご要望に沿っているかを確かめます。",
  },
  {
    no: "04",
    title: "進み具合が見え、引き継げる形で残す",
    body: "着手前に作業を細分化し、工程管理ボードを共有して進み具合を追えるようにします。仕様や実装の背景はドキュメントとして残し、属人化しない状態でお渡しします。",
  },
  {
    no: "05",
    title: "契約書・NDA の締結に対応",
    body: "個人への依頼でも、業務委託契約書や NDA（秘密保持契約）を結んだうえで進められます。貴社でご用意の書式での締結も可能です。お預かりした情報や資料は、ご依頼の目的以外には使用しません。",
  },
] as const;
