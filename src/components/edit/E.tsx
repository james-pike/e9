import { component$ } from "@builder.io/qwik";
import { useSiteText } from "./site-text-loader";

/**
 * A piece of site text the owner can edit in place.
 *
 *   <E id="home.hero.lead" text="Here, we gather around clay…" />
 *
 * Shows the saved wording for `id` if there is one, otherwise `text`. The id is
 * what the edit is stored under, so keep it stable once the site is live;
 * changing `text` in code only changes the fallback.
 */
export const E = component$<{ id: string; text: string }>(({ id, text }) => {
  const saved = useSiteText();
  return <span data-edit={id}>{saved.value[id] ?? text}</span>;
});
