"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  isAnalyticsEnabled,
  readConsent,
  setConsent,
  setKnownPaths,
  startAnalytics,
  subscribeConsent,
  trackPageView,
  type Consent,
} from "@/lib/analytics";

/** フッターの「アクセス解析の設定」から、同意の案内を開き直すためのイベント名 */
export const OPEN_CONSENT_EVENT = "analytics:open-consent";

/** サーバーでの描画とハイドレーションの間は「まだ分からない」として何も出さない */
const UNKNOWN = "unknown";
type Snapshot = Consent | "unset" | typeof UNKNOWN;

function useConsent(): Snapshot {
  return useSyncExternalStore<Snapshot>(
    subscribeConsent,
    () => readConsent() ?? "unset",
    () => UNKNOWN,
  );
}

/**
 * 同意の案内とページ表示の計測。測定 ID が無いときは何も描かず、何も読み込まない。
 * knownPaths はサーバーで作った既知のページのパス（これ以外は固定値で送る）。
 */
export function Analytics({ knownPaths }: { knownPaths: string[] }) {
  if (!isAnalyticsEnabled()) return null;
  return <AnalyticsInner knownPaths={knownPaths} />;
}

function AnalyticsInner({ knownPaths }: { knownPaths: string[] }) {
  const consent = useConsent();
  const pathname = usePathname();
  const known = useMemo(() => new Set(knownPaths), [knownPaths]);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, show);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, show);
  }, []);

  // 同意済みのときだけタグを読み込み、ページの表示を記録する（パスが変わったときだけ）
  useEffect(() => {
    setKnownPaths(known);
    if (consent !== "granted") return;
    startAnalytics();
    trackPageView(pathname, known);
  }, [consent, pathname, known]);

  if (consent === UNKNOWN || (consent !== "unset" && !open)) return null;

  const choose = (value: Consent) => {
    setConsent(value);
    setOpen(false);
  };
  const buttonClass =
    "inline-flex h-11 flex-1 items-center justify-center rounded-full border border-ink px-6 text-sm font-bold transition-colors hover:bg-ink hover:text-paper sm:w-40 sm:flex-none";

  return (
    <section
      role="region"
      aria-labelledby="consent-title"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-[44rem] rounded-lg border border-line bg-paper p-5 shadow-lg md:p-6"
    >
      <h2 id="consent-title" className="text-sm font-bold">
        アクセス解析（Google アナリティクス）について
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-sub">
        ページの閲覧数とお問い合わせの完了数を把握し、サイトの改善に使います。同意いただいた場合だけ読み込み、お名前やご相談内容は送りません。
        <Link href="/privacy" className="underline underline-offset-4">
          詳しく
        </Link>
      </p>
      {consent !== "unset" && (
        <p className="mt-2 text-sm text-sub">
          現在の設定：{consent === "granted" ? "同意する" : "同意しない"}
        </p>
      )}
      <div className="mt-4 flex gap-3">
        <button
          type="button"
          className={buttonClass}
          onClick={() => choose("granted")}
        >
          同意する
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => choose("denied")}
        >
          同意しない
        </button>
      </div>
    </section>
  );
}
