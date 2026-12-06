/**
 * Google アナリティクス 4（GA4）の計測。Google の Basic consent mode と同じく、
 * 閲覧者が「同意する」を選ぶまで Google のタグを読み込まず、Google へのリクエストも一切起こさない。
 *
 * - NEXT_PUBLIC_GA_MEASUREMENT_ID（G- から始まる測定 ID）が無いか形式が違えば、計測も同意の案内も出さない
 * - 送るイベントは page_view と generate_lead のみ。URL はクエリ・ハッシュを除いた既知のパスだけを送る
 * - 名前・メールアドレス・ご相談内容など、フォームの入力値は送らない
 * - 広告向けの機能（Google シグナル・広告のパーソナライズ）は使わない
 *
 * 運用の前提（コードでは止められない）: GA 管理画面のデータストリームで「拡張計測機能」をすべてオフにする。
 * オンのままだと、スクロール・離脱クリック・フォーム操作などのイベントや、リンク先の URL（クエリを含む）が自動で送られ、
 * 上の約束と /privacy の説明が成り立たなくなる。Google シグナル・Google 広告とのリンクもオフにしておく。
 */

export type Consent = "granted" | "denied";

const STORAGE_KEY = "analytics-consent";
const ID_PATTERN = /^G-[A-Z0-9]{4,}$/;
const SCRIPT_ID = "ga4-gtag";
/** 既知のページ以外（存在しない URL など）は、パスの代わりにこの固定値を送る */
export const UNKNOWN_PATH = "/not-found";

type Gtag = (...args: unknown[]) => void;
type GaWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
  [key: `ga-disable-${string}`]: boolean | undefined;
};

/** 測定 ID。ビルド時に埋め込まれる値を、呼ばれるたびに読む（テストで差し替えられるように） */
export function measurementId(): string | null {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  return id && ID_PATTERN.test(id) ? id : null;
}

export function isAnalyticsEnabled() {
  return measurementId() !== null;
}

// ---- 同意の保存（このブラウザの localStorage にだけ残す） ----

const listeners = new Set<() => void>();
/**
 * このページで選んだ値。localStorage に保存できなかったときも、このページではこちらを優先する
 * （特に「同意しない」は、保存に失敗しても必ず止める側に倒す）。
 */
let pageConsent: Consent | null = null;
/** 計測で送ってよい既知のパス（画面側から渡す。未設定なら全パスを固定値で送る） */
let knownPaths: ReadonlySet<string> = new Set();

/** ページの再読み込み（テストで差し替えられるようにまとめておく） */
export const browser = {
  reload: () => window.location.reload(),
};

function readStored(): Consent | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

export function readConsent(): Consent | null {
  return pageConsent ?? readStored();
}

function notify() {
  listeners.forEach((listener) => listener());
}

/**
 * 別のタブで同意を変えたとき（storage イベント）に、このタブも合わせる。
 * 同意以外になったら、ただちに送信を止め、タグを読み込まない状態へ再読み込みで戻す。
 */
function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  pageConsent = null;
  if (readStored() !== "granted") stopAnalytics({ reload: true });
  notify();
}

