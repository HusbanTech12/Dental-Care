const SERVICES = [
  {
    title: "Teeth Cleaning",
    description:
      "Gentle preventive cleanings that protect enamel, freshen breath, and keep gums healthy.",
    icon: (
      <path
        d="M12 3c2.5 0 4.5 1.6 4.5 4.2 0 1.6-.6 2.7-1.2 4.1-.7 1.6-1 3.3-1 5.2 0 2.2-.8 4.5-2.3 4.5s-2.3-2.3-2.3-4.5c0-1.9-.3-3.6-1-5.2C8.1 9.9 7.5 8.8 7.5 7.2 7.5 4.6 9.5 3 12 3Z"
        fill="currentColor"
      />
    ),
  },
  {
    title: "Smile Whitening",
    description:
      "Professional whitening plans designed for brighter, natural-looking results with comfort first.",
    icon: (
      <path
        d="M12 2.5 13.8 8l5.7.2-4.5 3.6 1.6 5.5L12 14.6 7.4 17.3 9 11.8 4.5 8.2 10.2 8 12 2.5Z"
        fill="currentColor"
      />
    ),
  },
  {
    title: "Dental Restoration",
    description:
      "Fillings, crowns, and repairs that restore strength, function, and a seamless smile.",
    icon: (
      <path
        d="M4 12.5 9.5 18 20 6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: "Root Canal Care",
    description:
      "Precise endodontic treatment focused on relieving pain and saving natural teeth.",
    icon: (
      <path
        d="M12 4v16M8 8h8M7 16h10"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    ),
  },
  {
    title: "Orthodontics",
    description:
      "Alignment solutions that improve bite, comfort, and long-term oral health.",
    icon: (
      <path
        d="M5 12h14M8 8l-3 4 3 4M16 8l3 4-3 4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: "Consultation",
    description:
      "Personal exams and treatment planning so every visit starts with clarity and calm.",
    icon: (
      <path
        d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6A2.5 2.5 0 0 1 16.5 15H11l-4 4v-4H7.5A2.5 2.5 0 0 1 5 12.5v-6Z"
        fill="currentColor"
      />
    ),
  },
] as const;

export default function ServicesSection() {
  return (
    <section
      id="services"
      className="scroll-mt-20 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      aria-labelledby="services-heading"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#06b6d4]">
            Treatments
          </p>
          <h2
            id="services-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
          >
            Complete care for every smile
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            From routine cleanings to restorative work, our clinic offers
            thoughtful treatments in a calm, modern setting.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service) => (
            <article
              key={service.title}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-200 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-[#0284c7]">
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  aria-hidden="true"
                >
                  {service.icon}
                </svg>
              </div>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                {service.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {service.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export { ServicesSection };
