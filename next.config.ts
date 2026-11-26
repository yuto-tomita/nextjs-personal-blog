import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/resume", destination: "/works", permanent: true },
      { source: "/resume/:slug", destination: "/works/:slug", permanent: true },
      // Blog / Contact はリニューアルで非公開化（記事の Markdown は _posts に保持）
      { source: "/blog", destination: "/", permanent: false },
      { source: "/blog/:slug*", destination: "/", permanent: false },
      { source: "/contact", destination: "/", permanent: false },
    ];
  },
};

export default nextConfig;
