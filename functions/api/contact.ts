/**
 * Cloudflare Pages Functions: POST /api/contact
 * 処理の本体は lib/contact/handler.ts（テストしやすいよう Pages の型に依存させない）。
 * public/_routes.json で Functions を動かすのはこのパスだけに絞っている。
 */
import { handleContact, type ContactEnv } from "../../lib/contact/handler.ts";

export const onRequestPost: PagesFunction<ContactEnv> = ({ request, env }) =>
  handleContact(request, env);

/** POST 以外は 405（静的ファイルへは流さない） */
export const onRequest: PagesFunction<ContactEnv> = ({ request, env }) =>
  handleContact(request, env);
