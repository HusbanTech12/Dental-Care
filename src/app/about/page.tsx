import type { Metadata } from "next";
import AboutSection from "@/components/AboutSection";
import TestimonialsSection from "@/components/TestimonialsSection";

export const metadata: Metadata = {
  title: "About | Dental Care",
  description:
    "Learn about Dental Care in Vadodara: the clinic story, team, and comfort-first approach.",
};

export default function AboutPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#f6f3ee] pt-[4.5rem]">
      <AboutSection />
      <TestimonialsSection />
    </main>
  );
}
