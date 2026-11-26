import Link from "next/link";
import type { Work } from "@/lib/works";

export function WorkList({ works }: { works: Work[] }) {
  return (
    <ul className="border-t border-ink">
      {works.map((work) => (
        <li key={work.slug} className="border-b border-line">
          <Link
            href={`/works/${work.slug}`}
            className="group grid gap-3 py-8 md:grid-cols-[10rem_1fr_auto] md:items-start md:gap-8"
          >
            <span className="text-sm text-sub tabular-nums">{work.period}</span>
            <span>
              <span className="block text-base leading-relaxed font-bold group-hover:underline group-hover:underline-offset-4 md:text-lg">
                {work.title}
              </span>
              <span className="mt-4 flex flex-wrap gap-2">
                {work.isSideJob && (
                  <span className="rounded-full bg-ink px-3 py-1 text-xs text-paper">
                    副業
                  </span>
                )}
                {work.tags.slice(0, 6).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-line px-3 py-1 text-xs text-sub"
                  >
                    {tag}
                  </span>
                ))}
              </span>
            </span>
            <span
              aria-hidden
              className="hidden text-xl transition-transform group-hover:translate-x-1 md:block"
            >
              →
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
