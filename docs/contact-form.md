# お問い合わせフォーム（Cloudflare Pages + Pages Functions）

## 構成

| 役割                                     | 場所                                                               |
| ---------------------------------------- | ------------------------------------------------------------------ |
| フォーム画面 `/contact`                  | `app/contact/page.tsx`, `app/_components/contact/contact-form.tsx` |
| Turnstile ウィジェット                   | `app/_components/contact/turnstile.tsx`                            |
| 入力チェック（ブラウザとサーバーで共通） | `lib/contact/validate.ts`                                          |
| 送信 API `POST /api/contact`             | `functions/api/contact.ts`                                         |
| Functions を動かすパス                   | `public/_routes.json`（`/api/contact` のみ。他は静的配信のまま）   |
| テスト                                   | `tests/contact-handler.test.ts`（`pnpm test`）                     |

- サイトは `next build`（`output: "export"`）で `out/` に静的書き出しし、Cloudflare Pages に置く。
- 旧 URL（`/resume/...`・`/service`・`/blog` など）のリダイレクトは、静的書き出しへの移行時に廃止した（アクセスがほぼないため）。旧 URL は 404 になる。
- `POST /api/contact` の処理順: Origin 確認 → JSON・サイズ確認（32KB まで）→ 入力チェック → Turnstile をサーバーで検証（siteverify）→ Resend で管理者へ 1 通送信。
- To は `CONTACT_TO_EMAIL` 固定、From は `CONTACT_FROM_EMAIL` 固定。投稿者のアドレスは Reply-To にだけ入れる。
- ログに出すのは段階名・HTTP ステータス・Turnstile のエラーコード・欠けている環境変数の名前だけ。入力内容・メールアドレス・キーは出さない。
- DB 保存・添付・自動返信はなし。
- 失敗時（入力不正以外）は成功表示をせず、入力を残したまま再試行と代替連絡先（設定時のみ）を案内する。

### API の応答

| 状況                                             | ステータス            | `error`                                |
| ------------------------------------------------ | --------------------- | -------------------------------------- |
| 成功                                             | 200                   | （`{"ok":true}`）                      |
| 入力不正                                         | 400                   | `invalid`（`fields` に項目ごとの理由） |
| Turnstile トークンなし / 拒否                    | 400 / 403             | `turnstile`                            |
| 別オリジン                                       | 403                   | `forbidden`                            |
| JSON 以外 / 大きすぎる / 壊れた JSON / POST 以外 | 415 / 413 / 400 / 405 |                                        |
| 環境変数の設定漏れ・Turnstile に届かない         | 503                   | `unavailable`                          |
| Resend の失敗                                    | 502                   | `unavailable`                          |

## 環境変数

### Pages Functions（実行時。Cloudflare Pages の Settings → Variables and Secrets、Production と Preview の両方）

| 名前                   | 種類                  | 内容                                                                                          |
| ---------------------- | --------------------- | --------------------------------------------------------------------------------------------- |
| `TURNSTILE_SECRET_KEY` | **Secret**            | Turnstile ウィジェットのシークレットキー                                                      |
| `RESEND_API_KEY`       | **Secret**            | Resend の API キー（Sending access・送信ドメイン限定を推奨）                                  |
| `CONTACT_FROM_EMAIL`   | Text                  | Resend で検証済みのドメインのアドレス。例: `Devanect お問い合わせ <contact@mail.example.com>` |
| `CONTACT_TO_EMAIL`     | Text（Secret でも可） | 通知を受け取る管理者のアドレス                                                                |

### ビルド時（Pages の Build の環境変数。ブラウザに埋め込まれる公開値）

| 名前                                 | 必須 | 内容                                                                                                         |
| ------------------------------------ | ---- | ------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`     | 必須 | Turnstile のサイトキー。未設定だとフォームは送信不可の案内を表示する                                         |
| `NEXT_PUBLIC_CONTACT_FALLBACK_EMAIL` | 任意 | 送信失敗時に案内する代替の連絡先。未設定なら案内しない（公開ページに載るため、迷惑メール対策を考えて決める） |
| `SITE_URL`                           | 任意 | 既存。canonical・sitemap の URL（例: `https://<本番ドメイン>`）                                              |

## 本番前の設定（冨田さん作業。今回は未実施）

