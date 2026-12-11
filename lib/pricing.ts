/**
 * 提供メニュー（料金の目安）・FAQ のデータ。
 *
 * 2026-12 リニューアル: 「Devanect サイトリニューアル案」（2026-12-10）の価格表をもとに、
 * 主役（AI 導入・既存システムの改善）→ 積み上げ（月額の保守）→ 入口（LP・Web サイト・技術相談）の順に並べ替えた。
 * 新しく加えたメニューの説明文・含まれるものは Claude の下書きで、公開前に冨田さんが確認・修正する。
 * 新メニューの期間は決めていないため載せていない。返信までの日数・支払い条件・契約形態等の取引条件も載せていない。
 */

import type { InquiryType } from "./inquiry";

/** メニューの段。core: 主役 / recurring: 積み上げ（月額）/ entry: 入口 */
export type Tier = "core" | "recurring" | "entry";

/** 画面に出す段の名前 */
export const tierLabels: Record<Tier, string> = {
  core: "主なサービス",
  recurring: "導入後の運用",
  entry: "小さく始める",
};

/**
 * 個別に頼めるメニュー（料金の目安）の正本。画面・/llms.txt・構造化データ・提供サービスからのリンクは、すべてここから作る。
 * 料金を決めていないメニュー（個別見積もり）は、期間・目安を持たず、数字を入れない。
 */
export type Offer = {
  id: string;
  tier: Tier;
  /** ページ内リンクの id（旧リンク #homepage・#offer-system もここで受ける） */
  anchor: string;
  label: string;
  name: string;
  /** 名前を補う短い説明（旧名称との対応など） */
  subtitle?: string;
  /** フォームで選ぶ「ご相談の種類」 */
  inquiryType: InquiryType;
  /** 「¥6万〜」など。料金を決めていないものは「個別見積もり」 */
  price: string;
  /** 価格の種類（「モニター価格」など）。あるときだけ価格の前に表示する */
  priceLabel?: string;
  period?: string;
  /** 料金の目安の前提（ページ数・範囲など） */
  note?: string;
  /** 個別見積もりの決め方 */
  estimate?: string;
  summary: string;
  /** 架空の依頼例（実在の実績ではない） */
  examples?: readonly { label: string; body: string }[];
  includesLabel?: string;
  includes: readonly string[];
  /** こんな方に（状況 → 何を頼みたい人か、を 1 文で） */
  forWhom: string;
  /** この料金に含まれず、別途ご相談になるもの（あるときだけ） */
  separately?: string;
};

