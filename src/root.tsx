import { component$, useStyles$ } from "@builder.io/qwik";
import { QwikCityProvider, RouterOutlet, ServiceWorkerRegister } from "@builder.io/qwik-city";
import { RouterHead } from "~/components/common/RouterHead";
import styles from "~/assets/styles/global.css?inline";
import Header from "./components/widgets/Header";

export default component$(() => {
  useStyles$(styles);

  return (
    <QwikCityProvider>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="manifest" href="/manifest.json" />
        {/* Fonts are self-hosted (declared in global.css) and preloaded here so
            text paints once, already in the right typeface — no fallback-font
            flash on first load, and no extra connections to Google Fonts. */}
        <link rel="preload" href="/fonts/della-respira-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/dancing-script-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <RouterHead />
        <ServiceWorkerRegister />
        {/* Image preloads with correct types */}
        <link rel="preload" href="/images/logo22.svg" as="image" type="image/svg+xml" />
        <link rel="preload" href="/images/hero.webp" as="image" type="image/webp" />


        <link rel="preload" href="/images/logo2-cropped.svg" as="image" type="image/svg+xml" />
      </head>
      <body class="bg-primary-50 dark:bg-primary-950 antialiased">
        {/* Desktop-only gate (preview branch): the mobile/tablet layouts are
            hidden for this client preview. Shown below the lg breakpoint
            (<1024px) over everything; desktop (lg+) sees the site normally.
            Remove this block before merging to production. */}
        <div class="fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-5 bg-primary-50 px-8 text-center dark:bg-primary-950 lg:hidden">
          <img src="/images/logo22.svg" alt="earthen vessels" class="h-40 w-auto" width="240" height="160" />
          <h1 class="font-serif text-2xl text-primary-800 dark:text-primary-100">Best viewed on desktop</h1>
          <p class="max-w-sm text-primary-700 dark:text-primary-300">
            This preview is optimized for desktop. Please open it on a larger
            screen — the mobile &amp; tablet layouts are still being finished.
          </p>
        </div>
        <Header />
        <div class="relative mx-auto overflow-x-hidden md:border-x lg:mx-10" style={{ contain: "layout style" }}>

          {/* Background layers - GPU promoted to prevent scroll repaints */}
          <div class="absolute inset-0 z-[-1] bg-watercolor-texture opacity-50 bg-secondary-100/50 bg-layer-fixed" aria-hidden="true"></div>
          <div class="absolute inset-0 z-[-1] bg-gradient-to-br from-primary-100/95 via-primary-200/80 to-tertiary-200/85 bg-layer-fixed" aria-hidden="true"></div>
          <div class="absolute inset-0 z-[-1] bg-gradient-to-t from-tertiary-300/40 via-primary-200/50 to-primary-100/60 bg-layer-fixed" aria-hidden="true"></div>
          <div class="absolute top-0 left-5 w-[700px] h-[800px] z-[-1] bg-tertiary-100/30 rounded-full blur-xl animate-float" aria-hidden="true"></div>
          <div class="absolute top-0 right-0 w-[800px] h-[800px] z-[-1] bg-primary-100/30 rounded-full blur-xl animate-float" aria-hidden="true"></div>
          <div class="absolute top-5 md:left-[650px] w-[490px] h-[80px] z-[-1] bg-primary-200/30 rounded-full blur-xl animate-float" aria-hidden="true"></div>
          <RouterOutlet />
        </div>
        {/* In-place text editing: applies saved wording, and gives a signed-in
            editor the editing bar (sign in at /edit). */}
        <script src="/site-edit.js" defer></script>
      </body>
    </QwikCityProvider>
  );
});