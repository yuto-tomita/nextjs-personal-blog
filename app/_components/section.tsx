import type { ReactNode } from "react";

type Props = {
  /** 英字の見出し（例: Service） */
  label: string;
  /** 日本語の小見出し */
  caption?: string;
  children: ReactNode;
  id?: string;
};

export function Section({ label, caption, children, id }: Props) {
  return (
    <section id={id} className="container-x pt-24 md:pt-36">
      <div className="grid gap-10 md:grid-cols-12 md:gap-8">
        <header className="md:col-span-3">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            {label}
          </h2>
          {caption && <p className="mt-3 text-sm text-sub">{caption}</p>}
        </header>
        <div className="md:col-span-9">{children}</div>
      </div>
    </section>
  );
}

export function PageHero({
  label,
  title,
  lead,
}: {
  label: string;
  title: string;
  lead?: string;
}) {
  return (
    <section className="container-x pt-20 md:pt-32">
      <p className="text-xs tracking-[0.25em] text-sub uppercase">{label}</p>
      <h1 className="mt-6 text-4xl leading-tight font-bold tracking-tight md:text-6xl">
        {title}
      </h1>
      {lead && (
        <p className="mt-8 max-w-2xl text-[15px] leading-loose text-sub">
          {lead}
        </p>
      )}
    </section>
  );
}
