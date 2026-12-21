"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type VideoOverlayProps = {
  text: string;
  description: string;
};

export type VideoSection3Props = {
  videoFramePath: string;
  totalFrames: number;
};

const FRAME_PREFIX = "frame_";
const FRAME_EXTENSION = "webp";
const FRAME_PAD_LENGTH = 4;
const START_INDEX = 1;
const PRELOAD_CONCURRENCY = 8;
const PRELOAD_AHEAD = 24;

const OVERLAY_TEXT = "Professional Clinic Design - Built for Your Comfort";
const OVERLAY_DESCRIPTION = "Every space designed for your peace of mind.";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildFrameSrc(videoFramePath: string, frameNumber: number) {
  const padded = String(frameNumber).padStart(FRAME_PAD_LENGTH, "0");
  const base = videoFramePath.replace(/\/$/, "");
  return `${base}/${FRAME_PREFIX}${padded}.${FRAME_EXTENSION}`;
}

export function VideoOverlay({ text, description }: VideoOverlayProps) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[15%] min-h-28 flex-col items-center justify-end bg-gradient-to-t from-white/85 to-transparent px-4 pb-8 sm:min-h-[15%] sm:px-10 sm:pb-10">
      <div className="mx-auto w-full max-w-5xl text-center">
        <h2 className="text-lg font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl md:text-3xl lg:text-4xl">
          {text}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-700 sm:mt-2 sm:text-base md:text-lg">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function VideoSection3({
  videoFramePath,
  totalFrames,
}: VideoSection3Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const loadedRef = useRef<boolean[]>([]);
  const currentFrameRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const loadingRef = useRef(false);

  const [currentFrame, setCurrentFrame] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const scrollHeightVh = Math.max(220, Math.round(totalFrames * 0.8));

  const getFrameSrc = useCallback(
    (frameIndex: number) => buildFrameSrc(videoFramePath, frameIndex + START_INDEX),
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

          if (frameIndex === 0) {
            setIsReady(true);
          }

          if (frameIndex === currentFrameRef.current) {
            drawFrame(frameIndex);
          }

          resolve();
        };

        image.onerror = () => {
          resolve();
        };
      }),
    [drawFrame, getFrameSrc, totalFrames],
  );

  const preloadAround = useCallback(
    async (centerIndex: number) => {
      if (loadingRef.current) return;
      loadingRef.current = true;

      const queue: number[] = [];
      for (let i = 0; i < totalFrames; i += 1) {
        queue.push(i);
      }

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
    const progress = progressed / scrollable;
    const nextFrame = clamp(
      Math.round(progress * (totalFrames - 1)),
      0,
      totalFrames - 1,
    );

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
    setIsReady(false);
    loadingRef.current = false;
  }, [totalFrames, videoFramePath]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
        }
      },
      { rootMargin: "240px 0px", threshold: 0.01 },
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
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [updateFrameFromScroll]);

  const displayFrame = currentFrame + START_INDEX;
  const progressPercent =
    totalFrames > 1 ? Math.round((currentFrame / (totalFrames - 1)) * 100) : 0;

  return (
    <div className="w-full bg-white">
      <div
        className="mx-auto flex w-full max-w-6xl items-center gap-4 px-6 py-8 sm:px-10 sm:py-12"
        aria-hidden="true"
      >
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-cyan-200" />
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
        <div className="h-px flex-1 bg-gradient-to-l from-transparent via-slate-300 to-cyan-200" />
      </div>

      <section
        ref={sectionRef}
        className="relative w-full border-t border-slate-200 bg-white pt-4 sm:pt-6"
        style={{ height: `${scrollHeightVh}vh` }}
        aria-label="Dental Care imaging room clinic design walkthrough"
      >
        <div className="sticky top-16 flex h-[calc(100vh-4rem)] w-full items-start justify-center overflow-hidden bg-white px-0 py-2 sm:py-4">
          <div className="relative mx-auto aspect-video h-auto w-[min(100%,calc(100vh*16/9))] max-h-screen overflow-hidden bg-slate-900">
            <canvas
              ref={canvasRef}
              className="h-full w-full"
              role="img"
              aria-label={`${OVERLAY_TEXT}, frame ${displayFrame} of ${totalFrames}`}
            />

            {!isReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900 text-sm text-white/80">
                Loading imaging room…
              </div>
            )}

            <VideoOverlay
              text={OVERLAY_TEXT}
              description={OVERLAY_DESCRIPTION}
            />

            <div className="pointer-events-none absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center text-slate-800">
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
              <span className="sr-only">
                Scroll to explore the imaging room
              </span>
            </div>

            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-white/30"
              aria-hidden="true"
            >
              <div
                className="h-full bg-cyan-500 transition-[width] duration-150"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export { VideoSection3 };