export const offers: readonly Offer[] = [
  {
    id: "ai",
    tier: "core",
    anchor: "offer-ai",
    label: "AI Automation PoC",
    name: "AI 業務自動化の試作（PoC）",
    inquiryType: "AI 業務自動化",
    price: "¥30万〜",
    period: "2〜4週間",
    note: "生成 AI・AI エージェント・スプレッドシート連携",
    summary:
      "業務の流れをお聞きして、生成 AI やスプレッドシートで自動化できる工程を整理し、実際に動く形で試作します。試作で終わらせず、毎日使う形にするための進め方までご提案します。",
    includes: [
      "業務フローのヒアリングと工程の整理",
      "自動化する範囲・人が確認する範囲のご提案",
      "生成 AI・Slack・スプレッドシート等を使った試作",
      "試作の効果の確認",
      "本導入に進む場合の進め方・お見積り",
    ],
    forWhom:
      "同じ作業を毎日・毎週くり返していて、まず小さく自動化できるかを試したい方に。",
  },
  {
    id: "ai-search",
    tier: "core",
    anchor: "offer-ai-search",
    label: "AI Document Search",
    name: "社内文書の AI 検索の本導入",
    inquiryType: "社内文書の AI 検索",
    price: "¥80万〜",
    note: "対象の文書の量・種類によって変わります",
    summary:
      "社内の規程やマニュアルを、生成 AI に質問して探せる仕組みを導入します。回答の根拠になった文書を画面で確かめられる形にし、社内で毎日使えるところまで整えます。",
    includes: [
      "対象の文書・使う人・使う場面の整理",
      "既存の生成 AI サービスを使った検索・回答の仕組みの構築",
      "回答の根拠になった文書（出典）の表示",
      "業務に詳しい方と作る確認表での、回答の品質の確認",
      "社内で使い始めるまでのサポート",
    ],
    forWhom:
      "社内の規程やマニュアルを探す時間や、同じ問い合わせへの対応を減らしたい方に。",
  },
  {
    id: "diagnosis",
    tier: "core",
    anchor: "offer-diagnosis",
    label: "System Diagnosis",
    name: "既存システムの現状診断レポート",
    inquiryType: "既存システムの現状診断",
    price: "¥10万",
    summary:
      "担当者がいなくなった、改修が怖いといった既存システムのコードと構成を調べ、問題点と、直す順番をレポートにまとめます。",
    includes: [
      "ソースコードと構成の調査",
      "古くなったライブラリやセキュリティ上の問題の洗い出し",
      "改修・モダン化の進め方と概算のご提案",
      "オンラインでのレポートのご説明",
    ],
    forWhom:
      "jQuery・PHP・Vue 2 のまま誰も触れなくなったシステムを、どこから直すべきか知りたい方に。",
  },
  {
    id: "modernization",
    tier: "core",
    // 旧「既存 Web システムの機能追加・改修」へのリンク（/#offer-system）もここに着く
    anchor: "offer-system",
    label: "Modernization",
    name: "既存システムの改修・モダン化",
    inquiryType: "既存システムの改修・モダン化",
    price: "個別見積もり",
    estimate: "現状診断の結果と、改修したい範囲をもとにお見積りします。",
    summary:
      "jQuery やテンプレートエンジン、Vue 2 などで作られた画面を、今の動きを保ったまま段階的に新しい構成へ置き換えます。機能の追加・改修もあわせてお引き受けします。",
    includes: [
      "改修・移行の計画づくり",
      "システムを止めずに進める段階的な置き換え",
      "テストの追加",
      "動作の確認",
    ],
    forWhom:
      "古くなったシステムを止めずに、少しずつ新しくしたい・直したい方に。",
  },
  {
    id: "maintenance",
    tier: "recurring",
    anchor: "offer-maintenance",
    label: "Maintenance",
    name: "月額の保守・改善",
    inquiryType: "月額の保守・改善",
    price: "月 ¥3万〜",
    summary:
      "作ったシステムや今お使いのシステムの不具合対応、ライブラリの更新、小さな改善を月額でお引き受けします。ご連絡はメールやチャットで受け付けます。",
    includes: [
      "不具合の調査・修正",
      "ライブラリ・依存関係の更新",
      "小さな改善・文言の修正",
      "作業内容のご報告",
    ],
    forWhom:
      "社内に担当者がいなくても、作ったシステムを安心して使い続けたい方に。",
  },
  {
    id: "lp",
    tier: "entry",
    anchor: "offer-lp",
    label: "LP Production",
    name: "LP 制作・更新",
    inquiryType: "LP 制作・更新",
    price: "¥15万〜",
    period: "2〜3週間",
    note: "1ページ・原稿や素材をご支給いただく場合",
    summary:
      "LP・サービス紹介ページの新規制作と、公開後の更新をお引き受けします。表示確認用のプレビューをお渡しし、ご確認いただいてから公開します。",
    includes: [
      "構成・掲載内容のご相談",
      "スマートフォン対応のコーディング",
      "Google Analytics 4・Google Tag Manager の計測設定",
      "確認用プレビューでの事前確認",
      "公開作業",
    ],
    forWhom:
      "広告やキャンペーン用の LP を早く公開したく、公開後の修正や計測まで任せたい方に。",
  },
  {
    id: "website",
    tier: "entry",
    anchor: "homepage",
    label: "Website",
    name: "Web サイト制作",
    subtitle: "会社・店舗のホームページの新規制作・改修",
    inquiryType: "ホームページ制作・改修",
    price: "¥6万〜",
    priceLabel: "モニター価格（先着 3 社）",
    period: "1〜2か月",
    note: "2〜3ページ程度",
    estimate: "ページ数や機能によって、個別にお見積りします。",
    summary:
      "会社や店舗の顔になるホームページを、新規制作・既存サイトの改修のどちらでもお引き受けします。",
    examples: [
      {
        label: "新規",
        body: "会社のトップページ・事業紹介・お問い合わせのページを新しく作る。",
      },
      {
        label: "改修",
        body: "古い会社サイトのスマホ表示やお問い合わせまでの導線を見直し、公開時に指定のメールアドレスへお問い合わせが届くかを確認する。",
      },
    ],
    includes: [
      "デザイン",
      "スマートフォン対応",
      "WordPress を含む公開環境のご相談",
      "基本的な SEO の設定（ページのタイトル・説明文・見出し）",
      "お問い合わせフォーム 1 つの入力チェックと迷惑送信対策",
      "公開時のテスト送信と、指定先での受信の確認",
    ],
    forWhom:
      "会社や店舗のホームページが無い・古くなっていて、新しく作るか見直したい方に。",
    separately:
      "予約・見積もりの受付の仕組みや、外部サービスとの連携はこの料金に含みません。内容をお伺いして別途お見積りします。",
  },
  {
    id: "consult",
    tier: "entry",
    anchor: "offer-consult",
    label: "Tech Consultation",
    name: "技術相談（オンライン 60 分）",
    inquiryType: "技術相談（オンライン 60 分）",
    price: "¥15,000",
    summary:
      "技術選定や進め方、今のシステムの困りごとを、オンラインで 60 分ご相談いただけます。事前にご相談の内容をお送りいただき、準備したうえでお答えします。",
    includes: [
      "事前にいただいたご質問の確認",
      "オンライン会議での 60 分のご相談",
      "お話しした内容のまとめ（メール）",
    ],
    forWhom: "作り始める前に、技術的な方針や進め方について意見を聞きたい方に。",
  },
];

