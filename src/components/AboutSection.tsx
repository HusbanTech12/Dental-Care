import Image from "next/image";
import Reveal from "@/components/Reveal";

const TEAM = [
  {
    name: "Chairside dentist",
    role: "Diagnosis, restoration, and gentle treatment",
    image: "/images/clinic-dentist.webp",
  },
  {
    name: "Front desk team",
    role: "Welcome, scheduling, and patient comfort",
    image: "/images/clinic-reception.webp",
  },
  {
    name: "Imaging specialist",
    role: "Clear scans before every treatment plan",
    image: "/images/clinic-imaging.webp",
  },
] as const;

export default function AboutSection() {
  return (
    <section
      id="about"
      className="bg-[#f6f3ee] px-4 py-20 sm:px-6 lg:px-8"
      aria-labelledby="about-heading"
    >
      <Reveal className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#0f9bb0]">
            About the clinic
          </p>
          <h2
            id="about-heading"
            className="font-serif mt-3 text-4xl text-[#0b1c2c] sm:text-5xl"
          >
            A calmer visit, built around your comfort
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-600 sm:text-lg">
            Dental Care is a neighborhood clinic in Vadodara focused on
            preventive dentistry, gentle treatment, and clear communication. The
            walk from reception to the treatment chair is designed so every
            patient feels informed and at ease.
          </p>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Our mission is simple: deliver precise, compassionate care that
            protects long-term oral health and helps every smile feel confident.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#e6dfd4] bg-white p-5">
              <p className="text-sm font-semibold text-[#0b1c2c]">Credentials</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Experienced clinicians in restorative, cosmetic, and preventive
                dentistry, with a gentle chairside manner for every age.
              </p>
            </div>
            <div className="rounded-2xl border border-[#e6dfd4] bg-white p-5">
              <p className="text-sm font-semibold text-[#0b1c2c]">Approach</p>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Digital imaging, unhurried consultations, and treatment plans
                explained in plain language before care begins.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          {TEAM.map((member) => (
            <article
              key={member.name}
              className="grid overflow-hidden rounded-[1.4rem] border border-[#e6dfd4] bg-white shadow-sm sm:grid-cols-[0.9fr_1.1fr]"
            >
              <div className="relative min-h-40">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 280px"
                />
              </div>
              <div className="flex flex-col justify-center p-5">
                <h3 className="font-serif text-2xl text-[#0b1c2c]">{member.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{member.role}</p>
              </div>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export { AboutSection };
