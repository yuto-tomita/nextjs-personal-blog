/**
 * 検索エンジン・AI 向けの構造化データ（JSON-LD / schema.org）。
 * 画面に出している内容だけを書く（画面と違う内容を書くと、検索エンジンから不正とみなされる）。
 */
import { site } from "./site";
import { servicePath, services, stack, type Service } from "./services";
import { faqs, offers } from "./pricing";
import type { Work } from "./works";
import type { Guide } from "./guides";

const PERSON_ID = `${site.url}/#person`;
const WEBSITE_ID = `${site.url}/#website`;
const BUSINESS_ID = `${site.url}/#business`;

/** <script type="application/ld+json"> に入れる文字列。"<" をエスケープして script の途中終了を防ぐ */
export function toJsonLd(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/** "2026-12-06" → "2026-12-06T00:00:00+09:00"（Google はタイムゾーン付きの日時を推奨） */
function jstDate(date: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? `${date}T00:00:00+09:00` : date;
}

/** "¥15万〜" / "月 ¥5万〜" → 150000 / 50000（円） */
function minPriceYen(price: string) {
  const match = price.match(/¥\s*([\d.]+)\s*万/);
  return match ? Math.round(Number(match[1]) * 10_000) : undefined;
}

function person() {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: site.nameJa,
    alternateName: site.name,
    url: site.url,
    // 顔写真は検索結果に出さない方針のため、人物の画像（image）は載せない
    jobTitle: site.jobTitle,
    description: site.description,
    knowsAbout: stack.flatMap((group) =>
      group.items.map((item) => item.replace(/（.*）/, "")),
    ),
    sameAs: site.sns.map((item) => item.href),
  };
}

/** 全ページ共通: 人物とサイト */
export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      person(),
      {
        // 屋号。フッターとプロフィールに出している表記と同じ
        "@type": "Organization",
        "@id": BUSINESS_ID,
        name: site.tradeName,
        url: site.url,
        founder: { "@id": PERSON_ID },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: site.url,
        // サイト名は og:site_name・title の末尾と同じ表記にそろえる（Google のサイト名の推奨）
        name: site.name,
        alternateName: [site.nameJa, site.tradeName],
        description: site.description,
        inLanguage: "ja",
        publisher: { "@id": PERSON_ID },
      },
    ],
  };
}

/** 分野の詳細ページの URL（絶対 URL） */
function serviceUrl(service: Service) {
  return `${site.url}${servicePath(service)}`;
}

/**
 * 提供サービス 1 分野。@id は slug から作る（並び順の no は変わりうるので使わない）。
 * トップと詳細ページで同じ @id を使い、同じサービスとして扱わせる。
 */
function serviceNode(service: Service) {
  return {
    "@type": "Service",
    "@id": `${serviceUrl(service)}#service`,
    name: service.titleJa,
    description: service.summary,
    provider: { "@id": PERSON_ID },
    areaServed: { "@type": "Country", name: "日本" },
    url: serviceUrl(service),
  };
}

/** 分野の詳細ページ: サービス・分野別のよくある質問・パンくず（トップ → 分野） */
export function serviceGraph(service: Service) {
  const url = serviceUrl(service);
  return {
    "@context": "https://schema.org",
    "@graph": [
      serviceNode(service),
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: service.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "トップ", item: site.url },
          {
            "@type": "ListItem",
            position: 2,
            name: service.titleJa,
            item: url,
          },
        ],
      },
    ],
  };
}

/** トップ: 提供サービス・パッケージ（料金の目安）・よくある質問 */
export function homeGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...services.map(serviceNode),
      {
        "@type": "OfferCatalog",
        "@id": `${site.url}/#packages`,
        name: "メニューと料金の目安",
        url: `${site.url}/#pricing`,
        itemListElement: offers.map((item) => {
          const min = minPriceYen(item.price);
          return {
            "@type": "Offer",
            name: item.name,
            description: item.summary,
            url: `${site.url}/#${item.anchor}`,
            offeredBy: { "@id": PERSON_ID },
            ...(min !== undefined && {
              priceSpecification: {
                "@type": "PriceSpecification",
                ...(item.priceLabel && { name: item.priceLabel }),
                priceCurrency: "JPY",
                minPrice: min,
                ...(item.price.startsWith("月") && { unitText: "MONTH" }),
              },
            }),
          };
        }),
      },
      {
        "@type": "FAQPage",
        "@id": `${site.url}/#faq`,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      },
    ],
  };
}

/** 実績詳細: 実績そのものと、パンくず（実績一覧はトップの一部で別ページがないため、トップ → 実績の 2 段） */
export function workGraph(work: Work) {
  const url = `${site.url}/works/${work.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name: work.title,
        headline: work.title,
        description: work.summary,
        url,
        inLanguage: "ja",
        keywords: work.tags.join(", "),
        creator: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "トップ", item: site.url },
          { "@type": "ListItem", position: 2, name: work.title, item: url },
        ],
      },
    ],
  };
}

/** ガイド記事: 記事そのもの（著者・公開日）と、パンくず（トップ → ガイド一覧 → 記事） */
export function guideGraph(guide: Guide) {
  const url = `${site.url}/guides/${guide.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: guide.title,
        description: guide.description,
        url,
        mainEntityOfPage: url,
        inLanguage: "ja",
        datePublished: jstDate(guide.published),
        ...(guide.updated && { dateModified: jstDate(guide.updated) }),
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        isPartOf: { "@id": WEBSITE_ID },
        image: `${site.url}/opengraph-image`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "トップ", item: site.url },
          {
            "@type": "ListItem",
            position: 2,
            name: "ガイド",
            item: `${site.url}/guides`,
          },
          { "@type": "ListItem", position: 3, name: guide.title, item: url },
        ],
      },
    ],
  };
}
