import { component$ } from "@builder.io/qwik";
import { E } from "~/components/edit/E";

export default component$(() => {
  const cards = [
    {
      title: "Everyone is Welcome at Earthen Vessels",
      text: (
        <>
<E id="home.welcome.land" text="We acknowledge that earthen vessels is on the traditional unceded territory of the Algonquin people. We are grateful to gather on this land held by rivers, trees, & the clay beneath our feet." />         </>
      ),
      image: "/images/land.jpeg",
    },
    {
      title: "Everyone is Welcome at Earthen Vessels",
      text: (
        <>
          <E id="home.welcome.everyone" text="We pride ourselves on welcoming everyone into our studio, regardless of age, race, ethnicity, physical ability or attributes, religion, sexual orientation, gender identity or expression. All are welcome!" /> 
          {/* <img src="/images/flag.webp" alt="Pride Flag" class="w-10 mt-4 mx-auto md:mx-0"/> */}
        </>
      ),
      image: "/images/welcome.png",
    },
  ];

  return (
    <section class="relative overflow-hidden py-14 md:py-16 shadow-sm">
      
      <div class="relative max-w-[120rem] mx-auto px-5 md:px-8 lg:px-16">
         <h1 class="!text-4xl md:!text-5xl text-center xdxd font-bold mb-10">
            <span class="bg-gradient-to-r from-secondary-800 via-tertiary-600 to-primary-600 bg-clip-text text-transparent">
              <E id="home.welcome.title" text="All Are Welcome" />
            </span>
          </h1>
        
        <div class="grid grid-cols-2 md:grid-cols-2 gap-3.5 md:gap-8">
          {cards.map((card, index) => (
           <div
  key={index}
  class="flex flex-col md:flex-row bg-white/30 items-center rounded-2xl shadow-sm overflow-hidden"
>
  {/* Image */}
  <div class="w-full md:w-1/2 h-32 md:h-64 p-2">
    <img
      src={card.image}
      alt={card.title}
      class="w-full h-full object-cover rounded-xl"
    />
  </div>

  {/* Text */}
  <div class="w-full md:w-1/2 p-2 md:px-6 md:py-4 md:text-left">
    <p class="text-md md:text-lg  text-gray-700">
      {card.text}
    </p>
  </div>
</div>

          ))}
        </div>
      </div>
    </section>
  );
});