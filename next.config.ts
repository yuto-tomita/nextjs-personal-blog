import type { NextConfig } from "next";

/**
 * Cloudflare Pages に静的サイトとして置く（`next build` で out/ を書き出す）。
 * - お問い合わせの送信は Pages Functions（functions/api/contact.ts）が受ける。
 * - 静的書き出しでは next.config の redirects() が効かないため、
 *   リダイレクトは public/_redirects（Cloudflare Pages の形式）に移した。
 * - next/image の最適化サーバーは使えないため、画像は元ファイルのまま配信する。
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
