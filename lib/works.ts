import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const WORKS_DIR = path.join(process.cwd(), "_posts", "resume");

export type Work = {
  /** ファイル名（拡張子なし）がそのまま URL になる */
  slug: string;
  title: string;
  tags: string[];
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

function parseWork(file: string): Work {
  const { data, content } = matter(
    fs.readFileSync(path.join(WORKS_DIR, file), "utf8"),
  );
  const slug = file.replace(/\.md$/, "");

  const title = typeof data.title === "string" ? data.title.trim() : "";
  if (!title) throw new Error(`${file}: title がありません`);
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
