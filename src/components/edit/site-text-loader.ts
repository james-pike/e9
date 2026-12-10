import { routeLoader$ } from "@builder.io/qwik-city";
import { readSiteText } from "~/lib/site-text";
import { editDb } from "~/lib/site-text-db";

// Saved text overrides, read when the site is built (and on every request in
// dev), so edited wording is already in the page's HTML. Re-exported from
// src/routes/layout.tsx, which is what registers it for every page.
// eslint-disable-next-line qwik/loader-location
export const useSiteText = routeLoader$(async () => readSiteText(editDb()));
