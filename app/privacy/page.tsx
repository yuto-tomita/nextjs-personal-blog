import { notFound } from "next/navigation";
import { Section } from "../_components/section";
import { AnalyticsSettingsButton } from "../_components/analytics/settings-button";
import { isAnalyticsEnabled } from "@/lib/analytics";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "アクセス解析について",
  description:
    "このサイトでの Google アナリティクスの使い方、Google に送る情報と送らない情報、同意の変更方法をご説明します。",
  path: "/privacy",
});

/** アクセス解析の説明。計測を使わない設定（測定 ID なし）のときはページごと出さない */
export default function PrivacyPage() {
  if (!isAnalyticsEnabled()) notFound();

  return (
    <Section label="Privacy" title="アクセス解析について" as="h1">
      <div className="markdown max-w-[56rem] rounded-lg border border-line bg-card p-6 md:p-12">
        <h2>使っているもの・目的</h2>
        <p>
          このサイトでは、Google LLC の「Google
          アナリティクス」を使っています。どのページがどれくらい見られているか、お問い合わせの送信が何件完了したかを把握し、サイトの改善に使います。広告の配信や、広告向けの機能（Google
          シグナル・広告のパーソナライズ）には使いません。
        </p>

        <h2>同意いただいた場合だけ動きます</h2>
        <p>
          初めて訪れたときに表示される案内で「同意する」を選んだ場合だけ、Google
          アナリティクスを読み込みます。「同意しない」を選んだ場合や、まだ選んでいない場合は読み込まず、Google
          への送信もしません。選択の内容は、お使いのブラウザ（localStorage）にだけ保存します。
        </p>

        <h2>Google に送る情報</h2>
        <ul>
          <li>
            表示したページの URL（パスだけ。URL
            の「?」以降や「#」以降は送りません）
          </li>
          <li>表示したページのタイトル</li>
          <li>
            どこから来たか（このサイト内ならページのパス、外部のサイトならドメインだけ）
          </li>
          <li>お問い合わせの送信が完了したこと</li>
          <li>
            ブラウザや端末の種類など、Google
            アナリティクスがページの表示とあわせて受け取る情報
          </li>
        </ul>
        <p>
          お名前・メールアドレス・会社名・ご相談内容など、お問い合わせフォームに入力された内容は送りません。計測のため、このサイトのドメインに
          Cookie（<code>_ga</code> で始まる名前）が保存されます。
        </p>
        <p>
          Google による情報の扱いは、
          <a
            href="https://policies.google.com/technologies/partner-sites?hl=ja"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google のサービスを使用するサイトやアプリから収集した情報の Google
            による使用
          </a>
          をご覧ください。
        </p>

        <h2>設定の変更</h2>
        <p>
          ページ下部（フッター）の「アクセス解析の設定」から、いつでも変更できます。「同意しない」に変えると、その時点で送信を止め（送信待ちのものも送りません）、このサイトの
          Google アナリティクスの Cookie
          を削除します。読み込み済みの計測用のプログラムを取り除くため、開いているページを再読み込みします（ほかのタブで開いているこのサイトのページも同じです）。
        </p>
        <p>
          <AnalyticsSettingsButton />
        </p>
      </div>
    </Section>
  );
}
