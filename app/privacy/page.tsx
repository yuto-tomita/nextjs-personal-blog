import { Section } from "../_components/section";
import { AnalyticsSettingsButton } from "../_components/analytics/settings-button";
import { isAnalyticsEnabled } from "@/lib/analytics";
import { pageMetadata } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "プライバシーについて",
  description:
    "お問い合わせフォームで受け取る情報とその使い道、Google アナリティクスで送る情報と送らない情報、同意の変更方法をご説明します。",
  path: "/privacy",
});

/** 個人情報の扱い。アクセス解析の節は、計測を使う設定（測定 ID あり）のときだけ出す */
export default function PrivacyPage() {
  const analytics = isAnalyticsEnabled();

  return (
    <Section label="Privacy" title="プライバシーについて" as="h1">
      <div className="markdown max-w-[56rem] rounded-lg border border-line bg-card p-6 md:p-12">
        <p>
          このサイトは、{site.tradeName}（{site.nameJa}
          ）が運営しています。このページでは、お預かりする情報の扱いをご説明します。
        </p>

        <h2>お問い合わせフォームで受け取る情報</h2>
        <ul>
          <li>お名前</li>
          <li>会社名（任意）</li>
          <li>メールアドレス</li>
          <li>ご相談の種類（任意）</li>
          <li>ご相談内容</li>
        </ul>
        <p>
          いただいた情報は、ご相談への返信、お見積り、ご依頼に関するご連絡にだけ使います。送信された内容は、メール送信サービス（Resend,
          Inc. の
          Resend）を通じて運営者のメールアドレスに届きます。このサイト上には保存しません。
        </p>
        <p>
          また、短時間に大量の送信がされるのを防ぐため、送信元の IP
          アドレスごとに直近 1
          時間の送信回数を数えています。この記録はサーバーのメモリ上にだけ置き、ファイルやデータベースには保存しません（サーバーの再起動などで消えます）。ほかの目的には使いません。
        </p>
        <p>
          法令に基づく場合を除き、ご本人の同意なく第三者に提供することはありません。お預かりした情報の確認・削除をご希望の場合は、お問い合わせフォームからご連絡ください。
        </p>

        {analytics && <AnalyticsSection />}
      </div>
    </Section>
  );
}

/** Google アナリティクスの説明 */
function AnalyticsSection() {
  return (
    <>
      <h2>アクセス解析（Google アナリティクス）</h2>
      <h3>使っているもの・目的</h3>
      <p>
        このサイトでは、Google LLC の「Google
        アナリティクス」を使っています。どのページがどれくらい見られているか、お問い合わせの送信が何件完了したかを把握し、サイトの改善に使います。広告の配信や、広告向けの機能（Google
        シグナル・広告のパーソナライズ）には使いません。
      </p>

      <h3>同意いただいた場合だけ動きます</h3>
      <p>
        初めて訪れたときに表示される案内で「同意する」を選んだ場合だけ、Google
        アナリティクスを読み込みます。「同意しない」を選んだ場合や、まだ選んでいない場合は読み込まず、Google
        への送信もしません。選択の内容は、お使いのブラウザ（localStorage）にだけ保存します。
      </p>

      <h3>Google に送る情報</h3>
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

      <h3>設定の変更</h3>
      <p>
        ページ下部（フッター）の「アクセス解析の設定」から、いつでも変更できます。「同意しない」に変えると、その時点で送信を止め（送信待ちのものも送りません）、このサイトの
        Google アナリティクスの Cookie
        を削除します。計測用のプログラムを読み込み済みのページは、それを取り除くために再読み込みします（ほかのタブで開いているこのサイトのページも同じです）。
      </p>
      <p>
        <AnalyticsSettingsButton />
      </p>
    </>
  );
}
