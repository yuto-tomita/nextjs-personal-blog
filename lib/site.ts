export const site = {
  name: "Yuto Tomita",
  nameJa: "冨田 優斗",
  /** 開業届の屋号。フッター・プロフィール・構造化データに出す */
  tradeName: "Devanect",
  /** トップの title。検索する人が使う言葉（業務自動化・Web 制作・依頼）を先頭に置く */
  title:
    "生成 AI の業務自動化・Web 制作を個人エンジニアに直接依頼 | Yuto Tomita",
  /** OGP 画像（app/opengraph-image.tsx）に描いている文言。画像の alt に使う */
  ogImageAlt: "冨田 優斗 / Yuto Tomita — 課題解決をサポートするエンジニア",
  description:
    "中小企業向けに、生成 AI を使った業務自動化（試験導入 ¥20万〜）、ホームページ制作（モニター価格 ¥6万〜）、既存 Web システムの改修・レガシー画面の置き換えを、相談から実装まで一人で担当します。ご相談・お見積りは無料、NDA にも対応します。",
  /** canonical・OGP・sitemap・構造化データに使う本番 URL（SITE_URL で上書きできる） */
  url: (process.env.SITE_URL || "https://devanect.com").replace(/\/$/, ""),
  sns: [
    { label: "GitHub", href: "https://github.com/yuto-tomita" },
    { label: "X (Twitter)", href: "https://twitter.com/qualidea04" },
    { label: "Qiita", href: "https://qiita.com/tommy0218" },
  ],
  jobTitle: "Software Engineer",
  /** 経歴。現職のみ社名を伏せて「都内のヘルスケアテックカンパニー」と書く */
  career: [
    {
      period: "2025.11 — 現在",
      role: "プロダクトエンジニア",
      org: "都内のヘルスケアテックカンパニー",
    },
    {
      period: "2023.04 — 2025.10",
      role: "アプリケーションエンジニア・テックリード",
      org: "株式会社ビザスク",
    },
    {
      period: "2020.04 — 2023.04",
      role: "Web エンジニア・チームリーダー",
      org: "株式会社パーソンリンク",
    },
    {
      period: "2019.04 — 2020.03",
      role: "インフラエンジニア",
      org: "旭情報サービス株式会社",
    },
  ],
  nav: [
    { label: "Service", href: "/#service" },
    { label: "Profile", href: "/#profile" },
    { label: "Works", href: "/#works" },
    { label: "Contact", href: "/#contact" },
  ],
} as const;
