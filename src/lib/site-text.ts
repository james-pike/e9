// In-place text editing — the server half.
//
// One request handler shared by the two places it runs:
//   • the dev server        → src/routes/api/edit/[...action]/index.ts
//   • the deployed site     → functions/api/edit/[[action]].ts (Cloudflare Pages)
// so it uses only web-standard APIs (Request, Response, crypto.subtle) and is
// handed its database and settings by the caller.
//
// Routes (all under /api/edit/):
//   GET  content   every saved text override, as { text: { id: value } }
//   GET  session   { editor, configured } — is this browser signed in?
//   POST login     { password } → sets the session cookie
//   POST logout    clears it
//   POST save      { changes: { id: value | null } } — null removes an override
//   GET  log       the history of saved edits, newest first (editor only)
//
// Edits are plain text. They are stored as text and rendered as text, never as
// HTML, so a saved value cannot inject markup into the page.

export interface EditDb {
  execute(stmt: { sql: string; args: (string | number | null)[] }): Promise<{ rows: ArrayLike<Record<string, unknown>> }>;
}

export interface EditSettings {
  /** The editor password (EDIT_PASSWORD). Editing is switched off without it. */
  password: string | undefined;
  /** Null when no database is configured. */
  db: EditDb | null;
}

const COOKIE = "ev_edit";
const SESSION_DAYS = 14;
const MAX_TEXT = 4000;
const MAX_CHANGES = 200;
const ID_PATTERN = /^[a-z0-9][a-z0-9._-]{0,79}$/;

const CREATE_TABLE =
  "CREATE TABLE IF NOT EXISTS site_text (id TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)";

// One row per saved change, so edits can be traced and wording recovered.
// old_value is what the text said before (null if that isn't known); new_value
// is null when an edit was removed and the text went back to the original.
const CREATE_LOG =
  "CREATE TABLE IF NOT EXISTS site_text_log (id INTEGER PRIMARY KEY AUTOINCREMENT, text_id TEXT NOT NULL, page TEXT, old_value TEXT, new_value TEXT, changed_at TEXT NOT NULL)";
const LOG_LIMIT = 500;

/** Every saved override. A missing table (nothing saved yet) reads as empty. */
export async function readSiteText(db: EditDb | null): Promise<Record<string, string>> {
  if (!db) return {};
  try {
    const result = await db.execute({ sql: "SELECT id, value FROM site_text", args: [] });
    const text: Record<string, string> = {};
    for (const row of Array.from(result.rows)) text[String(row.id)] = String(row.value);
    return text;
  } catch {
    return {};
  }
}

const encoder = new TextEncoder();

