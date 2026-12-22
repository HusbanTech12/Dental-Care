import Link from "next/link";
import { CLINIC, DEFAULT_WHATSAPP_MESSAGE, whatsappUrl } from "@/lib/clinic";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0b1c2c] px-4 py-12 text-slate-300 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-3">
        <div>
          <p className="font-serif text-3xl text-white">{CLINIC.name}</p>
          <p className="mt-2 text-sm leading-relaxed">
            Gentle dentistry and cinematic clinic care in Vadodara, Gujarat.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <Link href="/#about" className="hover:text-white">
            About
          </Link>
          <Link href="/#services" className="hover:text-white">
            Services
          </Link>
          <Link href="/#gallery" className="hover:text-white">
            Smile gallery
          </Link>
          <Link href="/#location" className="hover:text-white">
            Location
          </Link>
          <Link href="/#book" className="hover:text-white">
            Book Appointment
          </Link>
        </nav>
        <div className="text-sm">
          <p>{CLINIC.address}</p>
          <a href={CLINIC.phoneHref} className="mt-2 block hover:text-white">
            {CLINIC.phoneDisplay}
          </a>
          <a href={`mailto:${CLINIC.email}`} className="mt-1 block hover:text-white">
            {CLINIC.email}
          </a>
          <a
            href={whatsappUrl(DEFAULT_WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex text-[#7ee0ee] hover:underline"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-6xl text-sm text-white/50">
        © Dental Care. All rights reserved.
      </p>
    </footer>
  );
}

export { Footer };
