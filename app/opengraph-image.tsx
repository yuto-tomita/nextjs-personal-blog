import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

/** SNS でシェアされたときのカード画像（ビルド時に 1 回だけ生成する） */
export const alt = site.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const HEADLINE = "課題解決をサポートするエンジニア";
const LEAD = "ユーザーの解決したい課題を解くためのサポートを行います。";
const FOOTER = `${site.nameJa} / ${site.name}`;

/**
 * 画像に描く文字だけを含む Noto Sans JP を Google Fonts から取る。
 * 取れなかったとき（オフライン・10 秒で応答がないなど）は undefined を返し、英字だけの画像にする。
 */
async function loadJapaneseFont(text: string) {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@700&text=${encodeURIComponent(text)}`,
      { signal: AbortSignal.timeout(10_000) },
    ).then((res) => (res.ok ? res.text() : ""));
    const url = css.match(
      /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/,
    )?.[1];
    if (!url) return undefined;
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    return res.ok ? await res.arrayBuffer() : undefined;
  } catch {
    return undefined;
  }
}

export default async function OpengraphImage() {
  const [font, photo] = await Promise.all([
    loadJapaneseFont(HEADLINE + LEAD + FOOTER + site.name.toUpperCase()),
    readFile(path.join(process.cwd(), "public", "profile.jpg")),
  ]);
  const photoSrc = `data:image/jpeg;base64,${photo.toString("base64")}`;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#ffffff",
        color: "#1d1917",
        fontFamily: font ? "Noto Sans JP" : "sans-serif",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 700 }}>
        <div
          style={{
            fontSize: 24,
            letterSpacing: 4,
            color: "#605c5b",
            textTransform: "uppercase",
          }}
        >
          {site.name}
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: font ? 60 : 64,
            lineHeight: 1.3,
            fontWeight: 700,
          }}
        >
          {font ? HEADLINE : "Engineer who helps you solve problems"}
        </div>
        {font && (
          <div
            style={{
              marginTop: 28,
              fontSize: 24,
              lineHeight: 1.6,
              color: "#605c5b",
            }}
          >
            {LEAD}
          </div>
        )}
        <div
          style={{
            marginTop: 56,
            paddingTop: 24,
            borderTop: "2px solid #e3e1df",
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          {font ? FOOTER : site.name}
        </div>
      </div>
      <img
        src={photoSrc}
        alt=""
        width={320}
        height={320}
        style={{ borderRadius: 9999, objectFit: "cover" }}
      />
    </div>,
    {
      ...size,
      fonts: font
        ? [{ name: "Noto Sans JP", data: font, weight: 700, style: "normal" }]
        : undefined,
    },
  );
}
