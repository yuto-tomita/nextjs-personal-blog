// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  browser,
  deleteAnalyticsCookies,
  isAnalyticsEnabled,
  measurementId,
  readConsent,
  resetAnalyticsForTest,
  setConsent,
  setKnownPaths,
  subscribeConsent,
  startAnalytics,
  trackLead,
  trackPageView,
  UNKNOWN_PATH,
} from "@/lib/analytics";

const ID = "G-TEST12345";
const KNOWN = new Set(["/", "/guides", "/guides/homepage-preparation"]);

type W = Window & Record<string, unknown> & { dataLayer?: IArguments[] };
const w = () => window as unknown as W;

/** dataLayer に積まれた命令を配列にして返す */
function commands() {
  return (w().dataLayer ?? []).map((args) => Array.from(args));
}
function events(name?: string) {
  return commands().filter(
    (args) => args[0] === "event" && (!name || args[1] === name),
  );
}
function googleScripts() {
  return Array.from(document.querySelectorAll("script")).filter((script) =>
    script.src.includes("googletagmanager.com"),
  );
}
/** 書き込みに失敗する localStorage に差し替える（読み出しは今の値を返す） */
function breakStorageWrites(message: string) {
  const real = window.localStorage;
  const broken = {
    getItem: (key: string) => real.getItem(key),
    setItem: () => {
      throw new Error(message);
    },
    removeItem: (key: string) => real.removeItem(key),
    clear: () => real.clear(),
    key: (index: number) => real.key(index),
    get length() {
      return real.length;
    },
  };
  vi.stubGlobal("localStorage", broken);
  Object.defineProperty(window, "localStorage", {
    value: broken,
    configurable: true,
  });
  return () =>
    Object.defineProperty(window, "localStorage", {
      value: real,
      configurable: true,
    });
}
let restoreStorage: (() => void) | null = null;

function setReferrer(value: string) {
  Object.defineProperty(document, "referrer", {
    value,
    configurable: true,
  });
}

const net = {
  fetch: vi.fn(),
  beacon: vi.fn(),
  xhrSend: vi.fn(),
};
const originalXhrSend = XMLHttpRequest.prototype.send;
const originalXhrOpen = XMLHttpRequest.prototype.open;
const originalImageSrc = Object.getOwnPropertyDescriptor(
  HTMLImageElement.prototype,
  "src",
)!;

beforeEach(() => {
  resetAnalyticsForTest();
  XMLHttpRequest.prototype.open = originalXhrOpen;
  Object.defineProperty(HTMLImageElement.prototype, "src", originalImageSrc);
  localStorage.clear();
  document.head.innerHTML = "";
  document.cookie
    .split(";")
    .map((item) => item.split("=")[0]?.trim())
    .filter(Boolean)
    .forEach((name) => (document.cookie = `${name}=; Max-Age=0; Path=/`));
  delete w().dataLayer;
  delete w().gtag;
  delete w()[`ga-disable-${ID}`];
  history.replaceState(null, "", "/");
  setReferrer("");
  vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", ID);
  // 外部への通信が起きたら分かるようにする（送信ガードはこの差し替え後の関数を包む）
  net.fetch = vi.fn(async () => new Response(null, { status: 204 }));
  net.beacon = vi.fn(() => true);
  net.xhrSend = vi.fn();
  vi.stubGlobal("fetch", net.fetch);
  vi.stubGlobal("navigator", { ...navigator, sendBeacon: net.beacon });
  XMLHttpRequest.prototype.send = net.xhrSend;
  vi.spyOn(browser, "reload").mockImplementation(() => {});
});

afterEach(() => {
  XMLHttpRequest.prototype.send = originalXhrSend;
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  restoreStorage?.();
  restoreStorage = null;
});

function expectNoNetwork() {
  expect(net.fetch).not.toHaveBeenCalled();
  expect(net.beacon).not.toHaveBeenCalled();
  expect(net.xhrSend).not.toHaveBeenCalled();
}

