import type { NextConfig } from "next";

/** 職務経歴書の刷新（2026-12）で slug を変えた実績ページ: 旧 slug → 新 slug */
const renamedWorks = [
  ["2019-05-01~2020-03-30", "infra-automation"],
  ["2020-05-01~2021-04-10", "ad-report-visualization"],
  ["2021-04-11~2022-08-31", "ad-data-platform"],
  ["2022-06~now", "relocation-system-replace"],
] as const;

/** 本人の顔写真。サイト内では表示するが、検索エンジンの画像検索・サムネイルには出さない */
const facePhotos = ["profile.jpg", "MyProfileImage.jpg"] as const;

const nextConfig: NextConfig = {
  // 予約公開のガイドはアクセス時（ISR）にも Markdown を読むので、サーバーの関数に同梱する
  outputFileTracingIncludes: {
    "/guides": ["./_posts/guides/**/*"],
    "/guides/[slug]": ["./_posts/guides/**/*"],
    "/sitemap.xml": ["./_posts/guides/**/*", "./_posts/resume/**/*"],
  },
  async headers() {
    const noindex = [{ key: "X-Robots-Tag", value: "noindex" }];
    return [
      // 画像ファイルそのもの
      ...facePhotos.map((file) => ({ source: `/${file}`, headers: noindex })),
      // 以前の最適化版の URL（/_next/image?url=/profile.jpg&w=...）にも付ける
      ...facePhotos.map((file) => ({
        source: "/_next/image",
        has: [{ type: "query" as const, key: "url", value: `/${file}` }],
        headers: noindex,
      })),
    ];
  },
  async redirects() {
    return [
      // 本番だけ: Vercel の既定ドメイン（*.vercel.app）は独自ドメインへ寄せ、同じ内容が 2 か所で公開されるのを防ぐ。
      // プレビュー（VERCEL_ENV=preview）は確認に使うので転送しない。
      ...(process.env.VERCEL_ENV === "production"
        ? [
            {
              source: "/:path*",
              has: [{ type: "host" as const, value: ".*\\.vercel\\.app" }],
              destination: "https://devanect.com/:path*",
              permanent: true,
            },
          ]
        : []),
      // 汎用の /resume/:slug より先に置き、旧 URL から 1 回で新ページへ飛ばす
      ...renamedWorks.flatMap(([from, to]) =>
        ["/resume", "/works"].flatMap((base) =>
          // "~" はそのままでも "%7E" にエンコードされても届くので両方を書く
          [from, from.replaceAll("~", "%7E")].map((slug) => ({
            source: `${base}/${slug}`,
            destination: `/works/${to}`,
            permanent: true,
          })),
        ),
      ),
      // 1 ページ構成（2026-12）に合わせ、旧ページはトップの該当セクションへ
      { source: "/resume", destination: "/#works", permanent: true },
      { source: "/works", destination: "/#works", permanent: true },
      { source: "/service", destination: "/#service", permanent: true },
      // 詳細ページは /services/[slug]。一覧ページは無いので、トップの提供サービスへ
      { source: "/services", destination: "/#service", permanent: true },
      { source: "/contact", destination: "/#contact", permanent: true },
      { source: "/resume/:slug", destination: "/works/:slug", permanent: true },
      // Blog はリニューアルで非公開化（記事の Markdown は _posts に保持）。
      // 内容の違うトップへ転送するとソフト 404 扱いになるため、転送せず 404 を返す（2026-12）
    ];
  },
};

export default nextConfig;
