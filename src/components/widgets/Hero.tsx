import { component$ } from "@builder.io/qwik";
import { E } from "~/components/edit/E";
import HeroImageCarousel from "~/components/widgets/HeroImageCarousel";

export default component$(() => {
  return (
    <section class="relative">
      {/* Top cover: message + carousel. On desktop it fills the viewport MINUS
          the mural's overlap (20rem), so the turtle mural below straddles the
          100vh fold — its top half sits at the bottom of the cover, its bottom
          half is revealed on scroll. overflow-hidden lives HERE (not on the
          <section>) so the carousel masks clip, but the mural — which extends
          past the fold — is not clipped. */}
      {/* The cover is a size container: on desktop the message's type and
          column widths are set in cqw (percent of the cover's width), so the
          text keeps the same proportion to the empty area left of the photo at
          any window size or browser zoom instead of creeping over the photo. */}
      {/* Height: 30rem on a normal desktop, but on short screens (small
          laptops) it shrinks with the window — down to 22rem — so part of the
          mural below still shows above the fold. */}
      <div class="relative overflow-hidden lg:h-[clamp(22rem,calc(100svh-16rem),30rem)]" style={{ containerType: "inline-size" }}>
        {/* Desktop: full-bleed background carousel, faded toward the message on the left */}
        <div
          class="absolute inset-y-0 right-0 hidden w-[67%] lg:block"
          style={{
            // Left fade only — each slide image carries its own top/bottom fade,
            // aligned to that image's actual edges. The fade is kept short
            // so people at a photo's left edge aren't washed out.
            maskImage: "linear-gradient(to right, transparent 0%, black 17%)",
            WebkitMaskImage: "linear-gradient(to right, transparent 0%, black 17%)",
          }}
          aria-hidden="true"
        >
          <HeroImageCarousel fill />
        </div>

        {/* Content — pointer-events-none so hover/click pass through to the
            background carousel; re-enabled on the interactive columns. */}
        <div class="pointer-events-none relative z-10 mx-auto flex h-full max-w-[120rem] lg:max-w-none items-center px-6 py-4 sm:px-10 lg:pl-0 lg:pr-12 lg:py-0">
          <div class="grid w-full items-center gap-10 lg:grid-cols-2">
            {/* Left column — wordmark, slogan, invitation. On desktop its left
                padding centres the text in the empty third beside the photo
                (equal space to the page edge and to the photo). */}
            <div class="pointer-events-auto text-center lg:max-w-[33cqw] lg:pl-[max(3.5cqw,calc((33cqw-24rem)/2))] lg:text-left">
              {/* Logo (mobile/tablet) */}
              <img
                src="/images/logo22.svg"
                alt="earthen vessels logo"
                class="mx-auto mb-4 h-36 w-auto md:h-32 lg:hidden"
              />

              <h1 class="-mx-3 px-3 text-5.5xl font-bold tracking-tight lg:text-[length:clamp(2.5rem,4.95cqw,4.5rem)] lg:leading-none">
                <span class="xdxd bg-gradient-to-r from-secondary-800 via-tertiary-500 to-secondary-800 bg-clip-text text-transparent">
                  <E id="home.hero.title" text="earthen vessels" />
                </span>
              </h1>

              <h2 class="-mx-3 mt-4 px-3 font-bold !text-2.5xl lg:!text-[length:clamp(1.125rem,2.06cqw,1.875rem)] lg:!leading-[1.2]">
                <span class="xdxd bg-gradient-to-r from-primary-600 via-tertiary-600 to-primary-600 bg-clip-text text-transparent">
                  <E id="home.hero.tagline" text="Listening, Connecting & Creating" />
                </span>
              </h2>

              <p class="mx-auto mt-6 max-w-[34rem] text-lg font-light leading-8 text-primary-800 dark:text-primary-200 md:text-xl lg:mx-0 lg:max-w-[min(25.3cqw,23rem)] lg:text-[length:clamp(0.95rem,1.375cqw,1.25rem)] lg:leading-[1.6]">
                <E id="home.hero.lead" text="Here, we gather around clay, to listen deeply to one another, to ourselves, and to the earth as we shape earthen vessels." />
              </p>

              {/* Action buttons */}
              <div class="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <a
                  href="https://bookeo.com/earthenvessels"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="group inline-flex w-full items-center justify-center gap-2 rounded-[1.25rem] bg-gradient-to-br from-primary-400 to-primary-500 px-7 py-3 text-[1.0625rem] font-semibold text-white shadow-md ring-1 ring-inset ring-white/15 transition-all duration-200 hover:from-primary-500 hover:to-primary-600 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-2 focus:ring-offset-primary-50 sm:w-auto"
                  aria-label="Book a class"
                >
                  <E id="home.hero.button" text="Book a Class" />
                  <svg class="h-4 w-4 transform transition-transform duration-200 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
                  </svg>
                </a>
              </div>
            </div>

            {/* Mobile/tablet — framed carousel (desktop uses the background layer) */}
            <div class="pointer-events-auto relative lg:hidden">
              <div class="absolute -inset-3 -rotate-2 rounded-[2rem] bg-gradient-to-tr from-secondary-200/50 via-tertiary-200/40 to-primary-200/50 blur-md" aria-hidden="true"></div>
              <div class="relative overflow-hidden rounded-[1.75rem] border-2 border-white/70 bg-primary-50 shadow-xl dark:bg-gray-800">
                <HeroImageCarousel />
                <div
                  class="pointer-events-none absolute inset-0 rounded-[1.75rem]"
                  style={{ boxShadow: "inset 0 0 50px 25px rgba(227, 231, 227, 0.8)" }}
                  aria-hidden="true"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Turtle mural — full-bleed, straddling the fold. It's ~24rem tall on
          desktop and the cover above is (100vh - 12rem), so its vertical middle
          lands on the 100vh fold: top half shows at the bottom of the cover,
          bottom half is revealed on scroll. object-cover crops the sky (top) and
          road (bottom) out of the photo. BOTH edges are masked so it fades into
          the background above and into the section that follows below. */}
      <div class="pointer-events-none relative z-10 w-full">
        <img
          // Pre-cropped (sky/road trimmed) and served at the size the screen
          // needs, so it arrives with the rest of the first screen.
          src="/images/turtle-1280.webp"
          srcset="/images/turtle-640.webp 640w, /images/turtle-960.webp 960w, /images/turtle-1280.webp 1280w, /images/turtle-1920.webp 1920w"
          sizes="(min-width: 1280px) 1280px, 100vw"
          alt="Hand-painted turtle mural"
          width="1920"
          height="1094"
          {...{ fetchpriority: "high" }}
          // Below lg the band's height follows its width (aspect ratio) so the
          // crop stays the same on every phone/tablet: phones show nearly the
          // whole wall, tablets trim more sky and road. Desktop is 10:3 (24rem
          // tall at 1280px wide) and grows with the full-width page, capped at 40rem.
          class="aspect-[16/9] w-full object-cover sm:aspect-[5/2] lg:aspect-[10/3] lg:max-h-[40rem]"
          style={{
            // Bias the crop upward so the lead turtle's head isn't clipped.
            objectPosition: "center 42%",
            // Tiny blurred stand-in shown until the photo itself has loaded.
            backgroundImage: "url(data:image/webp;base64,UklGRq4AAABXRUJQVlA4IKIAAACQBACdASoYAA4APu1iqU2ppaOiMAgBMB2JZACdMoCGchhjj78AgaCIt7DPG4AAzfDvlH7yOZmfO6oY3UD8dehdSd7Ox1nrUfbHZXYTA5fT3CwQ1dsdolrN63a/ka4cXli91w3O70qiBV2oj9DuCUAyT8JlHR2NuJxFZurXGOeru7Y3xzwV01GzXAjmivDCOm5+ZnYvHNFsI5Tek0DUlOUmAAA=)",
            backgroundSize: "cover",
            backgroundPosition: "center 42%",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 18%, black 82%, transparent 100%)",
          }}
          loading="eager"
          decoding="async"
        />
      </div>
    </section>
  );
});
