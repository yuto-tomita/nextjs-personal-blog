export const site = {
  name: "Yuto Tomita",
  nameJa: "冨田 優斗",
  title: "冨田 優斗 / Yuto Tomita — Software Engineer",
  description:
    "ソフトウェアエンジニア 冨田優斗のサイト。LP の更新や業務ツールの実装に加えて、依頼・テスト・確認の流れづくりもご相談いただけます。",
  url: (
    process.env.SITE_URL ?? "https://nextjs-personal-blog-five.vercel.app"
  ).replace(/\/$/, ""),
  sns: [
    { label: "GitHub", href: "https://github.com/yuto-tomita" },
    { label: "X (Twitter)", href: "https://twitter.com/qualidea04" },
    { label: "Qiita", href: "https://qiita.com/tommy0218" },
  ],
  jobTitle: "Software Engineer",
  nav: [
    { label: "Profile", href: "/#profile" },
    { label: "Works", href: "/works" },
    { label: "Service", href: "/service" },
  ],
} as const;
