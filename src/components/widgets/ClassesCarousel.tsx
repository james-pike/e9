import { component$, useSignal, useVisibleTask$, useTask$, $ } from '@builder.io/qwik';
import { E } from "~/components/edit/E";
import { Carousel } from '@qwik-ui/headless';
import { useLocation } from "@builder.io/qwik-city";
import { LuChevronLeft, LuChevronRight } from '@qwikest/icons/lucide';

interface Workshop {
  id: string;
  name: string;
  description: string;
  image: string;
  url: string;
  isActive?: boolean;
}

// TEMP (local dev only): the Turso DB isn't reachable on localhost, so the API
// returns just the dev sample. These hardcoded renewal events give the offerings
// list something to display. Remove once real classes load.
const RENEWAL_EVENTS: Workshop[] = [
  {
    id: 'renewal-1',
    name: 'Let Your Life Speak: An Autumn Circle of Trust',
    description:
      'A quiet weekend of reflection, honest questions, and time with the clay. We gather in a small circle to listen — to our own inner teacher and to one another — with no fixing, no advising, no setting each other straight.',
    image: '/images/space.jpeg',
    url: 'https://bookeo.com/earthenvessels',
  },
  {
    id: 'renewal-2',
    name: 'The Undivided Life: A Day of Renewal for Caregivers',
    description:
      'For those who spend their days holding space for others. A slow day to set down the work, return to what matters, and remember why you began.',
    image: '/images/space.jpeg',
    url: 'https://bookeo.com/earthenvessels',
  },
  {
    id: 'renewal-3',
    name: 'Winter Stillness: An Evening Circle of Trust',
    description:
      'A gentle way to begin. One quiet evening at the wheel and the table — an introduction to the circle, with time to listen inward and let the clay do its slow work.',
    image: '/images/space.jpeg',
    url: 'https://bookeo.com/earthenvessels',
  },
];

