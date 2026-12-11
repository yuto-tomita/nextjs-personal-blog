import Link from "next/link";
import { caseStudies } from "@/lib/case-studies";
import { offerById } from "@/lib/pricing";

/** 主な実績 3 件。課題 → やったこと → 結果 の順に並べる */
export function CaseStudyList() {
  return (
    <ol className="grid gap-3 lg:grid-cols-3">
      {caseStudies.map((item, index) => (
        <li
          key={item.id}
          className="flex flex-col rounded-lg border border-line bg-card p-6 md:p-8"
        >
          <p className="text-label font-bold text-sub tabular-nums">
            CASE {String(index + 1).padStart(2, "0")}
          </p>
          <h3 className="mt-3 text-lg leading-snug font-bold md:text-xl">
            {item.title}
          </h3>
          <p className="mt-2 text-sm text-sub">{item.context}</p>

          <dl className="mt-6 grid gap-5 text-sm leading-[1.9]">
            <div>
              <dt className="font-bold">課題</dt>
              <dd className="mt-1">{item.challenge}</dd>
            </div>
            <div>
              <dt className="font-bold">やったこと</dt>
              <dd className="mt-1">{item.approach}</dd>
            </div>
            <div>
              <dt className="font-bold">結果</dt>
              {item.result ? (
                <dd className="mt-1">{item.result}</dd>
              ) : (
                <dd className="mt-1 rounded border border-dashed border-line px-3 py-2 text-sub">
                  結果を確認中
                </dd>
              )}
            </div>
          </dl>

          <div className="mt-auto pt-6">
            <p className="text-xs text-sub">
              つながるメニュー：
              {item.menus.map((id, i) => {
                const offer = offerById(id);
                return (
                  <span key={id}>
                    {i > 0 && "、"}
                    <a
                      href={`#${offer.anchor}`}
                      className="underline underline-offset-2 hover:text-ink"
                    >
                      {offer.name}
                    </a>
                  </span>
                );
              })}
            </p>
            {item.workSlug && (
              <Link
                href={`/works/${item.workSlug}`}
                className="mt-4 inline-block text-sm font-bold underline underline-offset-4"
              >
                詳しく見る →
              </Link>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
