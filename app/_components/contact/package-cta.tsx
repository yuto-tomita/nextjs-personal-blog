"use client";

/** フォームの「ご相談の種類」を選ばせるためのイベント名 */
export const SELECT_INQUIRY_EVENT = "inquiry:select";

/** パッケージのカードから、種類を選んだ状態でフォームへ移動する */
export function PackageCta({ type }: { type: string }) {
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
      このパッケージを相談する
      <span
        aria-hidden
        className="transition-transform group-hover:translate-x-1"
      >
        →
      </span>
    </a>
  );
}
