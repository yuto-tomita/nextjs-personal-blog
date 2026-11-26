import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-x pt-32 md:pt-48">
      <p className="text-xs tracking-[0.25em] text-sub uppercase">404</p>
      <h1 className="mt-6 text-4xl font-bold tracking-tight md:text-6xl">
        Page not found.
      </h1>
      <p className="mt-8 text-[15px] text-sub">
        お探しのページは見つかりませんでした。
      </p>
      <Link
        href="/"
        className="mt-10 inline-block border-b border-ink pb-1 text-sm font-bold"
      >
        トップへ戻る →
      </Link>
    </section>
  );
}
