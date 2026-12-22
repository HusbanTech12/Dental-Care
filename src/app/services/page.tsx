import type { Metadata } from "next";
import ServicesSection from "@/components/ServicesSection";

export const metadata: Metadata = {
  title: "Services | Dental Care",
  description:
    "Dental treatments at Dental Care: cleaning, whitening, restoration, root canal care, imaging, and consultation.",
};

export default function ServicesPage() {
  return (
    <main className="flex min-h-screen flex-col bg-white pt-[4.5rem]">
      <ServicesSection />
    </main>
  );
}
