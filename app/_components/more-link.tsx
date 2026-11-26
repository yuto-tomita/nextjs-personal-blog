import Link from "next/link";

export function MoreLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <div className="mt-10">
      <Link
        href={href}
        className="group inline-flex items-center gap-3 border-b border-ink pb-1 text-sm font-bold"
      >
        {children}
        <span
          aria-hidden
          className="transition-transform group-hover:translate-x-1"
        >
          →
        </span>
      </Link>
    </div>
  );
}
