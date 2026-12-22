"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CLINIC,
  DEFAULT_WHATSAPP_MESSAGE,
  whatsappUrl,
} from "@/lib/clinic";

export type ChapterCaption = {
  at: number;
  title: string;
  description: string;
};

export type CinematicChapterProps = {
  id?: string;
  chapter: string;
  kicker: string;
  videoFramePath: string;
  totalFrames: number;
  captions: ChapterCaption[];
  ariaLabel: string;
  isHero?: boolean;
};

const FRAME_PREFIX = "frame_";
const FRAME_EXTENSION = "webp";
const FRAME_PAD_LENGTH = 4;
const START_INDEX = 1;
const PRELOAD_CONCURRENCY = 8;
const PRELOAD_AHEAD = 24;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildFrameSrc(videoFramePath: string, frameNumber: number) {
  const padded = String(frameNumber).padStart(FRAME_PAD_LENGTH, "0");
  const base = videoFramePath.replace(/\/$/, "");
  return `${base}/${FRAME_PREFIX}${padded}.${FRAME_EXTENSION}`;
}

function captionForProgress(captions: ChapterCaption[], progress: number) {
  let current = captions[0];
  for (const caption of captions) {
    if (progress >= caption.at) current = caption;
  }
  return current;
}

export default function CinematicChapter({
  id,
  chapter,
  kicker,
  videoFramePath,
  totalFrames,
  captions,
  ariaLabel,
  isHero = false,
}: CinematicChapterProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const currentFrameRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const loadingRef = useRef(false);

  const [currentFrame, setCurrentFrame] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(isHero);
  const [isReady, setIsReady] = useState(false);

  const scrollHeightVh = Math.max(240, Math.round(totalFrames * 0.85));
  const activeCaption = captionForProgress(captions, progress);

  const getFrameSrc = useCallback(
    (frameIndex: number) =>
      buildFrameSrc(videoFramePath, frameIndex + START_INDEX),
    [videoFramePath],
  );

  const drawFrame = useCallback(
    (frameIndex: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const tryDraw = (index: number): boolean => {
        const image = imagesRef.current[index];
        if (!image || !loadedRef.current[index]) return false;

        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const imageRatio = image.naturalWidth / image.naturalHeight;
        const canvasRatio = canvasWidth / canvasHeight;

        let drawWidth = canvasWidth;
        let drawHeight = canvasHeight;
        let offsetX = 0;
        let offsetY = 0;

        if (imageRatio > canvasRatio) {
          drawWidth = canvasHeight * imageRatio;
          offsetX = (canvasWidth - drawWidth) / 2;
        } else {
          drawHeight = canvasWidth / imageRatio;
          offsetY = (canvasHeight - drawHeight) / 2;
        }

        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
        return true;
      };

      if (tryDraw(frameIndex)) return;

      for (let offset = 1; offset < totalFrames; offset += 1) {
        if (tryDraw(frameIndex - offset) || tryDraw(frameIndex + offset)) {
          return;
        }
      }
    },
    [totalFrames],
  );

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const parent = canvas.parentElement;
    if (!parent) return;

    const dpr = window.devicePixelRatio || 1;
    const width = parent.clientWidth;
    const height = parent.clientHeight;

    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    drawFrame(currentFrameRef.current);
  }, [drawFrame]);

  const loadFrame = useCallback(
    (frameIndex: number) =>
      new Promise<void>((resolve) => {
        if (frameIndex < 0 || frameIndex >= totalFrames) {
          resolve();
          return;
        }

        if (loadedRef.current[frameIndex] && imagesRef.current[frameIndex]) {
          resolve();
          return;
        }

        const image = new Image();
        image.decoding = "async";
        image.src = getFrameSrc(frameIndex);

        image.onload = () => {
          imagesRef.current[frameIndex] = image;
          loadedRef.current[frameIndex] = true;
          if (frameIndex === 0) setIsReady(true);
          if (frameIndex === currentFrameRef.current) drawFrame(frameIndex);
          resolve();
        };

        image.onerror = () => resolve();
      }),
    [drawFrame, getFrameSrc, totalFrames],
  );

  const preloadAround = useCallback(
    async (centerIndex: number) => {
      if (loadingRef.current) return;
      loadingRef.current = true;

      const queue: number[] = [];
      for (let i = 0; i < totalFrames; i += 1) queue.push(i);
      queue.sort(
        (a, b) => Math.abs(a - centerIndex) - Math.abs(b - centerIndex),
      );

      const workers = Array.from({ length: PRELOAD_CONCURRENCY }, async () => {
        while (queue.length > 0) {
          const next = queue.shift();
          if (next === undefined) break;
          await loadFrame(next);
        }
      });

      await Promise.all(workers);
      loadingRef.current = false;
    },
    [loadFrame, totalFrames],
  );

  const updateFrameFromScroll = useCallback(() => {
    const section = sectionRef.current;
    if (!section || totalFrames <= 0) return;

    const rect = section.getBoundingClientRect();
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const progressed = clamp(-rect.top, 0, scrollable);
    const nextProgress = progressed / scrollable;
    const nextFrame = clamp(
      Math.round(nextProgress * (totalFrames - 1)),
      0,
      totalFrames - 1,
    );

    setProgress(nextProgress);

    if (nextFrame !== currentFrameRef.current) {
      currentFrameRef.current = nextFrame;
      setCurrentFrame(nextFrame);
      drawFrame(nextFrame);
      const lookAhead = clamp(nextFrame + PRELOAD_AHEAD, 0, totalFrames - 1);
      void loadFrame(lookAhead);
    }
  }, [drawFrame, loadFrame, totalFrames]);

  useEffect(() => {
    imagesRef.current = Array.from({ length: totalFrames }, () => null);
    loadedRef.current = Array.from({ length: totalFrames }, () => false);
    currentFrameRef.current = 0;
    setCurrentFrame(0);
    setProgress(0);
    setIsReady(false);
    loadingRef.current = false;
  }, [totalFrames, videoFramePath]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setIsVisible(true);
      },
      { rootMargin: "280px 0px", threshold: 0.01 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    void loadFrame(0).then(() => {
      drawFrame(0);
      void preloadAround(0);
    });
  }, [drawFrame, isVisible, loadFrame, preloadAround]);

  useEffect(() => {
    resizeCanvas();
    const onResize = () => resizeCanvas();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [resizeCanvas]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      rafRef.current = window.requestAnimationFrame(() => {
        updateFrameFromScroll();
        ticking = false;
      });
    };

    updateFrameFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onScroll);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [updateFrameFromScroll]);

  const progressPercent =
    totalFrames > 1 ? Math.round((currentFrame / (totalFrames - 1)) * 100) : 0;

  return (
    <section
      id={id}
      ref={sectionRef}
      className="relative w-full bg-[#07131d]"
      style={{ height: `${scrollHeightVh}vh` }}
      aria-label={ariaLabel}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#07131d]">
        <canvas
          ref={canvasRef}
          className="h-full w-full"
          role="img"
          aria-label={`${ariaLabel}, frame ${currentFrame + START_INDEX} of ${totalFrames}`}
        />

        {!isReady && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#07131d] text-sm tracking-[0.2em] text-white/70 uppercase">
            Loading {kicker}…
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#07131d]/80 via-[#07131d]/25 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07131d]/85 via-transparent to-[#07131d]/35" />

        <div className="absolute inset-x-0 bottom-0 z-10 px-5 pb-10 sm:px-10 sm:pb-14 lg:px-16">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-[#7ee0ee]">
                {chapter} · {kicker}
              </p>
              {isHero ? (
                <h1 className="font-serif mt-4 text-4xl leading-[1.05] text-white sm:text-6xl lg:text-7xl">
                  {activeCaption.title}
                </h1>
              ) : (
                <h2 className="font-serif mt-4 text-4xl leading-[1.05] text-white sm:text-5xl lg:text-6xl">
                  {activeCaption.title}
                </h2>
              )}
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                {activeCaption.description}
              </p>

              {isHero && (
                <div className="pointer-events-auto mt-8 flex flex-wrap gap-3">
                  <a
                    href="/#book"
                    className="rounded-full bg-[#0f9bb0] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-950/30 transition hover:bg-[#0d8799]"
                  >
                    Book Appointment
                  </a>
                  <a
                    href={whatsappUrl(DEFAULT_WHATSAPP_MESSAGE)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                  >
                    WhatsApp the clinic
                  </a>
                  <a
                    href={CLINIC.phoneHref}
                    className="rounded-full px-4 py-3 text-sm font-medium text-white/80 transition hover:text-white"
                  >
                    {CLINIC.phoneDisplay}
                  </a>
                </div>
              )}
            </div>

            <div className="flex items-end gap-6 text-white/80">
              <div className="hidden min-w-40 sm:block">
                <p className="text-[11px] uppercase tracking-[0.24em] text-white/55">
                  Scroll to walk through
                </p>
                <div className="mt-3 h-[2px] w-40 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full bg-[#7ee0ee] transition-[width] duration-150"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.22em]">
                  Scroll
                </span>
                <svg
                  className="h-5 w-5 animate-bounce"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M5 7.5L10 12.5L15 7.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
