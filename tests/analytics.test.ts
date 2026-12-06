// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteAnalyticsCookies,
  isAnalyticsEnabled,
  measurementId,
  readConsent,
  resetAnalyticsForTest,
  setConsent,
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
function setReferrer(value: string) {
  Object.defineProperty(document, "referrer", {
    value,
    configurable: true,
  });
}

beforeEach(() => {
  resetAnalyticsForTest();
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
  // 外部への通信が起きたら分かるようにする
  vi.stubGlobal("fetch", vi.fn());
  vi.stubGlobal("navigator", { ...navigator, sendBeacon: vi.fn() });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function expectNoNetwork() {
  expect(fetch).not.toHaveBeenCalled();
  expect(navigator.sendBeacon).not.toHaveBeenCalled();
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
    expect(commands()).toContainEqual([
      "consent",
      "update",
      {
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        analytics_storage: "denied",
      },
    ]);
    expect(document.cookie).not.toMatch(/_ga|_gid/);
    expect(document.cookie).toContain("keep=1");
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