export default component$(() => {
  const workshops = useSignal<Workshop[]>([]);
  const isPlaying = useSignal<boolean>(false);
  const slidesPerViewSig = useSignal(3); // Start with 3 for desktop to avoid flash
  const loc = useLocation();

  // Fetch workshops data eagerly on document ready so content doesn't disappear on scroll
  useVisibleTask$(async () => {
    try {
      const response = await fetch('/api/classes');
      if (response.ok) {
        const data = await response.json();
        // TEMP: when only the dev sample comes back (no real DB on localhost),
        // append the hardcoded renewal events so there's content to view.
        workshops.value = data.length <= 1 ? [...data, ...RENEWAL_EVENTS] : data;
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  }, { strategy: 'document-ready' });

  // Handle hash navigation
  useTask$(({ track }) => {
    track(() => loc.url.pathname + loc.url.hash);
    const hash = loc.url.hash;
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: "instant" });
      }
    }
  });

  // Responsive slidesPerView – 1 on mobile (<768px), then scale up
  useVisibleTask$(({ cleanup }) => {
    isPlaying.value = true;

    const updateSlidesPerView = () => {
      if (window.matchMedia('(min-width: 1024px)').matches) {
        slidesPerViewSig.value = 3; // Desktop and up: 3 per row
      } else if (window.matchMedia('(min-width: 768px)').matches) {
        slidesPerViewSig.value = 2; // Tablet: 2 per row
      } else {
        slidesPerViewSig.value = 1; // Mobile: strictly 1 per row
      }
    };

    updateSlidesPerView();
    window.addEventListener('resize', updateSlidesPerView);
    cleanup(() => {
      window.removeEventListener('resize', updateSlidesPerView);
    });
  }, { strategy: 'document-ready' });

  const handleMouseEnter$ = $(() => {
    isPlaying.value = false;
  });

  const handleMouseLeave$ = $(() => {
    isPlaying.value = true;
  });


  // Arrow button styles - now for bottom placement
  const arrowButtonClass = "w-10 h-10 flex items-center justify-center rounded-full bg-white/80 hover:bg-white shadow-lg transition-all duration-200 opacity-75 hover:opacity-100 disabled:opacity-30 disabled:cursor-not-allowed text-primary-600";

  return (
    <>
      <div class="p-5 mt-6 lg:mt-8 md:px-8 lg:px-16 max-w-[120rem] md:mx-auto">
       <div class="relative rounded-3xl border-2 border-primary-100 bg-white/40 p-5 backdrop-blur-sm dark:border-primary-800/50 dark:bg-gray-800/30 md:p-8">
        {/* Header */}
        <div class="mt-0 mb-8 text-center">
          <h2 class="!text-4xl md:!text-4.5xl font-bold">
            <span class="bg-gradient-to-r from-primary-600 via-tertiary-600 to-primary-700 bg-clip-text text-transparent">
              <E id="home.offerings.title" text="Our Offerings" />
            </span>
          </h2>
          <p class="mt-3 text-xl md:text-2xl text-primary-700 dark:text-primary-300 max-w-3xl mx-auto">
            <E id="home.offerings.intro" text="Explore our Classes & Workshops" />
          </p>
        </div>

        {/* Carousel */}
        {workshops.value.length === 0 ? (
          <div class="flex items-center justify-center min-h-[440px]">
            <p class="text-primary-700 dark:text-primary-300 text-lg"><E id="classescarousel.loading-classes" text={"Loading classes..."} /></p>
          </div>
        ) : (
          <Carousel.Root
            class="carousel-root relative"
            slidesPerView={slidesPerViewSig.value}
            gap={25}
            autoPlayIntervalMs={4000}
            bind:autoplay={isPlaying}
            draggable={true}
            align="start"
            sensitivity={{ mouse: 2.5, touch: 2.0 }}
            onMouseEnter$={handleMouseEnter$}
            onMouseLeave$={handleMouseLeave$}
          >
            <Carousel.Scroller class="carousel-scroller">
              {workshops.value.map((workshop) => (
                <Carousel.Slide key={workshop.id} class="h-auto self-start">
                  <a
                    href={workshop.url || "https://bookeo.com/earthenvessels"}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="group flex flex-col overflow-hidden rounded-2xl border-2 border-primary-200 bg-white/45 shadow-md backdrop-blur-sm transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-secondary-200 hover:bg-white/60 hover:shadow-xl dark:border-secondary-700"
                  >
                    {/* Photo, with a soft shade at its base so it settles into the card */}
                    <div class="relative h-44 overflow-hidden">
                      <img
                        src={workshop.image}
                        class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        alt={workshop.name}
                      />
                      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/20 to-transparent" aria-hidden="true"></div>
                    </div>
                    <div class="flex flex-1 flex-col p-5">
                      <h3 class="text-xl font-bold leading-snug text-secondary-900 dark:text-secondary-100 line-clamp-2">
                        {workshop.name}
                      </h3>
                      <p class="mt-2 flex-1 text-sm leading-relaxed text-primary-700 dark:text-primary-300 line-clamp-5 md:text-base">
                        {workshop.description}
                      </p>
                      {/* Footer: the booking action */}
                      <div class="mt-3.5 flex items-center justify-end">
                        <span class="min-w-[90px] rounded-lg bg-gradient-to-r from-primary-500 to-primary-600 px-4 py-1.5 text-center text-sm font-medium text-white shadow-sm transition-all duration-200 group-hover:from-primary-700 group-hover:to-primary-800"><E id="classescarousel.book" text={"Book"} />
                        </span>
                      </div>
                    </div>
                  </a>
                </Carousel.Slide>
              ))}
            </Carousel.Scroller>

            {/* Navigation and Pagination */}
            <div class="flex items-center justify-end mt-6 gap-4">
              <Carousel.Pagination class="flex space-x-2">
                {workshops.value.map((_, index) => (
                  <Carousel.Bullet key={index} />
                ))}
              </Carousel.Pagination>
              <div class="flex gap-2">
                <Carousel.Previous class={arrowButtonClass}>
                  <LuChevronLeft class="h-5 w-5" />
                </Carousel.Previous>
                <Carousel.Next class={arrowButtonClass}>
                  <LuChevronRight class="h-5 w-5" />
                </Carousel.Next>
              </div>
            </div>
          </Carousel.Root>
        )}
        {/* Soft edge mask so the panel blends into the page */}
        <div
          class="pointer-events-none absolute inset-0 rounded-3xl"
          style={{ boxShadow: "inset 0 0 50px 25px rgba(227, 231, 227, 0.8)" }}
          aria-hidden="true"
        ></div>
        </div>
      </div>
    </>
  );
});