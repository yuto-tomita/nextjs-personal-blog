import Link from "next/link";
import type { Work } from "@/lib/works";

export function WorkList({ works }: { works: Work[] }) {
  return (
    <ul className="grid gap-3">
      {works.map((work) => (
        <li key={work.slug}>
          <Link
            href={`/works/${work.slug}`}
            className="group grid gap-3 rounded-lg border border-line bg-card p-6 transition-colors hover:border-ink md:grid-cols-[11rem_1fr_auto] md:items-center md:gap-8 md:p-8"
          >
            <span className="text-sm text-sub tabular-nums">{work.period}</span>
            <span>
              <span className="block text-base leading-relaxed font-bold md:text-lg">
                {work.title}
              </span>
              <span className="mt-3 flex flex-wrap gap-2">
                {work.isSideJob && (
                  <span className="rounded-full bg-ink px-3 py-0.5 text-xs text-paper">
                    副業
                  </span>
                )}
                {work.tags.slice(0, 6).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line px-3 py-0.5 text-xs text-sub"
                  >
                    {tag}
                  </span>
                ))}
              </span>
            </span>
            <span
              aria-hidden
              className="hidden size-10 items-center justify-center rounded-full border border-line transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-paper md:flex"
            >
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