async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(message));
  return Array.from(new Uint8Array(signature), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compare without leaking, through timing, how much of the strings matched. */
function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// The session cookie is "<expiry>.<signature>", signed with a key derived from
// the password — so changing the password signs everyone out.
async function makeSession(password: string): Promise<string> {
  const expires = Date.now() + SESSION_DAYS * 86400_000;
  return `${expires}.${await hmacHex(`${password}|ev-edit-session`, String(expires))}`;
}

async function isEditor(request: Request, password: string | undefined): Promise<boolean> {
  if (!password) return false;
  const cookies = request.headers.get("cookie") || "";
  const match = cookies.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`));
  if (!match) return false;
  const [expires, signature] = match[1].split(".");
  if (!expires || !signature || !(Number(expires) > Date.now())) return false;
  return sameString(signature, await hmacHex(`${password}|ev-edit-session`, expires));
}

function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });
}

function sessionCookie(request: Request, value: string, maxAgeSeconds: number): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; Max-Age=${maxAgeSeconds}; HttpOnly; SameSite=Lax${secure}`;
}

// Writes must come from the site's own pages: the editor script sends a custom
// header (which another site cannot add without permission), and a browser's
// Origin header, when present, has to match this site.
function isSameSite(request: Request): boolean {
  if (request.headers.get("x-ev-edit") !== "1") return false;
  const origin = request.headers.get("origin");
  return !origin || origin === new URL(request.url).origin;
}

export async function handleEditRequest(request: Request, action: string, settings: EditSettings): Promise<Response> {
  const { password, db } = settings;
  const method = request.method.toUpperCase();

  if (method === "GET" && action === "content") {
    const editor = await isEditor(request, password);
    // Visitors may be served a copy up to a minute old; the editor always
    // gets the live values.
    return json({ text: await readSiteText(db) }, 200, { "cache-control": editor ? "no-store" : "public, max-age=60" });
  }

  if (method === "GET" && action === "session") {
    return json({ editor: await isEditor(request, password), configured: Boolean(password && db) });
  }

  if (method === "GET" && action === "log") {
    if (!(await isEditor(request, password))) return json({ error: "Please sign in to see the edit log." }, 401);
    if (!db) return json({ entries: [] });
    try {
      const result = await db.execute({
        sql: "SELECT id, text_id, page, old_value, new_value, changed_at FROM site_text_log ORDER BY id DESC LIMIT ?",
        args: [LOG_LIMIT],
      });
      const entries = Array.from(result.rows).map((row) => ({
        id: Number(row.id),
        textId: String(row.text_id),
        page: row.page == null ? null : String(row.page),
        before: row.old_value == null ? null : String(row.old_value),
        after: row.new_value == null ? null : String(row.new_value),
        at: String(row.changed_at),
      }));
      return json({ entries });
    } catch {
      return json({ entries: [] }); // no edits saved yet
    }
  }

  if (method !== "POST") return json({ error: "Not found" }, 404);
  if (!isSameSite(request)) return json({ error: "Request refused" }, 403);

  if (action === "logout") {
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(request, "", 0) });
  }

  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Bad request" }, 400);
  }

  if (action === "login") {
    if (!password || !db) return json({ error: "Editing is not set up on this site yet." }, 503);
    const given = typeof body?.password === "string" ? body.password : "";
    // Compare digests, so the comparison takes the same time whatever was typed.
    const ok = sameString(await hmacHex("ev-edit-login", given), await hmacHex("ev-edit-login", password));
    if (!ok) {
      await new Promise((resolve) => setTimeout(resolve, 700)); // slow down guessing
      return json({ error: "That password isn't right." }, 401);
    }
    return json({ ok: true }, 200, { "set-cookie": sessionCookie(request, await makeSession(password), SESSION_DAYS * 86400) });
  }

  if (action === "save") {
    if (!(await isEditor(request, password))) return json({ error: "Please sign in again." }, 401);
    if (!db) return json({ error: "No database is connected." }, 503);
    const changes = body?.changes;
    if (!changes || typeof changes !== "object" || Array.isArray(changes)) return json({ error: "Bad request" }, 400);
    const entries = Object.entries(changes as Record<string, unknown>);
    if (entries.length > MAX_CHANGES) return json({ error: "Too many changes at once." }, 400);
    for (const [id, value] of entries) {
      if (!ID_PATTERN.test(id)) return json({ error: `Unknown text: ${id}` }, 400);
      if (value !== null && (typeof value !== "string" || !value.trim() || value.length > MAX_TEXT)) {
        return json({ error: "Text can't be empty or longer than 4,000 characters." }, 400);
      }
    }
    await db.execute({ sql: CREATE_TABLE, args: [] });
    await db.execute({ sql: CREATE_LOG, args: [] });
    const now = new Date().toISOString();
    // For the log: the page the edit was made on, and the wording the editor's
    // browser showed before typing (used when the text had never been edited).
    const page = typeof body?.page === "string" ? body.page.slice(0, 200) : null;
    const originals = body?.originals && typeof body.originals === "object" ? (body.originals as Record<string, unknown>) : {};
    for (const [id, value] of entries) {
      const existing = await db.execute({ sql: "SELECT value FROM site_text WHERE id = ?", args: [id] });
      const original = typeof originals[id] === "string" ? (originals[id] as string).slice(0, MAX_TEXT) : null;
      const before = existing.rows.length ? String(existing.rows[0].value) : original;
      await db.execute({
        sql: "INSERT INTO site_text_log (text_id, page, old_value, new_value, changed_at) VALUES (?, ?, ?, ?, ?)",
        args: [id, page, before, value === null ? null : (value as string).trim(), now],
      });
      if (value === null) await db.execute({ sql: "DELETE FROM site_text WHERE id = ?", args: [id] });
      else {
        await db.execute({
          sql: "INSERT INTO site_text (id, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at",
          args: [id, (value as string).trim(), now],
        });
      }
    }
    return json({ ok: true, saved: entries.length });
  }

  return json({ error: "Not found" }, 404);
}