describe("測定 ID", () => {
  it("未設定なら無効で、同意しても何も読み込まない", () => {
    vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", "");
    expect(isAnalyticsEnabled()).toBe(false);
    setConsent("granted");
    startAnalytics();
    trackPageView("/", KNOWN);
    expect(readConsent()).toBeNull();
    expect(googleScripts()).toHaveLength(0);
    expect(w().dataLayer).toBeUndefined();
    expectNoNetwork();
  });

  it.each(["UA-12345-1", "G-", "g-abc123", "AW-123456", "G-ABC 123"])(
    "形式が違う ID（%s）は無効",
    (value) => {
      vi.stubEnv("NEXT_PUBLIC_GA_MEASUREMENT_ID", value);
      expect(measurementId()).toBeNull();
    },
  );

  it("G- から始まる ID なら有効", () => {
    expect(measurementId()).toBe(ID);
  });
});

describe("同意する前・同意しない", () => {
  it("選ぶ前は Google のタグも dataLayer も作らない", () => {
    startAnalytics();
    trackPageView("/", KNOWN);
    trackLead();
    expect(googleScripts()).toHaveLength(0);
    expect(w().dataLayer).toBeUndefined();
    expect(w().gtag).toBeUndefined();
    expectNoNetwork();
  });

  it("同意しないを選んでも、何も読み込まず送らない", () => {
    setConsent("denied");
    startAnalytics();
    trackPageView("/", KNOWN);
    trackLead();
    expect(readConsent()).toBe("denied");
    expect(googleScripts()).toHaveLength(0);
    expect(w().dataLayer).toBeUndefined();
    expectNoNetwork();
  });
});

describe("同意する", () => {
  it("同意して初めてタグを 1 回だけ読み込み、広告向けは拒否のまま解析だけ許可する", () => {
    setConsent("granted");
    startAnalytics();
    setConsent("granted");
    const scripts = googleScripts();
    expect(scripts).toHaveLength(1);
    expect(scripts[0].src).toBe(
      `https://www.googletagmanager.com/gtag/js?id=${ID}`,
    );
    const all = commands();
    expect(all[0]).toEqual([
      "consent",
      "default",
      {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied",
      },
    ]);
    expect(all).toContainEqual([
      "consent",
      "update",
      { analytics_storage: "granted" },
    ]);
    const configs = all.filter((args) => args[0] === "config");
    expect(configs).toEqual([
      [
        "config",
        ID,
        {
          page_location: `https://devanect.com${UNKNOWN_PATH}`,
          page_referrer: "",
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
        },
      ],
    ]);
    // gtag.js が読めるよう、命令は arguments オブジェクトのまま積む
    expect(Object.prototype.toString.call(w().dataLayer![0])).toBe(
      "[object Arguments]",
    );
    expectNoNetwork();
  });
});

