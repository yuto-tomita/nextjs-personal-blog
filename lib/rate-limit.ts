/**
 * サーバー側（"use server" のアクション）からだけ使う。
 * 同じキー（IP アドレス）からの回数を、直近 windowMs の間で数える簡易レート制限。
 *
 * 注意: 回数はサーバーのメモリに持つため、サーバーのインスタンスごとに別々に数え、
 * 再起動や新しいデプロイで 0 に戻る。インスタンスが複数立つ環境で厳密に制限したいときは、
 * Upstash Redis などの共有ストアか、ホスティング側のレート制限を併用する。
 */
const hits = new Map<string, number[]>();

/** 記録しておくキーの上限（大量の IP から来てもメモリを使い切らないため） */
const MAX_KEYS = 10_000;

export function takeRateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): { allowed: boolean } {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);

  if (recent.length >= limit) {
    hits.set(key, recent);
    return { allowed: false };
  }

  if (!hits.has(key) && hits.size >= MAX_KEYS) {
    // 古いものから捨てる（Map は追加順を保つ）
    const oldest = hits.keys().next().value;
    if (oldest !== undefined) hits.delete(oldest);
  }
  recent.push(now);
  hits.set(key, recent);
  return { allowed: true };
}
