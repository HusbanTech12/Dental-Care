import Image from "next/image";

const TEAM = [
  {
    name: "Dr. Asha Mehta",
    role: "Lead Dentist, BDS, MDS",
    image: "/images/doctor-portrait.svg",
  },
  {
    name: "Clinic Care Team",
    role: "Hygienists and patient coordinators",
    image: "/images/clinic-team.svg",
  },
] as const;

export default function AboutSection() {
  return (
    <section
      id="about"
      className="scroll-mt-20 bg-sky-50/70 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      aria-labelledby="about-heading"
    >
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#06b6d4]">
            About Us
          </p>
          <h2
            id="about-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
          >
            A calmer visit, built around your comfort
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            Dental Care is a neighborhood clinic in Vadodara focused on
            preventive dentistry, gentle treatment, and clear communication. Our
            spaces, from reception to the treatment chair, are designed so every
            patient feels informed and at ease.
          </p>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Our mission is simple: deliver precise, compassionate care that
            protects long-term oral health and helps every smile feel confident.
          </p>

          <div className="mt-8 rounded-2xl border border-cyan-100 bg-white p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">
              Doctor credentials
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Dr. Asha Mehta leads the clinic with advanced training in
              restorative and cosmetic dentistry. She combines careful diagnosis
              with a gentle chairside manner for patients of every age.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {TEAM.map((member) => (
            <article
              key={member.name}
              className="overflow-hidden rounded-2xl border border-white bg-white shadow-sm"
            >
              <div className="relative aspect-[4/3] bg-cyan-50">
                <Image
                  src={member.image}
                  alt={member.name}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 420px"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-slate-900">{member.name}</h3>
                <p className="text-sm text-slate-600">{member.role}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export { AboutSection };
