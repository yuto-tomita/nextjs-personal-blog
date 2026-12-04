import type { ReactNode } from "react";

/** セクションの背景。白 → グレー → 暗色を交互に使い、区切りを余白と面で見せる */
export type Tone = "white" | "gray" | "dark";

const toneClass: Record<Tone, string> = {
  white: "bg-paper",
  gray: "bg-mist",
  dark: "tone-dark",
};

type HeadProps = {
  /** 通し番号（例: 01） */
  no?: string;
  /** 英字の小見出し（例: Service） */
  label: string;
  /** 日本語の見出し */
  title: string;
  lead?: ReactNode;
  /** ページの主見出しにするときは h1 */
  as?: "h1" | "h2";
};

/** 見出しの型は全ページでこれ 1 つ: 小ラベル → 見出し → リード文 */
export function SectionHead({
  no,
  label,
  title,
  lead,
  as: Heading = "h2",
}: HeadProps) {
  return (
    <header>
      <p className="flex gap-3 text-[13px] font-bold tracking-[0.08em] text-sub uppercase">
        {no && <span className="tabular-nums">{no}</span>}
        {label}
      </p>
      <Heading
        className={`mt-3 font-bold tracking-[0.04em] ${
          Heading === "h1"
            ? "text-[2rem] leading-tight md:text-5xl"
            : "text-[1.75rem] leading-snug md:text-4xl"
        }`}
      >
        {title}
      </Heading>
      {lead && (
        <p className="mt-5 max-w-[46rem] text-base leading-[1.9] md:text-lg">
          {lead}
        </p>
      )}
    </header>
  );
}

type SectionProps = Partial<HeadProps> & {
  tone?: Tone;
  id?: string;
  children?: ReactNode;
};

/** 全セクション共通の枠。上下余白・左端・見出しと本文の間隔をここで統一する */
export function Section({
  tone = "white",
  id,
  children,
  label,
  title,
  ...head
}: SectionProps) {
  return (
    <section id={id} className={`section-y scroll-mt-16 ${toneClass[tone]}`}>
      <div className="container-x">
        {label && title && (
          <SectionHead label={label} title={title} {...head} />
        )}
        {children && (
          <div className={label && title ? "mt-10 md:mt-14" : undefined}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}

/** 下層ページの冒頭。Section と同じ余白・見出しの型で h1 を置く */
export function PageHero({
  label,
  title,
  lead,
}: {
  label: string;
  title: string;
  lead?: ReactNode;
}) {
  return <Section label={label} title={title} lead={lead} as="h1" />;
}
