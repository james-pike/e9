import { component$ } from "@builder.io/qwik";
import type { DocumentHead } from "@builder.io/qwik-city";

// History of in-place text edits. The rows are loaded by /site-edit.js from
// /api/edit/log, which only answers a signed-in editor.
export default component$(() => {
  return (
    <section class="mx-auto max-w-6xl px-6 py-14">
      <h1 class="font-serif text-3xl text-primary-900 dark:text-primary-100">Edit log</h1>
      <p id="ev-edit-log-message" class="mt-3 text-primary-700 dark:text-primary-300" aria-live="polite">
        Loading…
      </p>
      <div id="ev-edit-log" class="mt-6 overflow-x-auto">
        <table hidden class="w-full border-collapse text-left text-sm text-primary-900 dark:text-primary-100 [&_a]:text-primary-600 [&_a]:underline [&_td]:border-t [&_td]:border-primary-200 [&_td]:px-3 [&_td]:py-3 [&_td]:align-top [&_th]:px-3 [&_th]:py-2 [&_th]:font-semibold [&_.ev-log-when]:whitespace-nowrap [&_.ev-log-where]:break-all [&_.ev-log-where]:text-xs [&_.ev-log-muted]:italic [&_.ev-log-muted]:text-primary-500">
          <thead>
            <tr>
              <th scope="col">When</th>
              <th scope="col" class="w-[18%]">Text</th>
              <th scope="col" class="w-[33%]">Before</th>
              <th scope="col" class="w-[33%]">After</th>
            </tr>
          </thead>
          <tbody></tbody>
        </table>
      </div>
    </section>
  );
});

export const head: DocumentHead = {
  title: "Edit log",
  meta: [{ name: "robots", content: "noindex" }],
};
