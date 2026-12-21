export type LocationSectionProps = {
  address?: string;
  phone?: string;
  email?: string;
  hours?: string[];
  mapEmbedUrl?: string;
};

const DEFAULT_MAP_EMBED_URL =
  "https://maps.google.com/maps?q=Alkapuri%20Vadodara%20Gujarat&t=&z=14&ie=UTF8&iwloc=&output=embed";

const DEFAULT_HOURS = [
  "Mon-Fri 9AM-6PM",
  "Sat 10AM-4PM",
  "Sun Closed",
];

export default function LocationSection({
  address = "12, Clinic Avenue, Alkapuri, Vadodara, Gujarat 390007",
  phone = "+91 265 123 4567",
  email = "hello@dentalcare.clinic",
  hours = DEFAULT_HOURS,
  mapEmbedUrl = DEFAULT_MAP_EMBED_URL,
}: LocationSectionProps) {
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
  const phoneHref = `tel:${phone.replace(/[^\d+]/g, "")}`;

  return (
    <section
      id="location"
      className="scroll-mt-20 bg-slate-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
      aria-labelledby="location-heading"
    >
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#06b6d4]">
            Visit Us
          </p>
          <h2
            id="location-heading"
            className="mt-3 text-3xl font-semibold tracking-tight text-slate-900"
          >
            Dental Care
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Find us in Alkapuri, Vadodara. Parking is available nearby, and our
            front desk will help you settle in as soon as you arrive.
          </p>

          <dl className="mt-6 space-y-4 text-sm text-slate-700">
            <div>
              <dt className="font-semibold text-slate-900">Address</dt>
              <dd className="mt-1">{address}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">Phone</dt>
              <dd className="mt-1">
                <a
                  href={phoneHref}
                  className="text-[#0284c7] underline-offset-2 hover:underline"
                >
                  {phone}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">Email</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${email}`}
                  className="text-[#0284c7] underline-offset-2 hover:underline"
                >
                  {email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">Hours</dt>
              <dd className="mt-1 space-y-1">
                {hours.map((entry) => (
                  <p key={entry}>{entry}</p>
                ))}
              </dd>
            </div>
          </dl>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex rounded-full bg-[#06b6d4] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-600"
          >
            Get Directions
          </a>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
          <div className="relative aspect-video max-h-[500px] w-full bg-slate-100">
            <iframe
              title="Dental Care clinic location in Vadodara, Gujarat"
              src={mapEmbedUrl}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export { LocationSection };
