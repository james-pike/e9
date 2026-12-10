// Dev-server endpoint for in-place text editing. The deployed (static) site
// answers the same URLs from functions/api/edit/[[action]].ts instead; both
// call the one shared handler.
import type { RequestHandler } from "@builder.io/qwik-city";
import { handleEditRequest } from "~/lib/site-text";
import { editDb } from "~/lib/site-text-db";

// Local development only: a throwaway password so editing works without any
// setup. The deployed site has no default — it needs EDIT_PASSWORD set.
const DEV_PASSWORD = "earthen-dev";

export const onRequest: RequestHandler = async (event) => {
  const password = event.env.get("EDIT_PASSWORD") || process.env.EDIT_PASSWORD || (import.meta.env.DEV ? DEV_PASSWORD : undefined);
  const response = await handleEditRequest(event.request, event.params.action.replace(/\/$/, ""), { password, db: editDb() });
  event.send(response);
};
