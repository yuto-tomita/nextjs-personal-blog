export const site = {
  name: "Yuto Tomita",
  nameJa: "冨田 優斗",
  title: "冨田 優斗 / Yuto Tomita — 社内にエンジニアがいない会社の技術担当",
  description:
    "社内にエンジニアがいない会社の技術担当として、AI の導入と業務システムの改善を行うエンジニア 冨田優斗のサイト。AI 業務自動化の試作、社内文書の AI 検索、既存システムの診断・モダン化、月額の保守を、企画から運用までお引き受けします。",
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
