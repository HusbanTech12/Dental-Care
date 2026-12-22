import type { Metadata } from "next";
import GallerySection from "@/components/GallerySection";

export const metadata: Metadata = {
  title: "Smile Gallery | Dental Care",
  description:
    "Before and after smile transformations from Dental Care, shown with care.",
};

export default function GalleryPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#f6f3ee] pt-[4.5rem]">
      <GallerySection />
    </main>
  );
}
