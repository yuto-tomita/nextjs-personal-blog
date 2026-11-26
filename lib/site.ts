export const site = {
  name: "Yuto Tomita",
  nameJa: "冨田 優斗",
  title: "Yuto Tomita — Frontend Engineering",
  description:
    "フロントエンドエンジニア 冨田優斗のサイト。React・Vue・TypeScript を中心に、Web サービスのフロントエンド開発、レガシー環境のリプレイス、設計・技術選定を支援しています。",
  url: (
    process.env.SITE_URL ?? "https://nextjs-personal-blog-five.vercel.app"
  ).replace(/\/$/, ""),
  sns: [
    { label: "GitHub", href: "https://github.com/yuto-tomita" },
    { label: "X (Twitter)", href: "https://twitter.com/qualidea04" },
    { label: "Qiita", href: "https://qiita.com/tommy0218" },
  ],
  nav: [
    { label: "Service", href: "/service" },
    { label: "Works", href: "/works" },
  ],
} as const;
