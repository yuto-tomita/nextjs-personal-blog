"use client";

import type { InquiryType } from "@/lib/inquiry";

/** フォームの「ご相談の種類」を選ばせるためのイベント名 */
export const SELECT_INQUIRY_EVENT = "inquiry:select";

/**
 * メニューのカードから、ご相談の種類を選んだ状態でフォームへ移動する。
 * ほかの入力欄には触れない。選んだ種類はフォームで変更・解除できる。
 */
export function PackageCta({
  type,
  label = "この内容で相談する",
}: {
  type: InquiryType;
  label?: string;
}) {
  return (
    <a
      href="#contact"
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent(SELECT_INQUIRY_EVENT, { detail: type }),
        )
      }
      className="group inline-flex h-12 items-center gap-4 rounded-full border border-ink px-6 text-sm font-bold transition-colors hover:bg-ink hover:text-paper"
    >
      {label}
      <span
        aria-hidden
        className="transition-transform group-hover:translate-x-1"
      >
        →
      </span>
    </a>
  );
}
