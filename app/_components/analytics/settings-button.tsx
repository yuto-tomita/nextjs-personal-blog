"use client";

import { OPEN_CONSENT_EVENT } from "./analytics";

/** フッターから同意の設定を開き直すボタン（測定 ID があるときだけ置く） */
export function AnalyticsSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT_EVENT))}
      className="underline underline-offset-4 hover:text-sub"
    >
      アクセス解析の設定
    </button>
  );
}
