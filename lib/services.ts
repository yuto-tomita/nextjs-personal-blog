// NOTE: 2026-12 リニューアル（「Devanect サイトリニューアル案」2026-12-10）で、
// 「何でもできるエンジニア」から「社内に技術者がいない会社の、AI と業務システムを本番まで持っていく人」に絞った。
import type { Tier } from "./pricing";

/**
 * 提供サービスの 4 分野。主役（AI の導入・既存システムの改善）→ 積み上げ（運用・保守）→ 入口（はじめてのご依頼）の順。
 * どれも「見出し・短い説明・対応例・該当メニュー」の同じ形で表示する。
 * menus は lib/pricing.ts の offers の id（料金はそちらが正本）。架空のメニューは作らない。
 */
export const services: readonly {
  no: string;
  tier: Tier;
  title: string;
  titleJa: string;
  summary: string;
  points: readonly string[];
  menus: readonly string[];
}[] = [
  {
    no: "01",
    tier: "core",
    title: "AI Implementation",
    titleJa: "AI の導入",
    summary:
      "生成 AI を業務に組み込み、試作で終わらせず、社内で毎日使える形にします。既存の AI サービスを業務システムにつなぎ、どの業務にどう組み込むかの整理から担当します。",
    points: [
      "問い合わせ対応や定型作業の自動化",
      "社内の規程・マニュアルを探せる AI 検索",
      "回答の根拠になった文書（出典）の表示と、回答の品質の確認",
      "スプレッドシート・Slack など、今お使いのツールとの連携",
    ],
    menus: ["ai", "ai-search"],
  },
  {
    no: "02",
    tier: "core",
    title: "System Improvement",
    titleJa: "既存システムの改善",
    summary:
      "jQuery・PHP・Vue 2 のまま誰も触れなくなったシステムを調べ、止めずに少しずつ新しくします。まず現状を診断し、直す順番を決めてから着手します。",
    points: [
      "コードと構成の現状診断",
      "jQuery / テンプレートエンジンからの置き換え",
      "Vue 2 から Vue 3 への移行・TypeScript の導入",
      "テストの追加と、機能の追加・改修",
    ],
    menus: ["diagnosis", "modernization"],
  },
  {
    no: "03",
    tier: "recurring",
    title: "Maintenance",
    titleJa: "運用・保守",
    summary:
      "作ったものが壊れずに使われ続けるように、不具合への対応やライブラリの更新、小さな改善を月額でお引き受けします。",
    points: [
      "不具合の調査・修正",
      "ライブラリ・依存関係の更新",
      "使われ方の計測と、小さな改善",
    ],
    menus: ["maintenance"],
  },
  {
    no: "04",
    tier: "entry",
    title: "First Request",
    titleJa: "はじめてのご依頼に",
    summary:
      "LP や Web サイトの制作、60 分の技術相談から、小さく始めていただけます。",
    points: [
      "LP・サービス紹介ページの制作・更新",
      "会社・店舗の Web サイト制作",
      "技術選定や進め方のご相談",
    ],
    menus: ["lp", "website", "consult"],
  },
];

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
