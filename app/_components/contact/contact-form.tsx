"use client";

import { useEffect, useRef, useState } from "react";
import {
  CONTACT_LIMITS,
  TURNSTILE_ACTION,
  validateContact,
  type ContactErrors,
  type ContactField,
  type ContactValues,
} from "@/lib/contact/validate";
import type { ContactResponseBody } from "@/functions/api/contact";
import { packages } from "@/lib/pricing";
import { Turnstile, type TurnstileHandle } from "./turnstile";

/** ビルド時に埋め込まれる公開値（秘密情報ではない） */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const FALLBACK_EMAIL = process.env.NEXT_PUBLIC_CONTACT_FALLBACK_EMAIL ?? "";

const FIELD_ORDER: ContactField[] = ["name", "email", "message"];

type Status =
  | "idle"
  | "submitting"
  | "success"
  /** 認証（Turnstile）がまだ済んでいない */
  | "needs-turnstile"
  /** 認証に失敗した */
  | "turnstile"
  /** 通信・設定・メール送信の失敗 */
  | "error";

const fieldClass =
  "mt-2 w-full rounded-lg border border-line bg-paper px-4 py-3 text-base outline-none transition-colors focus:border-ink aria-[invalid=true]:border-red-700";

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-bold">
        {label}
        <span className="text-xs font-normal text-sub">必須</span>
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-2 text-xs text-sub">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

function Fallback() {
  if (!FALLBACK_EMAIL) return null;
  return (
    <>
      {" "}
      お急ぎの場合は{" "}
      <a
        href={`mailto:${FALLBACK_EMAIL}`}
        className="font-bold underline underline-offset-4"
      >
        {FALLBACK_EMAIL}
      </a>{" "}
      へ直接ご連絡ください。
    </>
  );
}

