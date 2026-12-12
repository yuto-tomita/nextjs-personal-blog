import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { site } from "./site";

const WORKS_DIR = path.join(process.cwd(), "_posts", "resume");

export type Work = {
  /** ファイル名（拡張子なし）がそのまま URL になる */
  slug: string;
  title: string;
  /** 所属（site.career の org のどれか）。経歴ごとにまとめて表示する */
  org: string;
  tags: string[];
  /** 「プロジェクト概要」の最初の段落（検索結果・SNS・AI 向けの説明文に使う） */
  summary: string;
  /** 表示用の期間（例: 2020.04 — 2021.04） */
  period: string;
  /** 職務経歴書の掲載順 */
  order: number;
  isSideJob: boolean;
  content: string;
};

/** "YYYY" または "YYYY-MM"（gray-matter が数値・Date に変えないよう frontmatter では文字列で書く） */
const YEAR_MONTH = /^\d{4}(-(0[1-9]|1[0-2]))?$/;

function readYearMonth(file: string, key: string, value: unknown) {
  if (typeof value !== "string" || !YEAR_MONTH.test(value)) {
    throw new Error(
      `${file}: ${key} は "YYYY" か "YYYY-MM" の文字列で指定してください`,
    );
  }
  return value;
}

/** 説明文の長さの上限（検索結果で切られにくい長さ） */
const SUMMARY_MAX = 120;

/** frontmatter の description。書いてあれば SUMMARY_MAX 字以内であること */
function readDescription(file: string, value: unknown) {
  if (value === undefined) return undefined;
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${file}: description は文字列で指定してください`);
  }
  const text = value.trim();
  if (text.length > SUMMARY_MAX) {
    throw new Error(
      `${file}: description は ${SUMMARY_MAX} 文字以内にしてください`,
    );
  }
  return text;
}

/** 本文の「## プロジェクト概要」直後の段落を、Markdown 記法を外した 1 文にする */
function readSummary(file: string, content: string) {
  // 「## プロジェクト概要」から次の「## 」見出しの手前まで
  const section = content
    .split(/^## プロジェクト概要\s*$/m)[1]
    ?.split(/^## /m)[0];
  const paragraph = section
    ?.split(/\n\s*\n/)
    .map((block) => block.trim())
    .find((block) => block && !block.startsWith("#"));
  if (!paragraph)
    throw new Error(`${file}: 「## プロジェクト概要」の段落がありません`);
  const text = paragraph
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > SUMMARY_MAX
    ? `${text.slice(0, SUMMARY_MAX - 1)}…`
    : text;
}

function parseWork(file: string): Work {
  const { data, content } = matter(
    fs.readFileSync(path.join(WORKS_DIR, file), "utf8"),
  );
  const slug = file.replace(/\.md$/, "");

  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) throw new Error(`${file}: title がありません`);
  const orgs: readonly string[] = site.career.map((item) => item.org);
  if (typeof data.org !== "string" || !orgs.includes(data.org)) {
    throw new Error(
      `${file}: org は lib/site.ts の career にある所属（${orgs.join(" / ")}）のどれかを指定してください`,
    );
  }
  if (typeof data.order !== "number") {
    throw new Error(`${file}: order（数値）がありません`);
  }
  if (data.sideJob !== undefined && typeof data.sideJob !== "boolean") {
    throw new Error(`${file}: sideJob は true / false で指定してください`);
  }

  const label = (value: string) =>
    value === "now" ? "現在" : value.replace("-", ".");
  const start = readYearMonth(file, "start", data.start);
  let period: string;
  if (typeof data.periodLabel === "string" && data.periodLabel.trim()) {
    period = data.periodLabel.trim();
  } else {
    const end =
      data.end === "now" ? "now" : readYearMonth(file, "end", data.end);
    period = `${label(start)} — ${label(end)}`;
  }

  return {
    slug,
    title,
    org: data.org,
    // 検索結果用の説明文。frontmatter の description（課題・担当をまとめた文）があれば優先する
    summary:
      readDescription(file, data.description) ?? readSummary(file, content),
    tags: Array.isArray(data.tag) ? data.tag.map(String) : [],
    period,
    order: data.order,
    isSideJob: data.sideJob === true,
    content,
  };
}

export function getAllWorks(): Work[] {
  return fs
    .readdirSync(WORKS_DIR)
    .filter((file) => file.endsWith(".md"))
    .map(parseWork)
    .sort((a, b) => a.order - b.order);
}

export function getWork(slug: string): Work | undefined {
  return getAllWorks().find((work) => work.slug === slug);
}

/** 経歴（site.career の順）ごとに実績をまとめる。実績のない経歴は含めない */
export function getWorksByCareer() {
  const works = getAllWorks();
  return site.career
    .map((career) => ({
      career,
      works: works.filter((work) => work.org === career.org),
    }))
    .filter((group) => group.works.length > 0);
}
