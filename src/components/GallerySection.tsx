"use client";

import Image from "next/image";
import { useState } from "react";
import Reveal from "@/components/Reveal";

const CASES = [
  {
    name: "Whitening & polish",
    detail: "Brighter enamel with a natural finish.",
    before: "/images/smile-before-1.webp",
    after: "/images/smile-after-1.webp",
  },
  {
    name: "Alignment refresh",
    detail: "A more even smile line after treatment.",
    before: "/images/smile-before-2.webp",
    after: "/images/smile-after-2.webp",
  },
  {
    name: "Smile restoration",
    detail: "Comfort-first care with a confident result.",
    before: "/images/smile-before-3.webp",
    after: "/images/smile-after-3.webp",
  },
] as const;

function BeforeAfterCard({
  item,
}: {
  item: (typeof CASES)[number];
}) {
  const [value, setValue] = useState(52);

  return (
    <article className="overflow-hidden rounded-[1.6rem] border border-[#e6dfd4] bg-white shadow-sm">
      <div className="relative aspect-square overflow-hidden bg-slate-100">
        <Image
          src={item.after}
          alt={`${item.name} after treatment`}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <div
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${value}%` }}
        >
          <div
            className="relative h-full"
            style={{ width: `${10000 / value}%` }}
          >
            <Image
              src={item.before}
              alt={`${item.name} before treatment`}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        </div>
        <div
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
          style={{ left: `${value}%` }}
        />
        <input
          type="range"
          min={8}
          max={92}
          value={value}
          onChange={(event) => setValue(Number(event.target.value))}
          className="absolute inset-x-4 bottom-4 z-10 accent-[#0f9bb0]"
          aria-label={`Compare before and after for ${item.name}`}
        />
        <span className="absolute top-4 left-4 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold tracking-wide text-white uppercase">
          Before
        </span>
        <span className="absolute top-4 right-4 rounded-full bg-[#0f9bb0]/90 px-3 py-1 text-[11px] font-semibold tracking-wide text-white uppercase">
          After
        </span>
      </div>
      <div className="p-5">
        <h3 className="font-serif text-2xl text-[#0b1c2c]">{item.name}</h3>
        <p className="mt-1 text-sm text-slate-600">{item.detail}</p>
      </div>
    </article>
  );
}

export default function GallerySection() {
  return (
    <section
      id="gallery"
      className="bg-[#f6f3ee] px-4 py-20 sm:px-6 lg:px-8"
      aria-labelledby="gallery-heading"
    >
      <Reveal className="mx-auto max-w-6xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#0f9bb0]">
          Smile gallery
        </p>
        <h2
          id="gallery-heading"
          className="font-serif mt-3 max-w-2xl text-4xl text-[#0b1c2c] sm:text-5xl"
        >
          Before and after, shown with care
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
          Drag each slider to compare a sample transformation. Every plan starts
          with a conversation, a clear diagnosis, and a result that still looks
          like you.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {CASES.map((item) => (
            <BeforeAfterCard key={item.name} item={item} />
          ))}
        </div>
      </Reveal>
    </section>
  );
}