export function ContactForm() {
  const [values, setValues] = useState<ContactValues>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [token, setToken] = useState<string | null>(null);
  const [turnstileFailed, setTurnstileFailed] = useState(false);

  // state の反映を待たずに 2 回目の送信を止めるためのフラグ
  const submitting = useRef(false);
  const turnstile = useRef<TurnstileHandle>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  // パッケージのカードから来たとき（/contact?plan=...）は本文の書き出しを入れておく
  useEffect(() => {
    const plan = new URLSearchParams(window.location.search).get("plan");
    if (!plan || !packages.some((item) => item.name === plan)) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL はブラウザでしか読めないため、表示後に 1 回だけ反映する
    setValues((current) =>
      current.message
        ? current
        : { ...current, message: `「${plan}」について相談したいです。\n` },
    );
  }, []);

  useEffect(() => {
    if (status === "success") doneRef.current?.focus();
  }, [status]);

  const focusFirstError = (found: ContactErrors) => {
    const first = FIELD_ORDER.find((key) => found[key]);
    if (first)
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const update = (key: ContactField, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting.current) return;

    const result = validateContact(values);
    if (!result.ok) {
      setErrors(result.errors);
      setStatus("idle");
      focusFirstError(result.errors);
      return;
    }
    if (!token) {
      setStatus("needs-turnstile");
      return;
    }

    submitting.current = true;
    setStatus("submitting");
    let next: Status = "error";
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...result.values, turnstileToken: token }),
      });
      const data = (await res
        .json()
        .catch(() => null)) as ContactResponseBody | null;
      if (res.ok && data?.ok) {
        next = "success";
      } else if (data && !data.ok && data.error === "invalid" && data.fields) {
        setErrors(data.fields);
        focusFirstError(data.fields);
        next = "idle";
      } else if (data && !data.ok && data.error === "turnstile") {
        next = "turnstile";
      }
    } catch {
      next = "error";
    } finally {
      submitting.current = false;
    }
    // トークンは 1 回しか使えないので、成功以外は認証をやり直す
    if (next !== "success") turnstile.current?.reset();
    setStatus(next);
  };

  if (status === "success") {
    return (
      <div
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className="rounded-lg border border-line bg-card p-6 outline-none md:p-10"
      >
        <p className="text-lg font-bold">ご相談を受け付けました。</p>
        <p className="mt-4 text-body leading-[1.9] text-sub">
          内容を確認のうえ、ご入力いただいたメールアドレスにご連絡します。
        </p>
      </div>
    );
  }

  const pending = status === "submitting";
  const describe = (key: ContactField, hasHint = false) =>
    errors[key]
      ? { "aria-invalid": true, "aria-describedby": `${key}-error` }
      : hasHint
        ? { "aria-describedby": `${key}-hint` }
        : {};

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      noValidate
      aria-busy={pending}
      className="grid gap-6 rounded-lg border border-line bg-card p-6 md:p-10"
    >
      <Field id="name" label="お名前" error={errors.name}>
        <input
          id="name"
          name="name"
          value={values.name}
          onChange={(event) => update("name", event.target.value)}
          autoComplete="name"
          maxLength={CONTACT_LIMITS.name}
          required
          className={fieldClass}
          {...describe("name")}
        />
      </Field>
      <Field id="email" label="メールアドレス" error={errors.email}>
        <input
          id="email"
          name="email"
          value={values.email}
          onChange={(event) => update("email", event.target.value)}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={CONTACT_LIMITS.email}
          required
          className={fieldClass}
          {...describe("email")}
        />
      </Field>
      <Field
        id="message"
        label="ご相談内容"
        error={errors.message}
        hint={`${values.message.length.toLocaleString()} / ${CONTACT_LIMITS.message.toLocaleString()} 文字`}
      >
        <textarea
          id="message"
          name="message"
          value={values.message}
          onChange={(event) => update("message", event.target.value)}
          rows={8}
          maxLength={CONTACT_LIMITS.message}
          required
          placeholder="現在の状況や、やりたいこと・お困りごとをご記入ください。ご予算や希望時期が決まっていれば、あわせてお書きください。"
          className={fieldClass}
          {...describe("message", true)}
        />
      </Field>

      {SITE_KEY && !turnstileFailed ? (
        <Turnstile
          ref={turnstile}
          siteKey={SITE_KEY}
          action={TURNSTILE_ACTION}
          onToken={(value) => {
            setToken(value);
            if (value)
              setStatus((current) =>
                current === "needs-turnstile" || current === "turnstile"
                  ? "idle"
                  : current,
              );
          }}
          onLoadError={() => setTurnstileFailed(true)}
        />
      ) : (
        <p role="alert" className="text-sm text-red-700">
          現在、フォームから送信できない状態です。時間をおいて、ページを再読み込みしてお試しください。
          <Fallback />
        </p>
      )}

      <div>
        {status === "needs-turnstile" && (
          <p role="alert" className="text-sm text-red-700">
            送信前の確認（スパム対策）が終わるまで、少しお待ちください。完了しない場合は、上の確認欄の表示に従ってください。
          </p>
        )}
        {status === "turnstile" && (
          <p role="alert" className="text-sm text-red-700">
            送信前の確認（スパム対策）を完了できませんでした。確認欄が完了してから、もう一度送信してください。
            <Fallback />
          </p>
        )}
        {status === "error" && (
          <p role="alert" className="text-sm text-red-700">
            送信できませんでした。入力内容はそのまま残っていますので、時間をおいてもう一度お試しください。
            <Fallback />
          </p>
        )}
      </div>

      <div>
        <button
          type="submit"
          disabled={pending || !SITE_KEY || turnstileFailed}
          className="inline-flex h-12 items-center gap-4 rounded-full border border-ink bg-ink px-8 text-sm font-bold text-paper transition-colors hover:bg-transparent hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "送信しています…" : "この内容で相談する"}
          <span aria-hidden>→</span>
        </button>
      </div>
    </form>
  );
}