describe("page_view", () => {
  beforeEach(() => setConsent("granted"));

  it("クエリ・ハッシュを付けず、パスだけを送る", () => {
    history.replaceState(
      null,
      "",
      "/guides?email=a%40example.com&utm_source=x#contact",
    );
    trackPageView("/guides", KNOWN);
    const [event] = events("page_view");
    expect(event[2]).toEqual({
      send_to: ID,
      page_location: "https://devanect.com/guides",
      page_referrer: "",
    });
    expect(JSON.stringify(commands())).not.toMatch(/example|utm|#contact/);
  });

  it("同じパスの再描画やハッシュだけの移動では、重ねて送らない", () => {
    trackPageView("/", KNOWN);
    trackPageView("/", KNOWN);
    history.replaceState(null, "", "/#service");
    trackPageView("/", KNOWN);
    expect(events("page_view")).toHaveLength(1);
  });

  it("ページを移るたびに 1 回送り、参照元は直前のページのパスにする", () => {
    trackPageView("/", KNOWN);
    trackPageView("/guides", KNOWN);
    trackPageView("/guides/homepage-preparation", KNOWN);
    const sent = events("page_view").map((args) => args[2]);
    expect(sent).toHaveLength(3);
    expect(sent[1]).toMatchObject({
      page_location: "https://devanect.com/guides",
      page_referrer: "https://devanect.com/",
    });
    expect(sent[2]).toMatchObject({
      page_referrer: "https://devanect.com/guides",
    });
  });

  it("既知でないパスは固定値にする（URL に含まれた文字列を送らない）", () => {
    trackPageView("/taro@example.com/secret", KNOWN);
    expect(events("page_view")[0][2]).toMatchObject({
      page_location: `https://devanect.com${UNKNOWN_PATH}`,
    });
  });

  it("外部の参照元はドメインだけを送り、パスやパラメータは送らない", () => {
    setReferrer("https://www.google.com/search?q=%E5%86%A8%E7%94%B0&gclid=abc");
    trackPageView("/", KNOWN);
    expect(events("page_view")[0][2]).toMatchObject({
      page_referrer: "https://www.google.com/",
    });
  });

  it("自サイトからの参照元も、既知のパスだけにする", () => {
    setReferrer("https://devanect.com/guides?ref=mail#x");
    trackPageView("/", KNOWN);
    expect(events("page_view")[0][2]).toMatchObject({
      page_referrer: "https://devanect.com/guides",
    });
  });
});

describe("generate_lead", () => {
  it("同意していなければ送らない", () => {
    trackLead();
    expect(w().dataLayer).toBeUndefined();
  });

  it("同意済みなら、入力値を含めずに 1 件送る", () => {
    setConsent("granted");
    trackPageView("/", KNOWN);
    trackLead();
    const leads = events("generate_lead");
    expect(leads).toHaveLength(1);
    expect(leads[0][2]).toEqual({
      send_to: ID,
      page_location: "https://devanect.com/",
      page_referrer: "",
    });
  });
});

describe("撤回（同意しないに変える）", () => {
  it("以後のイベントを止め、このサイトの解析 Cookie を消す", () => {
    setConsent("granted");
    trackPageView("/", KNOWN);
    document.cookie = "_ga=GA1.1.123.456; Path=/";
    document.cookie = "_ga_TEST12345=GS1.1.789; Path=/";
    document.cookie = "_gid=GA1.1.1; Path=/";
    document.cookie = "keep=1; Path=/";

    setConsent("denied");
    const before = events().length;
    trackPageView("/guides", KNOWN);
    trackLead();

    expect(events()).toHaveLength(before);
    expect(w()[`ga-disable-${ID}`]).toBe(true);
    // 撤回そのものでも Google への命令（consent の更新など）を積まない
    expect(
      commands().filter(
        (args) => args[0] === "consent" && args[1] === "update",
      ),
    ).toEqual([["consent", "update", { analytics_storage: "granted" }]]);
    expect(document.cookie).not.toMatch(/_ga|_gid/);
    expect(document.cookie).toContain("keep=1");
  });

  it("保存できたら、タグを読み込まない状態へ再読み込みする", () => {
    setConsent("granted");
    const pushes = w().dataLayer!.length;
    setConsent("denied");
    expect(browser.reload).toHaveBeenCalledTimes(1);
    expect(w().dataLayer!.length).toBe(pushes);
  });

  it("タグを読み込む前の「同意しない」では再読み込みしない", () => {
    setConsent("denied");
    expect(browser.reload).not.toHaveBeenCalled();
  });

  it("保存に失敗しても、このページでは撤回どおりに止める（再読み込みはしない）", () => {
    setConsent("granted");
    trackPageView("/", KNOWN);
    restoreStorage = breakStorageWrites("QuotaExceededError");
    setConsent("denied");
    expect(localStorage.getItem("analytics-consent")).toBe("granted");
    expect(readConsent()).toBe("denied");
    expect(w()[`ga-disable-${ID}`]).toBe(true);
    expect(browser.reload).not.toHaveBeenCalled();
    const before = events().length;
    trackPageView("/guides", KNOWN);
    trackLead();
    expect(events()).toHaveLength(before);
  });

  it("保存に失敗しても、このページでは同意どおりに計測する", () => {
    restoreStorage = breakStorageWrites("SecurityError");
    setConsent("granted");
    trackPageView("/", KNOWN);
    expect(readConsent()).toBe("granted");
    expect(events("page_view")).toHaveLength(1);
  });

  it("もう一度同意すると再開し、タグは重ねて読み込まない", () => {
    setConsent("granted");
    trackPageView("/", KNOWN);
    setConsent("denied");
    setConsent("granted");
    trackPageView("/", KNOWN);
    expect(w()[`ga-disable-${ID}`]).toBe(false);
    expect(googleScripts()).toHaveLength(1);
    expect(events("page_view")).toHaveLength(2);
    expect(commands().filter((args) => args[0] === "config")).toHaveLength(1);
  });

  it("Cookie の削除は解析用の名前だけを対象にする", () => {
    document.cookie = "_gat_UA=1; Path=/";
    document.cookie = "_gallery=keep; Path=/";
    deleteAnalyticsCookies();
    expect(document.cookie).not.toMatch(/_gat_UA/);
    expect(document.cookie).toContain("_gallery=keep");
  });
});

describe("別のタブでの変更", () => {
  /** 別のタブが localStorage を書き換えたときに届く storage イベントを再現する */
  function otherTab(value: string | null) {
    if (value === null) localStorage.clear();
    else localStorage.setItem("analytics-consent", value);
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: value === null ? null : "analytics-consent",
        newValue: value,
        storageArea: localStorage,
      }),
    );
  }

  it("別のタブで撤回したら、このタブもすぐ止めて再読み込みする", () => {
    const unsubscribe = subscribeConsent(() => {});
    setConsent("granted");
    trackPageView("/", KNOWN);
    document.cookie = "_ga=GA1.1.1.1; Path=/";
    const pushes = w().dataLayer!.length;

    otherTab("denied");

    expect(w()[`ga-disable-${ID}`]).toBe(true);
    expect(browser.reload).toHaveBeenCalledTimes(1);
    expect(document.cookie).not.toContain("GA1.1.1.1");
    // 撤回で Google への命令を積まず、以後のイベントも送らない
    trackPageView("/guides", KNOWN);
    trackLead();
    expect(w().dataLayer!.length).toBe(pushes);
    unsubscribe();
  });

  it("別のタブで localStorage が消されたときも止める（同意が確かめられない側に倒す）", () => {
    const unsubscribe = subscribeConsent(() => {});
    setConsent("granted");
    otherTab(null);
    expect(w()[`ga-disable-${ID}`]).toBe(true);
    expect(browser.reload).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("別のタブの選択を、このタブの画面にも反映する", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeConsent(listener);
    otherTab("granted");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(readConsent()).toBe("granted");
    unsubscribe();
  });

  it("関係ないキーの変更では何もしない", () => {
    const unsubscribe = subscribeConsent(() => {});
    setConsent("granted");
    localStorage.setItem("other", "x");
    window.dispatchEvent(
      new StorageEvent("storage", { key: "other", newValue: "x" }),
    );
    expect(w()[`ga-disable-${ID}`]).toBe(false);
    expect(browser.reload).not.toHaveBeenCalled();
    unsubscribe();
  });
});

