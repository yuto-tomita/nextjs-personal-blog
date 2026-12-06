"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { trackLead } from "@/lib/analytics";
import { sendInquiry } from "./actions";
import { inquiryTypes, type ContactState } from "./schema";
import { SELECT_INQUIRY_EVENT } from "./package-cta";

const initialState: ContactState = { status: "idle", attempt: 0 };

/** ボット対策の欄（website）が空のまま送られたか。サーバーと同じく改行をつぶして前後の空白を除いてから見る */
export function isCleanSubmit(form: HTMLFormElement) {
  const value = new FormData(form).get("website");
  return !(typeof value === "string" && value.replace(/[\r\n]+/g, " ").trim());
}

/**
 * 送信成功の計測（generate_lead）を送ってよいか。
 * 画面から人が送った回（ボット対策の欄が空）で、その回の結果が成功のときだけ、1 回に限る。
 */
export function shouldTrackLead(
  state: ContactState,
  cleanAttempt: number | null,
  trackedAttempt: number | null,
) {
  return (
    state.status === "success" &&
    cleanAttempt === state.attempt &&
    trackedAttempt !== state.attempt
  );
}

const fieldClass =
  "mt-2 w-full rounded-lg border border-line bg-paper px-4 py-3 text-base outline-none transition-colors focus:border-ink aria-[invalid=true]:border-red-700";

function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-bold">
        {label}
        <span className="text-xs font-normal text-sub">
          {required ? "必須" : "任意"}
        </span>
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    sendInquiry,
    initialState,
  );
  const submittedErrors = state.errors ?? {};
  const values = state.values ?? {};
  // 「ご相談の種類」は入力し直しても消えないよう、フォームの外で持つ
  const [type, setType] = useState("");
  // 種類を選び直したら、前回の「選んでください」エラーは消す
  const errors = type
    ? { ...submittedErrors, type: undefined }
    : submittedErrors;

  // 計測: この画面から人が送った回の番号と、計測済みの回の番号
  const cleanAttempt = useRef<number | null>(null);
  const trackedAttempt = useRef<number | null>(null);
  useEffect(() => {
    if (shouldTrackLead(state, cleanAttempt.current, trackedAttempt.current)) {
      trackedAttempt.current = state.attempt;
      trackLead();
    }
  }, [state]);

  useEffect(() => {
    const select = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (inquiryTypes.includes(detail)) setType(detail);
    };
    window.addEventListener(SELECT_INQUIRY_EVENT, select);
    return () => window.removeEventListener(SELECT_INQUIRY_EVENT, select);
  }, []);
  const invalid = (key: keyof typeof errors) =>
    errors[key]
      ? { "aria-invalid": true, "aria-describedby": `${key}-error` }
      : {};

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="rounded-lg border border-line bg-card p-6 md:p-10"
      >
        <p className="text-lg font-bold">ご相談を受け付けました。</p>
        <p className="mt-4 text-body leading-[1.9] text-sub">
          内容を確認のうえ、ご入力いただいたメールアドレスにご連絡します。
        </p>
      </div>
    );
  }

  return (
    // 送信後に React がフォームを空にするため、送信ごとに描き直して入力値を戻す
    <form
      key={state.attempt}
      action={formAction}
      onSubmit={(event) => {
        // 送信の可否はサーバーが決める。ここでは計測してよい送信かを控えるだけ
        cleanAttempt.current = isCleanSubmit(event.currentTarget)
          ? state.attempt + 1
          : null;
      }}
      noValidate
      className="grid gap-6 rounded-lg border border-line bg-card p-6 md:p-10"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Field id="name" label="お名前" required error={errors.name}>
          <input
            id="name"
            name="name"
            defaultValue={values.name}
            autoComplete="name"
            maxLength={100}
            required
            className={fieldClass}
            {...invalid("name")}
          />
        </Field>
        <Field id="company" label="会社名" error={errors.company}>
          <input
            id="company"
            name="company"
            defaultValue={values.company}
            autoComplete="organization"
            maxLength={100}
            className={fieldClass}
            {...invalid("company")}
          />
        </Field>
      </div>
      <Field id="email" label="メールアドレス" required error={errors.email}>
        <input
          id="email"
          name="email"
          defaultValue={values.email}
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          className={fieldClass}
          {...invalid("email")}
        />
      </Field>
      <Field id="type" label="ご相談の種類" required error={errors.type}>
        <select
          id="type"
          name="type"
          required
          value={type}
          onChange={(event) => setType(event.target.value)}
          className={fieldClass}
          {...invalid("type")}
        >
          <option value="" disabled>
            選択してください
          </option>
          {inquiryTypes.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </Field>
      <Field id="message" label="ご相談内容" required error={errors.message}>
        <textarea
          id="message"
          name="message"
          defaultValue={values.message}
          rows={8}
          maxLength={5000}
          required
          placeholder="現在の状況や、やりたいこと・お困りごとをご記入ください。ご予算や希望時期が決まっていれば、あわせてお書きください。"
          className={fieldClass}
          {...invalid("message")}
        />
      </Field>

      {/* ボット対策の欄。画面にも読み上げにも出さない */}
      <div aria-hidden className="hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === "limited" && (
        <p role="alert" className="text-sm text-red-700">
          短時間に続けて送信されたため、受け付けを一時的に止めています。1
          時間ほどおいて、もう一度お試しください。
        </p>
      )}

      {state.status === "error" && (
        <p role="alert" className="text-sm text-red-700">
          送信できませんでした。時間をおいて、もう一度お試しください。
        </p>
      )}

      <div>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 items-center gap-4 rounded-full border border-ink bg-ink px-8 text-sm font-bold text-paper transition-colors hover:bg-transparent hover:text-ink disabled:opacity-50"
        >
          {pending ? "送信しています…" : "この内容で相談する"}
          <span aria-hidden>→</span>
        </button>
      </div>
    </form>
  );
}
