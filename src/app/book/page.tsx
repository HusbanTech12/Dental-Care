import type { Metadata } from "next";
import BookingForm from "@/components/BookingForm";

export const metadata: Metadata = {
  title: "Book Appointment | Dental Care",
  description:
    "Book a dental appointment at Dental Care in Vadodara. Share your details and preferred time.",
};

export default function BookPage() {
  return (
    <main className="flex min-h-screen flex-col bg-white pt-[4.5rem]">
      <section
        className="bg-white px-4 py-20 sm:px-6 lg:px-8"
        aria-labelledby="book-heading"
      >
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#0f9bb0]">
            Appointments
          </p>
          <h1
            id="book-heading"
            className="font-serif mt-3 text-4xl text-[#0b1c2c] sm:text-5xl"
          >
            Book your visit
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Share your details, preferred service, and time. The clinic team
            will confirm your appointment shortly.
          </p>
        </div>
        <div className="mt-10">
          <BookingForm />
        </div>
      </section>
    </main>
  );
}