export function subscribeConsent(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function setKnownPaths(paths: ReadonlySet<string>) {
  knownPaths = paths;
}

/** 同意する / しないを保存し、その場で計測を開始・停止する */
export function setConsent(value: Consent) {
  const id = measurementId();
  if (!id) return;
  // 撤回は保存より先に送信を止める
  if (value === "denied") {
    sendBlocked = true;
    gaWindow()[`ga-disable-${id}`] = true;
  }
  pageConsent = value;
  let persisted = false;
  try {
    window.localStorage.setItem(STORAGE_KEY, value);
    persisted = readStored() === value;
  } catch {
    // 保存できなくても、このページを開いている間は選択どおりに動かす
  }
  if (value === "granted") startAnalytics();
  // 保存できたときだけ再読み込みする（保存できていないと、再読み込みで以前の同意に戻ってしまうため）
  else stopAnalytics({ reload: persisted });
  notify();
}

// ---- 撤回後に送らせないための送信ガード ----

/**
 * 撤回したあとは true。gtag.js が撤回前にためていたイベントを、撤回後（再読み込み時など）に
 * まとめて送ろうとしても、このサイトの測定 ID（tid）付きのリクエストだけを捨てる。
 * それ以外のリクエスト（Next.js 自身の通信など）は、そのまま通す。
 */
let sendBlocked = false;
let guardInstalled = false;

/** 送信先 URL の tid（無ければ null） */
function urlTid(url: URL) {
  return url.searchParams.get("tid");
}

/** 本文から同期的に読める tid（文字列・URLSearchParams のとき。複数行のまとめ送信にも対応） */
function bodyTid(body: unknown) {
  if (body instanceof URLSearchParams) return body.get("tid");
  if (typeof body === "string") {
    return /(?:^|[&\n])tid=([^&\n]*)/.exec(body)?.[1] ?? null;
  }
  return null;
}

/**
 * このサイトの測定 ID の送信か。URL または本文の tid が一致するもの、
 * または tid が URL に無い GA の送信先（/g/collect。本文が Blob などで中身を確かめられない場合を含む）。
 */
function isOwnHit(url: string | URL | undefined | null, body?: unknown) {
  const id = measurementId();
  if (!id || url == null) return false;
  let parsed: URL;
  try {
    parsed = new URL(String(url), window.location.href);
  } catch {
    return false;
  }
  const tid = urlTid(parsed);
  if (tid !== null) return tid === id;
  if (bodyTid(body) === id) return true;
  return parsed.pathname.endsWith("/g/collect");
}

function blocked(url: string | URL | undefined | null, body?: unknown) {
  return sendBlocked && isOwnHit(url, body);
}

/** タグを読み込む前に 1 回だけ入れる（タグが送信関数を取り込む前に差し替えておくため） */
function installSendGuard() {
  if (guardInstalled) return;
  guardInstalled = true;

  const beacon = navigator.sendBeacon?.bind(navigator);
  if (beacon) {
    navigator.sendBeacon = (url, data) =>
      blocked(url, data) ? true : beacon(url, data);
  }

  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url =
      typeof input === "string" || input instanceof URL ? input : input.url;
    return blocked(url, init?.body)
      ? Promise.resolve(new Response(null, { status: 204 }))
      : originalFetch(input, init);
  };

  const xhr = XMLHttpRequest.prototype;
  const open = xhr.open;
  const sendXhr = xhr.send;
  const urls = new WeakMap<XMLHttpRequest, string | URL>();
  xhr.open = function (this: XMLHttpRequest, ...args: unknown[]) {
    urls.set(this, args[1] as string | URL);
    return (open as (...a: unknown[]) => void).apply(this, args);
  } as typeof xhr.open;
  xhr.send = function (
    this: XMLHttpRequest,
    body?: Document | XMLHttpRequestBodyInit | null,
  ) {
    if (blocked(urls.get(this), body)) return;
    return sendXhr.call(this, body);
  };

  const src = Object.getOwnPropertyDescriptor(
    HTMLImageElement.prototype,
    "src",
  );
  if (src?.set && src.get) {
    Object.defineProperty(HTMLImageElement.prototype, "src", {
      ...src,
      set(this: HTMLImageElement, value: string) {
        if (!blocked(value)) src.set!.call(this, value);
      },
    });
  }
}

// ---- タグの読み込みと停止 ----

let started = false;
let lastPath: string | null = null;
/** 直近の page_view で送った参照元（generate_lead でも同じ安全な値を使う） */
let lastReferrer = "";

function gaWindow() {
  return window as unknown as GaWindow;
}

