// Where the dev server and the build read saved text from (Node only — the
// deployed site's function makes its own client in functions/api/edit/).
import { createClient } from "@libsql/client";
import { mkdirSync } from "fs";
import type { EditDb } from "./site-text";

let cached: EditDb | null | undefined;

export function editDb(): EditDb | null {
  if (cached !== undefined) return cached;
  const url = process.env.PRIVATE_TURSO_DATABASE_URL || process.env.TURSO_DATABASE_URL;
  const authToken = process.env.PRIVATE_TURSO_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN;
  if (url) {
    cached = createClient({ url, authToken }) as unknown as EditDb;
  } else if (import.meta.env.DEV) {
    // No database configured on this machine: keep edits in a local file so
    // editing can still be tried out. Never used by a production build.
    mkdirSync(".data", { recursive: true });
    cached = createClient({ url: "file:.data/site-text.db" }) as unknown as EditDb;
  } else {
    cached = null;
  }
  return cached;
}
