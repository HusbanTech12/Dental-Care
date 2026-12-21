export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 px-4 py-10 text-slate-300 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-lg font-semibold text-white">Dental Care</p>
          <p className="mt-1 text-sm">
            Professional dental care in Vadodara, Gujarat.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-4 text-sm">
          <a href="/#about" className="hover:text-white">
            About Us
          </a>
          <a href="/#services" className="hover:text-white">
            Services
          </a>
          <a href="/#location" className="hover:text-white">
            Location
          </a>
          <a href="/#book" className="hover:text-white">
            Book Appointment
          </a>
        </nav>
        <p className="text-sm">© Dental Care. All rights reserved.</p>
      </div>
    </footer>
  );
}

export { Footer };