1. **Cloudflare Pages プロジェクト**: Build command `pnpm build`、Build output directory `out`、Node 20.9 以上。Functions は `functions/` が自動で使われる。Compatibility date は `2026-12-01` 以降。
2. **Turnstile**: Cloudflare ダッシュボード → Turnstile でウィジェットを作成。Hostname に本番ドメイン（と必要なら `*.pages.dev` のプレビュー用ホスト）を登録し、サイトキー／シークレットキーを上の変数へ。
   - ウィジェットの種類は Managed（表示あり）のままにする。Invisible モードや Cloudflare のロゴを外す設定（Offlabel）にする場合は、Cloudflare の規約上、自サイトのプライバシーポリシーで Turnstile Privacy Addendum に触れる必要がある。
3. **Resend の送信ドメイン**: Resend → Domains で送信用ドメイン（例: `mail.<ドメイン>` のサブドメイン推奨）を追加し、表示される DKIM（TXT）・SPF（MX と TXT、`send` サブドメイン）・推奨の DMARC（`_dmarc` TXT）を DNS に登録して Verified にする。`CONTACT_FROM_EMAIL` はこのドメインのアドレスにする。
4. **レート制限（推奨）**: 旧実装のメモリ内レート制限（同一 IP 1 時間 5 回）は、Workers ではインスタンスごとにすぐ消えて効かないため削除した。代わりに Cloudflare の WAF → Rate limiting rules で `/api/contact` の POST を IP 単位で制限する（独自ドメインのゾーンで設定）。
5. **Vercel からの移行時の注意**: 静的書き出しにしたため、Vercel に置いたままだと `/api/contact` は動かない。Pages へ切り替えた後に Vercel 側を止める。

## 確認手順（再現方法）

```bash
pnpm install
pnpm typecheck   # Next 側 + functions 側（Workers の型）
pnpm lint
pnpm test        # Turnstile/Resend はモック。外部送信なし
pnpm build       # out/ に静的書き出し
```

### ローカルの Pages ランタイムで確認（Wrangler）

```bash
cp .dev.vars.example .dev.vars   # Turnstile はテスト用キー、RESEND_API_KEY は空
NEXT_PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA pnpm build
pnpm pages:dev                   # http://localhost:8788
```

- `RESEND_API_KEY` が空のままなら、Turnstile 検証後に 503 を返し、メールは送られない（成功表示も出ない）。
- Turnstile 拒否の確認: `.dev.vars` の `TURNSTILE_SECRET_KEY` を `2x0000000000000000000000000000000AA` にする。
- 実際に Resend まで通す確認をする場合は、本物のキーを `.dev.vars` に入れ、`CONTACT_TO_EMAIL=delivered@resend.dev`（Resend のテスト用宛先）にする。
- テスト用キーでも Turnstile の検証は Cloudflare へ通信する点に注意。
- `next dev` では `/api/contact` は動かない（画面の確認だけに使う）。

## 今回の確認結果（2026-12-04, Cloud セッション）

- `pnpm typecheck` / `pnpm lint` / `pnpm build`（静的書き出し）: 成功
- `pnpm test`: 23 件成功（正常送信、入力不正 7 種、境界値、壊れた JSON、415、413、別オリジン、405、Turnstile 拒否・トークンなし・action 違い・到達不可、Resend エラー・通信エラー、設定漏れ、ログに個人情報・秘密情報が出ないこと）
- `wrangler pages dev`（本物の `functions/`、環境変数なし）: 静的ページ 200・404、API 405/400/403/503 を確認。ログは変数名のみ。
- `wrangler pages dev`（同じハンドラで Turnstile/Resend の通信だけモック）+ Playwright（Chromium、デスクトップと iPhone 13）: キーボードだけの入力・送信、Tab 順、エラー時のフォーカス、連打しても POST 1 回、処理中のボタン無効、Turnstile 拒否・Resend 失敗で成功表示なし＋代替連絡先＋再試行、Turnstile 読込失敗時の案内、スマホメニュー・トップ・パッケージから `/contact` への導線、横スクロールなし。Turnstile ウィジェットはテスト用の代替スクリプトに差し替え。
- 実メール送信・本物の Turnstile 通信・本番デプロイは未実施。
