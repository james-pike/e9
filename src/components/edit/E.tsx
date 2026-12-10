import { component$ } from "@builder.io/qwik";
import { useSiteText } from "./site-text-loader";

/** "Visit Our Studio" → "visit-our-studio" (first five words). */
export function textSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .split("-")
      .slice(0, 5)
      .join("-")
      .slice(0, 40) || "text"
  );
}

/**
 * A piece of site text the owner can edit in place.
 *
 *   <E id="home.hero.lead" text="Here, we gather around clay…" />
 *   <E scope="team" text={member.name} />     // items in a list
 *
 * Shows the saved wording if there is one, otherwise `text`. An edit is stored
 * under `id`; with `scope` the id is the scope plus the first words of `text`.
 * Either way, keep it stable once the site is live — rewording `text` in code
 * for a scoped item gives it a new id, and a saved edit for the old one no
 * longer applies.
 */
export const E = component$<{ id?: string; scope?: string; text: string | null | undefined }>(({ id, scope, text }) => {
  const saved = useSiteText();
  if (!text) return null;
  const key = id ?? `${scope ?? "text"}.${textSlug(text)}`.slice(0, 80);
  return <span data-edit={key}>{saved.value[key] ?? text}</span>;
});
