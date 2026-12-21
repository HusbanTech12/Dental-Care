"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

export type VideoScrubberProps = {
  videoFramePath: string;
  totalFrames: number;
  className?: string;
  frameFilePrefix?: string;
  frameExtension?: string;
  framePadLength?: number;
  startIndex?: number;
  scrollHeightVh?: number;
  ariaLabel?: string;
  children?: ReactNode;
};

const PRELOAD_CONCURRENCY = 8;
const PRELOAD_AHEAD = 24;

function buildFrameSrc(
  videoFramePath: string,
  frameNumber: number,
  prefix: string,
  padLength: number,
  extension: string,
) {
  const padded = String(frameNumber).padStart(padLength, "0");
  const base = videoFramePath.replace(/\/$/, "");
  return `${base}/${prefix}${padded}.${extension}`;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export default function VideoScrubber({
  videoFramePath,
  totalFrames,
  className = "",
  frameFilePrefix = "frame_",
  frameExtension = "webp",
  framePadLength = 4,
  startIndex = 1,
  scrollHeightVh,
  ariaLabel = "Clinic walkthrough video",
  children,
}: VideoScrubberProps) {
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

  const resolvedScrollHeight =
    scrollHeightVh ?? Math.max(220, Math.round(totalFrames * 0.8));

  const getFrameSrc = useCallback(
    (frameIndex: number) =>
      buildFrameSrc(
        videoFramePath,
        frameIndex + startIndex,
        frameFilePrefix,
        framePadLength,
        frameExtension,
      ),
    [
      frameExtension,
      frameFilePrefix,
      framePadLength,
      startIndex,
      videoFramePath,
    ],
  );

  const drawFrame = useCallback((frameIndex: number) => {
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
  }, [totalFrames]);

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
    let active = true;

    const tick = () => {
      if (!active) return;
      updateFrameFromScroll();
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const onScroll = () => {
      updateFrameFromScroll();
    };

    updateFrameFromScroll();
    rafRef.current = window.requestAnimationFrame(tick);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onScroll, { passive: true });

    return () => {
      active = false;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [updateFrameFromScroll]);

  const progressPercent =
    totalFrames > 1 ? Math.round((currentFrame / (totalFrames - 1)) * 100) : 0;

  return (
    <section
      ref={sectionRef}
      className={`relative w-full ${className}`}
      style={{ height: `${resolvedScrollHeight}vh` }}
      aria-label={ariaLabel}
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center bg-slate-950">
        <div className="relative aspect-video w-full max-h-screen overflow-hidden bg-slate-900">
          <canvas
            ref={canvasRef}
            className="h-full w-full"
            role="img"
            aria-label={`${ariaLabel}, frame ${currentFrame + startIndex} of ${totalFrames}`}
          />

          {!isReady && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900 text-sm text-white/80">
              Loading frames…
            </div>
          )}

          {children}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[15%] bg-gradient-to-t from-white/85 to-transparent" />

          <div className="pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 text-slate-700">
            <span className="text-xs font-medium tracking-wide">
              Scroll to explore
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
  );
}

export { VideoScrubber };
