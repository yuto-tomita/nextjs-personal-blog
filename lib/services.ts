// NOTE: 文言は職務経歴書（2026-12-03 版）の「対応可能な領域」をもとにしている。料金・対応範囲が決まったら更新する。
export const services = [
  {
    no: "01",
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
  },
  {
    no: "02",
    title: "AI & Automation",
    titleJa: "AI 活用・業務自動化",
    summary:
      "生成 AI や AI エージェント、スプレッドシートを活用して、繰り返し発生する業務を自動化します。業務の流れを整理し、人が担う工程と自動化する工程を設計するところから伴走します。",
    points: [
      "AI を活用した業務自動化",
      "生成 AI・AI エージェントの導入支援",
      "スプレッドシートを利用した業務の効率化",
      "広告 LP の制作・更新フローの効率化",
    ],
  },
  {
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
  },
  {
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
  },
] as const;

export const workflow = [
  {
    step: "01",
    title: "ご依頼・ヒアリング",
    body: "依頼内容や目的、現在のシステム構成をお伺いし、対応範囲を整理します。",
  },
  {
    step: "02",
    title: "ご提案",
    body: "技術選定や進め方、体制をご提案し、認識を揃えてから着手します。",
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

/**
 * 会社・店舗向けのホームページ制作の案内（提供サービス一覧の下に出す）。
 * 広告 LP・LP 自動化とは別の商品。金額は「料金の目安」の Web サイト制作の行に任せ、ここでは新しい料金・条件を約束しない。
 */
export const homepage = {
  title: "会社・店舗のホームページ制作",
  lead: "会社や店舗の顔になるホームページを、新規制作・既存サイトの改修のどちらでもお引き受けします。広告用の LP 制作や LP の自動化とは別のご依頼として承ります。",
  /** 架空の依頼例（実在の実績ではない） */
  examples: [
    {
      label: "新規",
      body: "会社のトップページ・事業紹介・お問い合わせのページを新しく作る。",
    },
    {
      label: "改修",
      body: "古い会社サイトのスマホ表示やお問い合わせまでの導線を見直し、公開時に指定のメールアドレスへお問い合わせが届くかを確認する。",
    },
  ],
  includes: [
    "デザイン",
    "スマートフォン対応",
    "WordPress を含む公開環境のご相談",
    "基本的な SEO の設定（ページのタイトル・説明文・見出し）",
    "お問い合わせフォーム 1 つの入力チェックと迷惑送信対策",
    "公開時のテスト送信と、指定先での受信の確認",
  ],
} as const;
