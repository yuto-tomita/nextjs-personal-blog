"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";

export function Header() {
  const [open, setOpen] = useState(false);

  // メニューを開いている間は Esc で閉じられるようにする
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="text-base font-bold tracking-[0.02em] whitespace-nowrap"
        >
          {site.brand}
        </Link>

        {/* PC: 横並びのリンク */}
        <nav aria-label="メインナビゲーション" className="hidden md:block">
          <ul className="flex items-center gap-10 text-sm font-bold">
            {site.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sub transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* スマホ: ハンバーガーボタン */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "メニューを閉じる" : "メニューを開く"}
          onClick={() => setOpen((value) => !value)}
          className="-mr-2 flex size-11 flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span
            aria-hidden
            className={`h-0.5 w-6 bg-ink transition-transform ${
              open ? "translate-y-2 rotate-45" : ""
            }`}
          />
          <span
            aria-hidden
            className={`h-0.5 w-6 bg-ink transition-opacity ${
              open ? "opacity-0" : ""
            }`}
          />
          <span
            aria-hidden
            className={`h-0.5 w-6 bg-ink transition-transform ${
              open ? "-translate-y-2 -rotate-45" : ""
            }`}
          />
        </button>
      </div>

      {/* スマホ: 開いたときのメニュー */}
      <nav
        id="mobile-menu"
        aria-label="メインナビゲーション"
        hidden={!open}
        className="border-t border-line bg-paper md:hidden"
      >
        <ul className="container-x py-2">
          {site.nav.map((item) => (
            <li
              key={item.href}
              className="border-b border-line last:border-b-0"
            >
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between py-4 text-base font-bold"
              >
                {item.label}
                <span aria-hidden className="text-sub">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