/** 画面の一覧や /llms.txt に出す価格（「モニター価格 ¥6万〜」など） */
export function displayPrice(offer: Offer) {
  return offer.priceLabel ? `${offer.priceLabel} ${offer.price}` : offer.price;
}

/** id からメニューを引く（提供サービスのリンク用。存在しない id はビルド時にエラーにする） */
export function offerById(id: string): Offer {
  const offer = offers.find((item) => item.id === id);
  if (!offer)
    throw new Error(`lib/pricing.ts に id "${id}" のメニューがありません`);
  return offer;
}

export const faqs: readonly { q: string; a: string }[] = [
  {
    q: "対応できる曜日・時間帯を教えてください。",
    a: "事前に日程を調整したうえで、平日・祝日の 10:00〜24:00 に対応しています。",
  },
  {
    q: "要件がまだ固まっていなくても相談できますか？",
    a: "はい。目的や現在の状況をお伺いし、対応範囲や進め方を整理するところからご一緒します。",
  },
  {
    q: "他社が作ったシステムの修正や、調査だけでもお願いできますか？",
    a: "はい。既存システムの現状診断として、調査とレポートだけでもお引き受けします。修正は、診断の結果をもとに改修・モダン化や月額の保守でお引き受けします。",
  },
  {
    q: "進み具合はどうやって確認できますか？",
    a: "開発に着手する前に実作業ベースに細分化を行い、制作進行が追えるように工程管理ボードを共有いたします。",
  },
  {
    q: "料金はどのように決まりますか？",
    a: "掲載している金額は目安です。ご依頼内容をお伺いしたうえで、対応範囲と金額をご提案し、合意してから着手します。",
  },
  {
    q: "試作（PoC）のあと、本番で使うところまでお願いできますか？",
    a: "はい。試作で効果を確かめたあと、社内で毎日使える形にする本導入と、導入後の月額の保守まで、同じ担当者がお引き受けします。",
  },
  {
    q: "AI を使った自動化は、どんな業務に向いていますか？",
    a: "依頼の受付や定型的な制作・更新、データの集計など、ルールに沿って繰り返し発生する業務が向いています。どこまでを自動化し、どこを人が確認するかを一緒に設計します。",
  },
];
