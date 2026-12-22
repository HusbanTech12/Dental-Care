import Reveal from "@/components/Reveal";

const TESTIMONIALS = [
  {
    quote:
      "The clinic feels calm from the moment you walk in. Treatment was gentle, and every step was explained clearly.",
    name: "Riya Shah",
    detail: "Whitening, Alkapuri",
  },
  {
    quote:
      "I used to delay dental visits. Here the team made the appointment feel unhurried, precise, and surprisingly comfortable.",
    name: "Karan Mehta",
    detail: "Root canal care",
  },
  {
    quote:
      "From reception to the chair, everything felt considered. I left with a cleaner smile and complete confidence in the plan.",
    name: "Ananya Patel",
    detail: "Family checkup",
  },
] as const;

export default function TestimonialsSection() {
  return (
    <section
      className="bg-white px-4 py-20 sm:px-6 lg:px-8"
      aria-labelledby="stories-heading"
    >
      <Reveal className="mx-auto max-w-6xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#0f9bb0]">
          Patient stories
        </p>
        <h2
          id="stories-heading"
          className="font-serif mt-3 text-4xl text-[#0b1c2c] sm:text-5xl"
        >
          Care that people remember
        </h2>
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={item.name}
              className="rounded-[1.6rem] border border-[#ece6dc] bg-[#f6f3ee] p-7"
            >
              <p className="text-sm tracking-[0.3em] text-[#c4a46a]">★★★★★</p>
              <p className="mt-4 text-base leading-relaxed text-slate-700">
                “{item.quote}”
              </p>
              <footer className="mt-6">
                <p className="font-semibold text-[#0b1c2c]">{item.name}</p>
                <p className="text-sm text-slate-500">{item.detail}</p>
              </footer>
            </blockquote>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
