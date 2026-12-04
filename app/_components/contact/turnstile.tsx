"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

/** Cloudflare Turnstile のうち、ここで使う分だけの型 */
type TurnstileApi = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      action?: string;
      language?: string;
      size?: "normal" | "flexible" | "compact";
      theme?: "light" | "dark" | "auto";
      callback?: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => boolean | void;
      "timeout-callback"?: () => void;
    },
  ) => string | undefined;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise: Promise<TurnstileApi> | null = null;

/** スクリプトはページ内で 1 回だけ読み込む */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error("turnstile unavailable"));
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      reject(new Error("turnstile script failed"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

export type TurnstileHandle = {
  /** トークンは 1 回しか使えないため、送信に失敗したら作り直す */
  reset: () => void;
};

type Props = {
  siteKey: string;
  action: string;
  /** 検証が済んだらトークン、期限切れ・エラーのときは null */
  onToken: (token: string | null) => void;
  /** スクリプトを読み込めなかったとき */
  onLoadError: () => void;
  ref?: Ref<TurnstileHandle>;
};

export function Turnstile({
  siteKey,
  action,
  onToken,
  onLoadError,
  ref,
}: Props) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  // コールバックは最新のものを呼ぶ（ウィジェットは作り直さない）
  const callbacks = useRef({ onToken, onLoadError });
  useEffect(() => {
    callbacks.current = { onToken, onLoadError };
  });

  useImperativeHandle(ref, () => ({
    reset: () => {
      callbacks.current.onToken(null);
      if (widgetId.current && window.turnstile)
        window.turnstile.reset(widgetId.current);
    },
  }));

  useEffect(() => {
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !container.current) return;
        widgetId.current = api.render(container.current, {
          sitekey: siteKey,
          action,
          language: "ja",
          size: "flexible",
          theme: "light",
          callback: (token) => callbacks.current.onToken(token),
          "expired-callback": () => callbacks.current.onToken(null),
          "timeout-callback": () => callbacks.current.onToken(null),
          "error-callback": () => {
            callbacks.current.onToken(null);
          },
        });
      })
      .catch(() => {
        if (!cancelled) callbacks.current.onLoadError();
      });
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile)
        window.turnstile.remove(widgetId.current);
      widgetId.current = undefined;
    };
  }, [siteKey, action]);

  return <div ref={container} className="min-h-[65px] max-w-[22rem]" />;
}
