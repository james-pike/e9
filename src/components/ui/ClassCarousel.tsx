import { E } from "~/components/edit/E";
import { component$ } from '@builder.io/qwik';
import { Carousel } from '@qwik-ui/headless';

export default component$(() => {

  return (
    <Carousel.Root class="carousel-root" gap={30}>
      <Carousel.Stepper class="carousel-stepper">
        {Array.from({ length: 3 }).map((_, index) => (
          <Carousel.Step as="div" class="carousel-step"><E id="ui-classcarousel.header" text={"Header"} />{" "}{index + 1}
          </Carousel.Step>
        ))}
      </Carousel.Stepper>

      <Carousel.Scroller class="carousel-scroller">
        {Array.from({ length: 3 }).map((_, index) => (
          <Carousel.Slide class="carousel-slide"><E id="ui-classcarousel.content" text={"Content"} />{" "}{index + 1}</Carousel.Slide>
        ))}
      </Carousel.Scroller>
    </Carousel.Root>
  );
});
// internal
