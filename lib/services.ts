// NOTE: 文言はプロフィール・職務経歴から起こした下書き。提供内容が固まったら更新する。
export const services = [
  {
    no: "01",
    title: "Frontend Development",
    titleJa: "フロントエンド開発",
    summary:
      "React・Vue と TypeScript を用いた Web アプリケーションのフロントエンドを、設計から実装まで一貫して担当します。",
    points: [
      "LP・サービス紹介ページの更新",
      "業務ツール・管理画面の実装",
      "コンポーネント設計とディレクトリ設計",
      "型安全で保守しやすいコードベースづくり",
    ],
  },
  {
    no: "02",
    title: "Legacy Replacement",
    titleJa: "レガシー環境のリプレイス",
    summary:
      "PHP テンプレートや jQuery で構築された既存画面を、モダンなフロントエンド構成へ段階的に置き換えます。",
    points: [
      "jQuery / テンプレートエンジンからの SPA 化",
      "肥大化したテンプレートのコンポーネント分割",
      "既存の挙動・アニメーションを保ったままの移行",
    ],
  },
  {
    no: "03",
    title: "Technical Advisory",
    titleJa: "設計・技術選定の支援",
    summary:
      "フロントエンドの知見が社内に少ないチームに向けて、技術選定や設計方針の策定、要件のヒアリングから伴走します。",
    points: [
      "メンテナンス性を考慮した技術選定",
      "フロントエンドの環境構築・開発ルール整備",
      "要件整理と実装方針の提案",
    ],
  },
  {
    no: "04",
    title: "Quality & Workflow",
    titleJa: "品質・進め方の整備",
    summary:
      "依頼・テスト・確認の流れを整え、テストやコンポーネントカタログとあわせて、壊れにくく確認しやすい開発体制をつくります。",
    points: [
      "依頼・テスト・確認フローの整備",
      "Storybook の導入・運用",
      "フロントエンドのテストコード整備",
      "アクセシビリティ・パフォーマンス改善",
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
    body: "WIP のプルリクエストなどで進捗を可視化し、テストを書きながら、こまめに報告・相談して進めます。",
  },
  {
    step: "04",
    title: "確認・リリース",
    body: "確認用のプレビューで動作をご確認いただき、問題がないことを確かめてからリリースします。",
  },
] as const;

export const stack = [
  { group: "Language", items: ["TypeScript", "JavaScript", "PHP"] },
  { group: "Framework", items: ["React", "Next.js", "Vue 3", "Vue 2"] },
  { group: "Quality", items: ["Storybook", "Jest", "Vitest", "ESLint"] },
  { group: "Others", items: ["Tailwind CSS", "Docker", "Git", "Laravel"] },
] as const;
