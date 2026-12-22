import Image from "next/image";
import Reveal from "@/components/Reveal";

const SERVICES = [
  {
    title: "Teeth Cleaning",
    description:
      "Gentle preventive cleanings that protect enamel, freshen breath, and keep gums healthy.",
    image: "/images/clinic-lounge.webp",
  },
  {
    title: "Smile Whitening",
    description:
      "Professional whitening plans designed for brighter, natural-looking results with comfort first.",
    image: "/images/smile-after-1.webp",
  },
  {
    title: "Dental Restoration",
    description:
      "Fillings, crowns, and repairs that restore strength, function, and a seamless smile.",
    image: "/images/clinic-chairside.webp",
  },
  {
    title: "Root Canal Care",
    description:
      "Precise endodontic treatment focused on relieving pain and saving natural teeth.",
    image: "/images/clinic-dentist.webp",
  },
  {
    title: "Digital Imaging",
    description:
      "Clear scans and diagnosis so every treatment plan starts with certainty.",
    image: "/images/clinic-imaging.webp",
  },
  {
    title: "Consultation",
    description:
      "Personal exams and treatment planning so every visit starts with clarity and calm.",
    image: "/images/clinic-reception.webp",
  },
] as const;

export default function ServicesSection() {
  return (
    <section
      id="services"
      className="bg-white px-4 py-20 sm:px-6 lg:px-8"
      aria-labelledby="services-heading"
    >
      <Reveal className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#0f9bb0]">
            Treatments
          </p>
          <h2
            id="services-heading"
            className="font-serif mt-3 text-4xl text-[#0b1c2c] sm:text-5xl"
          >
            Complete care for every smile
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            From routine cleanings to restorative work, each treatment is planned
            in a calm, modern setting.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <article
              key={service.title}
              className="group overflow-hidden rounded-[1.5rem] border border-[#ece6dc] bg-[#f6f3ee] shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(max-width: 1024px) 100vw, 33vw"
                />
              </div>
              <div className="p-6">
                <h3 className="font-serif text-2xl text-[#0b1c2c]">
                  {service.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {service.description}
                </p>
                <a
                  href="/#book"
                  className="mt-4 inline-flex text-sm font-semibold text-[#0b7c8d] hover:underline"
                >
                  Book this visit
                </a>
              </div>
            </article>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

export { ServicesSection };
