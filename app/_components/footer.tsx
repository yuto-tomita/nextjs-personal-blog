import Link from "next/link";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-32 bg-ink text-paper">
      <div className="container-x py-16 md:py-20">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">
          <div>
            <p className="text-2xl font-bold tracking-tight md:text-3xl">
              {site.name}
            </p>
            <p className="mt-3 text-sm text-paper/60">
              Frontend Engineering / {site.nameJa}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm">
            <p className="text-xs tracking-[0.2em] text-paper/50 uppercase">
              Menu
            </p>
            <p className="text-xs tracking-[0.2em] text-paper/50 uppercase">
              Social
            </p>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="hover:text-paper/60">
                  Top
                </Link>
              </li>
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-paper/60">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="space-y-3">
              {site.sns.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-paper/60"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-16 border-t border-paper/15 pt-8 text-xs text-paper/50">
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}
