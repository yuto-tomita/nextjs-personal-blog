import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const WORKS_DIR = path.join(process.cwd(), "_posts", "resume");

export type Work = {
  slug: string;
  title: string;
  tags: string[];
  /** 表示用の期間（例: 2020.05 — 2021.04） */
  period: string;
  /** ソート用の開始年月（例: 2020-05） */
  start: string;
  isSideJob: boolean;
  content: string;
};

/** "2019-05-01~2020-03-30" / "2022-06~now" から期間を作る */
function parsePeriod(slug: string) {
  const [from, to] = slug.split("~");
  const ym = (value: string) => value.slice(0, 7);
  const label = (value: string) =>
    value === "now" ? "現在" : ym(value).replace("-", ".");
  return { start: ym(from), period: `${label(from)} — ${label(to ?? "now")}` };
}

export function getAllWorks(): Work[] {
  return fs
    .readdirSync(WORKS_DIR)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const { data, content } = matter(
        fs.readFileSync(path.join(WORKS_DIR, file), "utf8"),
      );
      const slug = String(data.slug ?? file.replace(/\.md$/, ""));
      const rawTitle = String(data.title ?? slug).trim();
      const isSideJob = rawTitle.startsWith("【副業】");
      return {
        slug,
        title: rawTitle.replace(/^【副業】/, ""),
        tags: Array.isArray(data.tag) ? data.tag.map(String) : [],
        isSideJob,
        content,
        ...parsePeriod(slug),
      };
    })
    .sort((a, b) => b.start.localeCompare(a.start));
}

export function getWork(slug: string): Work | undefined {
  return getAllWorks().find((work) => work.slug === slug);
}
