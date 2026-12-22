import { CLINIC, DEFAULT_WHATSAPP_MESSAGE, whatsappUrl } from "@/lib/clinic";
import Reveal from "@/components/Reveal";

export default function LocationSection() {
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(CLINIC.address)}`;

  return (
    <section
      id="location"
      className="bg-[#f6f3ee] px-4 py-20 sm:px-6 lg:px-8"
      aria-labelledby="location-heading"
    >
      <Reveal className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
        <div className="rounded-[1.6rem] border border-[#e6dfd4] bg-white p-7 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#0f9bb0]">
            Visit us
          </p>
          <h2
            id="location-heading"
            className="font-serif mt-3 text-4xl text-[#0b1c2c]"
          >
            {CLINIC.name}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Find us in Alkapuri, Vadodara. Parking is available nearby, and the
            front desk will help you settle in as soon as you arrive.
          </p>

          <dl className="mt-6 space-y-4 text-sm text-slate-700">
            <div>
              <dt className="font-semibold text-[#0b1c2c]">Address</dt>
              <dd className="mt-1">{CLINIC.address}</dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0b1c2c]">Phone</dt>
              <dd className="mt-1">
                <a
                  href={CLINIC.phoneHref}
                  className="text-[#0b7c8d] underline-offset-2 hover:underline"
                >
                  {CLINIC.phoneDisplay}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0b1c2c]">Email</dt>
              <dd className="mt-1">
                <a
                  href={`mailto:${CLINIC.email}`}
                  className="text-[#0b7c8d] underline-offset-2 hover:underline"
                >
                  {CLINIC.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#0b1c2c]">Hours</dt>
              <dd className="mt-1 space-y-1">
                {CLINIC.hours.map((entry) => (
                  <p key={entry}>{entry}</p>
                ))}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-full bg-[#0f9bb0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0d8799]"
            >
              Get Directions
            </a>
            <a
              href={whatsappUrl(DEFAULT_WHATSAPP_MESSAGE)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex rounded-full border border-[#0f9bb0]/30 px-5 py-2.5 text-sm font-semibold text-[#0b7c8d] transition hover:bg-[#0f9bb0]/10"
            >
              WhatsApp
            </a>
          </div>
        </div>

        <div className="overflow-hidden rounded-[1.6rem] border border-[#e6dfd4] shadow-sm">
          <div className="relative aspect-video max-h-[500px] w-full bg-slate-100">
            <iframe
              title="Dental Care clinic location in Vadodara, Gujarat"
              src={CLINIC.mapEmbedUrl}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export { LocationSection };
