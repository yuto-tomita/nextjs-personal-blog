import Link from "next/link";

/** 角丸のボタン型リンク。サイト内の「次へ進む」導線はすべてこれを使う */
export function ButtonLink({
  href,
  children,
  variant = "outline",
}: {
  href: string;
  children: string;
  variant?: "outline" | "solid";
}) {
  return (
    <Link
      href={href}
      className={`group inline-flex h-12 items-center gap-4 rounded-full border border-ink px-6 text-sm font-bold transition-colors ${
        variant === "solid"
          ? "bg-ink text-paper hover:bg-transparent hover:text-ink"
          : "hover:bg-ink hover:text-paper"
      }`}
    >
      {children}
      <span
        aria-hidden
        className="transition-transform group-hover:translate-x-1"
      >
        →
      </span>
    </Link>
  );
}

/** セクション末尾の導線。本文との間隔をそろえるための入れ物 */
export function MoreLinks({ children }: { children: React.ReactNode }) {
  return <div className="mt-10 flex flex-wrap gap-3 md:mt-14">{children}</div>;
}

export function MoreLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <MoreLinks>
      <ButtonLink href={href}>{children}</ButtonLink>
    </MoreLinks>
  );
}
