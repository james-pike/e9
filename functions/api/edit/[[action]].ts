// In-place text editing on the deployed site (Cloudflare Pages Function).
// The pages themselves are static; this small function is the only server
// code, handling sign-in and saving. Settings it reads (Pages → Settings →
// Variables and Secrets):
//   EDIT_PASSWORD                the editor's password
//   PRIVATE_TURSO_DATABASE_URL   the same database the build reads from
//   PRIVATE_TURSO_AUTH_TOKEN
import { createClient } from "@libsql/client/web";
import { handleEditRequest, type EditDb } from "../../../src/lib/site-text";

interface Env {
  EDIT_PASSWORD?: string;
  PRIVATE_TURSO_DATABASE_URL?: string;
  PRIVATE_TURSO_AUTH_TOKEN?: string;
}

export const onRequest = async (context: { request: Request; env: Env; params: { action?: string | string[] } }) => {
  const { request, env, params } = context;
  const action = Array.isArray(params.action) ? params.action.join("/") : params.action || "";
  const db = env.PRIVATE_TURSO_DATABASE_URL
    ? (createClient({ url: env.PRIVATE_TURSO_DATABASE_URL, authToken: env.PRIVATE_TURSO_AUTH_TOKEN }) as unknown as EditDb)
    : null;
  try {
    return await handleEditRequest(request, action, { password: env.EDIT_PASSWORD, db });
  } catch (error) {
    console.error("edit request failed", error);
    return new Response(JSON.stringify({ error: "Something went wrong saving. Please try again." }), {
      status: 500,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
    });
  }
};
