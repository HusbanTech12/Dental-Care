import AboutSection from "@/components/AboutSection";
import BookingForm from "@/components/BookingForm";
import GallerySection from "@/components/GallerySection";
import LocationSection from "@/components/LocationSection";
import PinnedClinicStory from "@/components/PinnedClinicStory";
import ServicesSection from "@/components/ServicesSection";
import StatsSection from "@/components/StatsSection";
import TestimonialsSection from "@/components/TestimonialsSection";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-[#f6f3ee]">
      <div id="home">
        <PinnedClinicStory />
      </div>

      <StatsSection />
      <GallerySection />
      <AboutSection />
      <TestimonialsSection />
      <ServicesSection />
      <LocationSection />

      <section
        id="book"
        className="bg-white px-4 py-20 sm:px-6 lg:px-8"
        aria-labelledby="book-heading"
      >
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#0f9bb0]">
            Appointments
          </p>
          <h2
            id="book-heading"
            className="font-serif mt-3 text-4xl text-[#0b1c2c] sm:text-5xl"
          >
            Book your visit
          </h2>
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
