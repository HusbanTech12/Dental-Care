"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STATS = [
  { value: 12, suffix: "+", label: "Years of gentle care" },
  { value: 8000, suffix: "+", label: "Smiles treated" },
  { value: 4.9, suffix: "", label: "Patient rating", decimals: 1 },
  { value: 1, suffix: "", label: "Same-day appointments", display: "Same day" },
] as const;

export default function StatsSection() {
  const ref = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const numbers = root.querySelectorAll<HTMLElement>("[data-count]");

      numbers.forEach((node) => {
        const end = Number(node.dataset.count ?? "0");
        const decimals = Number(node.dataset.decimals ?? "0");
        const suffix = node.dataset.suffix ?? "";
        const display = node.dataset.display;

        if (display) {
          node.textContent = display;
          return;
        }

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          node.textContent = `${end.toFixed(decimals)}${suffix}`;
          return;
        }

        const state = { value: 0 };
        gsap.fromTo(
          state,
          { value: 0 },
          {
            value: end,
            duration: 1.4,
            ease: "power2.out",
            immediateRender: false,
            scrollTrigger: { trigger: root, start: "top 80%" },
            onUpdate: () => {
              node.textContent = `${state.value.toFixed(decimals)}${suffix}`;
            },
          },
        );
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      className="border-y border-[#e6dfd4] bg-[#0b1c2c] px-4 py-12 text-white sm:px-6 lg:px-8"
      aria-label="Clinic highlights"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div key={stat.label} className="text-center lg:text-left">
            <p
              className="font-serif text-4xl text-[#7ee0ee] sm:text-5xl"
              data-count={"value" in stat ? stat.value : 0}
              data-suffix={"suffix" in stat ? stat.suffix : ""}
              data-decimals={"decimals" in stat ? stat.decimals : 0}
              data-display={"display" in stat ? stat.display : undefined}
            >
              {"display" in stat
                ? stat.display
                : `${stat.value}${"suffix" in stat ? stat.suffix : ""}`}
            </p>
            <p className="mt-2 text-sm tracking-wide text-white/70">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