/** 同意済みのときだけ、Google のタグを読み込む。何度呼んでも 1 回だけ読み込む */
export function startAnalytics() {
  const id = measurementId();
  if (!id || readConsent() !== "granted") return;
  const w = gaWindow();
  installSendGuard();
  sendBlocked = false;
  w[`ga-disable-${id}`] = false;

  if (!w.gtag) {
    w.dataLayer = w.dataLayer || [];
    // gtag.js は arguments オブジェクトのまま積まれた命令だけを読む（配列に変えると無視される）
    w.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied",
    });
  }
  // 広告向けの 3 項目は常に拒否のまま、解析だけを許可する
  w.gtag("consent", "update", { analytics_storage: "granted" });
  if (!started) {
    // 最初の config より前に、安全な URL・参照元を設定しておく（タグが実際の URL を使わないように）
    const safe = {
      page_location: `${window.location.origin}${safePath(window.location.pathname, knownPaths)}`,
      page_referrer: safeReferrer(knownPaths),
    };
    w.gtag("set", safe);
    w.gtag("js", new Date());
    w.gtag("config", id, {
      ...safe,
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    started = true;
  }
  if (!document.getElementById(SCRIPT_ID)) {
    const script = document.createElement("script");
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    document.head.appendChild(script);
  }
}

/**
 * 拒否・撤回: まず ga-disable で以後の送信を止め、このサイトの解析 Cookie を消す。
 * Google への consent の更新も送らない。タグを読み込み済みで reload が true なら、読み込まない状態へ再読み込みする。
 */
export function stopAnalytics({ reload = false }: { reload?: boolean } = {}) {
  const id = measurementId();
  if (!id) return;
  sendBlocked = true;
  gaWindow()[`ga-disable-${id}`] = true;
  lastPath = null;
  lastReferrer = "";
  deleteAnalyticsCookies();
  if (reload && document.getElementById(SCRIPT_ID)) browser.reload();
}

/** Google アナリティクスの Cookie（_ga, _ga_<ID>, _gid, _gat*）を、このホストと親ドメインから消す */
export function deleteAnalyticsCookies() {
  const names = document.cookie
    .split(";")
    .map((item) => item.split("=")[0]?.trim() ?? "")
    .filter((name) => /^(_ga|_ga_.+|_gid|_gat.*)$/.test(name));
  const parts = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i += 1) {
    const domain = parts.slice(i).join(".");
    domains.push(domain, `.${domain}`);
  }
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/${domain ? `; Domain=${domain}` : ""}`;
    }
  }
}

function active() {
  const id = measurementId();
  return (
    id !== null &&
    started &&
    readConsent() === "granted" &&
    !gaWindow()[`ga-disable-${id}`] &&
    typeof gaWindow().gtag === "function"
  );
}

// ---- 送る値（URL はクエリ・ハッシュを含めない） ----

/** 既知のパスならそのまま、それ以外は固定値にする（任意の文字列を送らない） */
export function safePath(pathname: string, knownPaths: ReadonlySet<string>) {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return knownPaths.has(path) ? path : UNKNOWN_PATH;
}

/** 参照元: 自サイトなら既知のパス、外部ならドメイン（origin）だけ。パスやパラメータは送らない */
function safeReferrer(paths: ReadonlySet<string>) {
  const origin = window.location.origin;
  if (lastPath) return `${origin}${lastPath}`;
  try {
    const url = new URL(document.referrer);
    if (url.origin === origin) {
      return `${origin}${safePath(url.pathname, paths)}`;
    }
    return url.protocol === "http:" || url.protocol === "https:"
      ? `${url.origin}/`
      : "";
  } catch {
    return "";
  }
}

/** ページの表示を 1 回記録する。同じパスが続いたとき（再描画・ハッシュだけの移動）は記録しない */
export function trackPageView(
  pathname: string,
  paths: ReadonlySet<string> = knownPaths,
) {
  if (!active()) return;
  const path = safePath(pathname, paths);
  if (path === lastPath) return;
  const params = {
    send_to: measurementId(),
    page_location: `${window.location.origin}${path}`,
    page_referrer: safeReferrer(paths),
  };
  // イベントごとに安全な値を渡し、後続のイベントにも同じ値を使わせる
  gaWindow().gtag!("set", {
    page_location: params.page_location,
    page_referrer: params.page_referrer,
  });
  gaWindow().gtag!("event", "page_view", params);
  lastPath = path;
  lastReferrer = params.page_referrer;
}

/** お問い合わせの送信成功を 1 回記録する。入力値は一切含めない */
export function trackLead() {
  if (!active()) return;
  const origin = window.location.origin;
  gaWindow().gtag!("event", "generate_lead", {
    send_to: measurementId(),
    page_location: `${origin}${lastPath ?? UNKNOWN_PATH}`,
    page_referrer: lastReferrer,
  });
}

/** テスト用: モジュール内の状態を初期化する */
export function resetAnalyticsForTest() {
  started = false;
  sendBlocked = false;
  guardInstalled = false;
  pageConsent = null;
  knownPaths = new Set();
  lastPath = null;
  lastReferrer = "";
}
