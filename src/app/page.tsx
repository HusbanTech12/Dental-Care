import dynamic from "next/dynamic";
import AboutSection from "@/components/AboutSection";
import Footer from "@/components/Footer";
import LocationSection from "@/components/LocationSection";
import Navigation from "@/components/Navigation";
import ServicesSection from "@/components/ServicesSection";
import VideoSection1 from "@/components/VideoSection1";

function SectionFallback({ label }: { label: string }) {
  return (
    <div
      className="flex min-h-[50vh] items-center justify-center bg-white px-4 text-sm text-slate-500"
      role="status"
    >
      Loading {label}…
    </div>
  );
}

const VideoSection2 = dynamic(() => import("@/components/VideoSection2"), {
  loading: () => <SectionFallback label="waiting lounge" />,
});
const VideoSection3 = dynamic(() => import("@/components/VideoSection3"), {
  loading: () => <SectionFallback label="imaging room" />,
});
const VideoSection4 = dynamic(() => import("@/components/VideoSection4"), {
  loading: () => <SectionFallback label="treatment chair" />,
});
const BookingForm = dynamic(() => import("@/components/BookingForm"), {
  loading: () => <SectionFallback label="booking form" />,
});

const PAGE_SECTIONS = [
  "home",
  "videos",
  "gallery",
  "about",
  "services",
  "location",
  "book",
];

export default function Home() {
  return (
    <>
      <Navigation sections={PAGE_SECTIONS} />
      <main className="flex min-h-screen flex-col bg-white">
        <div id="home" className="scroll-mt-20">
          <VideoSection1
            videoFramePath="/video/frames_video_one"
            totalFrames={300}
            overlayTitle="Dental Care - Professional Dental Care"
            overlayDescription="Your journey to perfect smiles starts here."
          />
        </div>

        <div id="gallery" className="scroll-mt-20">
          <VideoSection2
            videoFramePath="/video/frames_video_two"
            totalFrames={300}
            overlayTitle="See Our Smile Transformations - Before & After Results"
            overlayDescription="Join hundreds of satisfied patients who achieved their dream smiles."
          />
        </div>
        <div id="imaging" className="scroll-mt-20">
          <VideoSection3
            videoFramePath="/video/frames_video_three"
            totalFrames={300}
          />
        </div>
        <div id="treatment" className="scroll-mt-20">
          <VideoSection4
            videoFramePath="/video/frames_video_four"
            totalFrames={300}
            overlayTitle="Expert Chairside Care - Gentle, Precise Treatment"
            overlayDescription="Watch our team deliver comfortable care at every visit."
          />
        </div>

        <AboutSection />
        <ServicesSection />
        <LocationSection />

        <section
          id="book"
          className="scroll-mt-20 bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
          aria-labelledby="book-heading"
        >
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#06b6d4]">
              Appointments
            </p>
            <h2
              id="book-heading"
              className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl"
            >
              Book your visit
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              Share your name, contact details, and preferred date and time. Our
              team will confirm your appointment shortly.
            </p>
          </div>
          <div className="mt-10">
            <BookingForm />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