describe("最初の config より前の安全な値", () => {
  it("タグに渡す最初の命令の時点で、クエリ・ハッシュの無い URL と安全な参照元を設定する", () => {
    setKnownPaths(KNOWN);
    history.replaceState(null, "", "/guides?email=a%40example.com#x");
    setReferrer("https://mail.example.net/inbox?id=123");
    setConsent("granted");
    const all = commands();
    const setIndex = all.findIndex(
      (args) =>
        args[0] === "set" &&
        (args[1] as object) &&
        "page_location" in (args[1] as object),
    );
    const configIndex = all.findIndex((args) => args[0] === "config");
    expect(setIndex).toBeGreaterThanOrEqual(0);
    expect(setIndex).toBeLessThan(configIndex);
    const safe = {
      page_location: "https://devanect.com/guides",
      page_referrer: "https://mail.example.net/",
    };
    expect(all[setIndex][1]).toEqual(safe);
    expect(all[configIndex][2]).toMatchObject(safe);
    expect(JSON.stringify(all)).not.toMatch(/email|inbox|id=123|#x/);
  });

  it("既知のパスが渡される前でも、実際のパスは送らず固定値にする", () => {
    history.replaceState(null, "", "/guides/secret-token");
    setConsent("granted");
    const config = commands().find((args) => args[0] === "config")!;
    expect(config[2]).toMatchObject({
      page_location: `https://devanect.com${UNKNOWN_PATH}`,
    });
  });
});

describe("撤回後の送信ガード（gtag.js がためていたイベントを撤回後に送らせない）", () => {
  const HIT = `https://www.google-analytics.com/g/collect?v=2&tid=${ID}&en=page_view`;

  function sendAll(url: string) {
    navigator.sendBeacon(url, "");
    void fetch(url, { method: "POST" });
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.send("");
    const img = document.createElement("img");
    img.src = url;
    return img;
  }

  it("同意中は、この測定 ID の送信もそのまま通す", () => {
    setConsent("granted");
    const img = sendAll(HIT);
    expect(net.beacon).toHaveBeenCalledTimes(1);
    expect(net.fetch).toHaveBeenCalledTimes(1);
    expect(net.xhrSend).toHaveBeenCalledTimes(1);
    expect(img.getAttribute("src")).toBe(HIT);
  });

  it("撤回したら、この測定 ID の送信を beacon・fetch・XHR・画像のどれでも捨てる", () => {
    setConsent("granted");
    setConsent("denied");
    const img = sendAll(HIT);
    expectNoNetwork();
    expect(img.getAttribute("src")).toBeNull();
  });

  it("撤回中でも、ほかの通信（測定 ID が無い・別の ID）は通す", () => {
    setConsent("granted");
    setConsent("denied");
    sendAll("/api/other");
    sendAll("https://www.google-analytics.com/g/collect?tid=G-OTHER999");
    expect(net.beacon).toHaveBeenCalledTimes(2);
    expect(net.fetch).toHaveBeenCalledTimes(2);
    expect(net.xhrSend).toHaveBeenCalledTimes(2);
  });

  it("tid が本文にだけある送信（文字列・URLSearchParams・複数行）も、撤回後は捨てる", () => {
    setConsent("granted");
    setConsent("denied");
    const endpoint = "https://region1.google-analytics.com/g/collect";
    const body = `v=2&tid=${ID}&en=page_view`;
    navigator.sendBeacon(endpoint, body);
    void fetch(endpoint, { method: "POST", body: new URLSearchParams(body) });
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "https://example.net/relay");
    xhr.send(`en=scroll\n${body}`);
    expectNoNetwork();
  });

  it("本文の中身を確かめられない GA の送信先（/g/collect、tid が URL に無い）も、撤回後は捨てる", () => {
    setConsent("granted");
    setConsent("denied");
    navigator.sendBeacon(
      "https://www.google.com/g/collect",
      new Blob(["v=2"], { type: "text/plain" }),
    );
    expectNoNetwork();
  });

  it("撤回中でも、本文の tid が別の ID の送信は通す", () => {
    setConsent("granted");
    setConsent("denied");
    navigator.sendBeacon("https://example.net/relay", "tid=G-OTHER999&en=x");
    expect(net.beacon).toHaveBeenCalledTimes(1);
  });

  it("別のタブで撤回されたときも捨てる", () => {
    const unsubscribe = subscribeConsent(() => {});
    setConsent("granted");
    localStorage.setItem("analytics-consent", "denied");
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: "analytics-consent",
        newValue: "denied",
        storageArea: localStorage,
      }),
    );
    sendAll(HIT);
    expectNoNetwork();
    unsubscribe();
  });

  it("保存に失敗した撤回でも捨てる", () => {
    setConsent("granted");
    restoreStorage = breakStorageWrites("QuotaExceededError");
    setConsent("denied");
    sendAll(HIT);
    expectNoNetwork();
  });

  it("もう一度同意すると、また通す", () => {
    setConsent("granted");
    setConsent("denied");
    setConsent("granted");
    sendAll(HIT);
    expect(net.beacon).toHaveBeenCalledTimes(1);
    expect(net.xhrSend).toHaveBeenCalledTimes(1);
  });
});
