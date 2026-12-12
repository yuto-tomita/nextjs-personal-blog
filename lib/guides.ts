import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { serviceBySlug } from "./services";

const GUIDES_DIR = path.join(process.cwd(), "_posts", "guides");

/**
 * ガイド記事（ご依頼前によくある疑問に答える記事）。
 * Markdown は _posts/guides/<slug>.md に置き、ファイル名がそのまま URL（/guides/<slug>）になる。
 */
export type Guide = {
  slug: string;
  title: string;
  /** 検索結果・SNS 向けの説明文（120 字以内） */
  description: string;
  /** 公開日（YYYY-MM-DD） */
  published: string;
  /** 更新日（YYYY-MM-DD）。更新していなければ undefined */
  updated?: string;
  /** 関連する提供サービス（lib/services.ts の slug）。記事末尾から詳細ページへリンクする */
  service?: string;
  content: string;
};

/** gray-matter が Date に変えないよう、frontmatter では "YYYY-MM-DD" の文字列で書く */
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const DESCRIPTION_MAX = 120;

function readDate(file: string, key: string, value: unknown) {
  // 形式に加えて、2026-02-31 のような存在しない日付も弾く
  const valid =
    typeof value === "string" &&
    DATE.test(value) &&
    new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
  if (!valid) {
    throw new Error(
      `${file}: ${key} は "YYYY-MM-DD" の文字列で指定してください`,
    );
  }
  return value;
}

function parseGuide(file: string): Guide {
  const { data, content } = matter(
    fs.readFileSync(path.join(GUIDES_DIR, file), "utf8"),
  );
  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) throw new Error(`${file}: title がありません`);
  const description =
    typeof data.description === "string" ? data.description.trim() : "";
  if (!description || description.length > DESCRIPTION_MAX) {
    throw new Error(
      `${file}: description は 1〜${DESCRIPTION_MAX} 字で指定してください`,
    );
  }
  // 見出しの h1 はページ側で出すので、本文は ## から始める
  if (/^# /m.test(content)) {
    throw new Error(`${file}: 本文に # 見出しは使わず ## から始めてください`);
  }

  const published = readDate(file, "published", data.published);
  const updated =
    data.updated === undefined
      ? undefined
      : readDate(file, "updated", data.updated);
  if (updated && updated < published) {
    throw new Error(`${file}: updated は published 以降の日付にしてください`);
  }

  const service =
    data.service === undefined ? undefined : String(data.service).trim();
  if (service !== undefined && !serviceBySlug(service)) {
    throw new Error(
      `${file}: service "${service}" は lib/services.ts にありません`,
    );
  }

  return {
    slug: file.replace(/\.md$/, ""),
    title,
    description,
    published,
    updated,
    service,
    content,
  };
}

/** 日本時間の今日（YYYY-MM-DD） */
export function todayJst(now = new Date()) {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

/**
 * 公開日を過ぎていない記事も含めた全件（新しい順）。予約公開の確認・テスト用。
 * 画面・sitemap などには getAllGuides を使う。
 */
export function getAllGuidesIncludingScheduled(): Guide[] {
  return fs
    .readdirSync(GUIDES_DIR)
    .filter((file) => file.endsWith(".md"))
    .map(parseGuide)
    .sort((a, b) => b.published.localeCompare(a.published));
}

/**
 * 公開済みの記事（新しい順）。published が未来の記事は予約公開として出さない。
 * ビルド時点の日付で決まるため、公開日の朝に .github/workflows/scheduled-guides.yml が再デプロイを起こす。
 */
export function getAllGuides(today = todayJst()): Guide[] {
  return getAllGuidesIncludingScheduled().filter(
    (guide) => guide.published <= today,
  );
}

export function getGuide(slug: string): Guide | undefined {
  return getAllGuides().find((guide) => guide.slug === slug);
}

/** 表示用の日付（2026-12-06 → 2026.12.06） */
export function formatDate(date: string) {
  return date.replaceAll("-", ".");
}
