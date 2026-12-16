import Link from "next/link";
import { site } from "@/lib/site";
import { isAnalyticsEnabled } from "@/lib/analytics";
import { AnalyticsSettingsButton } from "./analytics/settings-button";

export function Footer() {
  return (
    <footer className="tone-dark border-t border-line">
      <div className="container-x section-y">
        <div className="flex flex-col gap-12 md:flex-row md:justify-between">
          <div>
            <p className="text-2xl font-bold tracking-tight md:text-3xl">
              {site.name}
            </p>
            <p className="mt-3 text-sm text-sub">
              {site.jobTitle} / {site.nameJa}（屋号 {site.tradeName}）
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm">
            <p className="text-label font-bold tracking-[0.08em] text-sub uppercase">
              Menu
            </p>
            <p className="text-label font-bold tracking-[0.08em] text-sub uppercase">
              Social
            </p>
            <ul className="space-y-3">
              <li>
                <Link href="/" className="hover:text-sub">
                  Top
                </Link>
              </li>
              {site.nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-sub">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/guides" className="hover:text-sub">
                  Guides
                </Link>
              </li>
              <li>
                <Link href="/ai-use-cases" className="hover:text-sub">
                  AI Use Cases
                </Link>
              </li>
            </ul>
            <ul className="space-y-3">
              {site.sns.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-sub"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-8 text-xs text-sub md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.tradeName} / {site.name}
          </p>
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <Link
              href="/about"
              className="underline underline-offset-4 hover:text-sub"
            >
              運営者情報
            </Link>
            <Link
              href="/privacy"
              className="underline underline-offset-4 hover:text-sub"
            >
              プライバシーについて
            </Link>
            {isAnalyticsEnabled() && <AnalyticsSettingsButton />}
          </p>
        </div>
      </div>
    </footer>
  );
}
