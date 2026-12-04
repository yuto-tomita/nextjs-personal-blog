import Link from "next/link";

/** パッケージのカードから、お問い合わせページへ（本文にパッケージ名を入れた状態で開く） */
export function PackageCta({ type }: { type: string }) {
  return (
    <Link
      href={`/contact?plan=${encodeURIComponent(type)}`}
      className="group inline-flex h-12 items-center gap-4 rounded-full border border-ink px-6 text-sm font-bold transition-colors hover:bg-ink hover:text-paper"
    >
      このパッケージを相談する
      <span
        aria-hidden
        className="transition-transform group-hover:translate-x-1"
      >
        →
      </span>
    </Link>
  );
}
