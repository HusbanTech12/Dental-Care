import type { Metadata } from "next";
import LocationSection from "@/components/LocationSection";

export const metadata: Metadata = {
  title: "Visit | Dental Care",
  description:
    "Find Dental Care in Alkapuri, Vadodara. Address, hours, map, and directions.",
};

export default function VisitPage() {
  return (
    <main className="flex min-h-screen flex-col bg-[#f6f3ee] pt-[4.5rem]">
      <LocationSection />
    </main>
  );
}
