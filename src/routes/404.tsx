import { E } from "~/components/edit/E";
import { component$ } from "@builder.io/qwik";
import type { DocumentHead } from "@builder.io/qwik-city";

export default component$(() => {
  return (
    <section class="flex items-center p-16 h-[calc(90vh - 72px)]">
      <div class="container flex flex-col items-center justify-center px-5 mx-auto my-8">
        <div class="max-w-md text-center">
          <h2 class="mb-8 font-bold text-9xl ">
            <span class="sr-only"><E id="404.error" text={"Error"} /></span>
            <span>404</span>
          </h2>
          <p class="text-3xl font-medium md:text-3xl"><E id="404.sorry-we-couldn-t-find" text={"Sorry, we couldn't find this page."} /></p>
          
          <a rel="noopener noreferrer" href="/" class="btn"><E id="404.back-to-home" text={"Back to home"} />
          </a>
        </div>
      </div>
    </section>
  );
});

export const head: DocumentHead = {
  title: "Error 404",
};
