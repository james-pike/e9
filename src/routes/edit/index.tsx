import { component$ } from "@builder.io/qwik";
import type { DocumentHead } from "@builder.io/qwik-city";

// Sign-in for editing the site's text in place. The form is handled by
// /site-edit.js; on success it returns to the homepage in editing mode.
export default component$(() => {
  return (
    <section class="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-6 py-16">
      <h1 class="font-serif text-3xl text-primary-900 dark:text-primary-100">Edit the site's text</h1>
      <p class="mt-3 text-primary-700 dark:text-primary-300">
        Sign in, then click any outlined text on the site to change it. Nothing is published until you press Save changes.
      </p>
      <form id="ev-edit-signin" class="mt-8 flex flex-col gap-4" preventdefault:submit>
        <label class="flex flex-col gap-1.5 text-sm font-medium text-primary-800 dark:text-primary-200">
          Password
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            class="rounded-lg border border-primary-300 bg-white px-3.5 py-2.5 text-base text-primary-900 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-300"
          />
        </label>
        <button
          type="submit"
          class="rounded-lg bg-primary-600 px-5 py-2.5 text-base font-semibold text-white transition-colors hover:bg-primary-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400 focus-visible:ring-offset-2 disabled:opacity-60"
        >
          Sign in
        </button>
        <p id="ev-edit-signin-message" class="min-h-[1.5rem] text-sm text-secondary-800 dark:text-secondary-200" aria-live="polite"></p>
      </form>
    </section>
  );
});

export const head: DocumentHead = {
  title: "Edit site text",
  meta: [{ name: "robots", content: "noindex" }],
};
