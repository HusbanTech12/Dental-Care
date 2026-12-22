"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { STORY_CHAPTERS } from "@/lib/chapters";

const FRAME_PREFIX = "frame_";
const FRAME_EXTENSION = "webp";
const FRAME_PAD_LENGTH = 4;
const START_INDEX = 1;
const PRELOAD_CONCURRENCY = 8;
const CHAPTER_SCROLL_VH = 190;

type ChapterCache = {
  images: (HTMLImageElement | null)[];
  loaded: boolean[];
  started: boolean;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildFrameSrc(videoFramePath: string, frameNumber: number) {
  const padded = String(frameNumber).padStart(FRAME_PAD_LENGTH, "0");
  return `${videoFramePath.replace(/\/$/, "")}/${FRAME_PREFIX}${padded}.${FRAME_EXTENSION}`;
}

function createCaches(): ChapterCache[] {
  return STORY_CHAPTERS.map((chapter) => ({
    images: Array.from({ length: chapter.totalFrames }, () => null),
    loaded: Array.from({ length: chapter.totalFrames }, () => false),
    started: false,
  }));
}

export default function PinnedClinicStory() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoPaneRef = useRef<HTMLDivElement | null>(null);
  const canvasARef = useRef<HTMLCanvasElement | null>(null);
  const canvasBRef = useRef<HTMLCanvasElement | null>(null);
  const cachesRef = useRef<ChapterCache[]>(createCaches());
  const activeCanvasRef = useRef<"a" | "b">("a");
  const chapterRef = useRef(0);
  const frameRef = useRef(0);
  const progressRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const [chapterIndex, setChapterIndex] = useState(0);
  const [frameIndex, setFrameIndex] = useState(0);
  const [chapterProgress, setChapterProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [fadeToB, setFadeToB] = useState(false);

  const chapter = STORY_CHAPTERS[chapterIndex];

  const drawOnCanvas = useCallback(
    (canvas: HTMLCanvasElement | null, cacheIndex: number, nextFrame: number) => {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const cache = cachesRef.current[cacheIndex];
      const totalFrames = STORY_CHAPTERS[cacheIndex].totalFrames;

      const tryDraw = (index: number) => {
        const image = cache.images[index];
        if (!image || !cache.loaded[index]) return false;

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

      if (tryDraw(nextFrame)) return;

      for (let offset = 1; offset < totalFrames; offset += 1) {
        if (tryDraw(nextFrame - offset) || tryDraw(nextFrame + offset)) return;
      }
    },
    [],
  );

  const resizeCanvases = useCallback(() => {
    const pane = videoPaneRef.current;
    if (!pane) return;

    const dpr = window.devicePixelRatio || 1;
    const width = pane.clientWidth;
    const height = pane.clientHeight;

    for (const canvas of [canvasARef.current, canvasBRef.current]) {
      if (!canvas) continue;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    }

    const activeCanvas =
      activeCanvasRef.current === "a" ? canvasARef.current : canvasBRef.current;
    drawOnCanvas(activeCanvas, chapterRef.current, frameRef.current);
  }, [drawOnCanvas]);

  const loadFrame = useCallback((cacheIndex: number, nextFrame: number) => {
    return new Promise<void>((resolve) => {
      const chapterData = STORY_CHAPTERS[cacheIndex];
      const cache = cachesRef.current[cacheIndex];
      if (!chapterData || nextFrame < 0 || nextFrame >= chapterData.totalFrames) {
        resolve();
        return;
      }

      if (cache.loaded[nextFrame] && cache.images[nextFrame]) {
        resolve();
        return;
      }

      const image = new Image();
      image.decoding = "async";
      image.src = buildFrameSrc(chapterData.videoFramePath, nextFrame + START_INDEX);
      image.onload = () => {
        cache.images[nextFrame] = image;
        cache.loaded[nextFrame] = true;
        if (cacheIndex === 0 && nextFrame === 0) setIsReady(true);
        if (cacheIndex === chapterRef.current && nextFrame === frameRef.current) {
          const activeCanvas =
            activeCanvasRef.current === "a"
              ? canvasARef.current
              : canvasBRef.current;
          drawOnCanvas(activeCanvas, cacheIndex, nextFrame);
        }
        resolve();
      };
      image.onerror = () => resolve();
    });
  }, [drawOnCanvas]);

  const preloadChapter = useCallback(
    async (cacheIndex: number) => {
      const cache = cachesRef.current[cacheIndex];
      if (!cache || cache.started) return;
      cache.started = true;

      const totalFrames = STORY_CHAPTERS[cacheIndex].totalFrames;
      const queue = Array.from({ length: totalFrames }, (_, index) => index);
      const workers = Array.from({ length: PRELOAD_CONCURRENCY }, async () => {
        while (queue.length > 0) {
          const next = queue.shift();
          if (next === undefined) break;
          await loadFrame(cacheIndex, next);
        }
      });

      await Promise.all(workers);
    },
    [loadFrame],
  );

  const showChapterFrame = useCallback(
    (nextChapter: number, nextFrame: number, localProgress: number) => {
      const previousChapter = chapterRef.current;
      chapterRef.current = nextChapter;
      frameRef.current = nextFrame;

      progressRef.current = localProgress;
      setChapterIndex(nextChapter);
      setFrameIndex(nextFrame);
      setChapterProgress(localProgress);

      const drawActive = () => {
        const activeCanvas =
          activeCanvasRef.current === "a"
            ? canvasARef.current
            : canvasBRef.current;
        drawOnCanvas(activeCanvas, nextChapter, nextFrame);
      };

      if (nextChapter !== previousChapter) {
        const incoming = activeCanvasRef.current === "a" ? "b" : "a";
        const incomingCanvas =
          incoming === "a" ? canvasARef.current : canvasBRef.current;
        drawOnCanvas(incomingCanvas, nextChapter, nextFrame);
        activeCanvasRef.current = incoming;
        setFadeToB(incoming === "b");
      } else {
        drawActive();
      }

      void loadFrame(nextChapter, nextFrame);
      const lookAhead = clamp(
        nextFrame + 18,
        0,
        STORY_CHAPTERS[nextChapter].totalFrames - 1,
      );
      void loadFrame(nextChapter, lookAhead);

      if (localProgress > 0.35 && nextChapter < STORY_CHAPTERS.length - 1) {
        void preloadChapter(nextChapter + 1);
      }
    },
    [drawOnCanvas, loadFrame, preloadChapter],
  );

  const updateFromScroll = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;

    const rect = section.getBoundingClientRect();
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const progressed = clamp(-rect.top, 0, scrollable);
    const storyProgress = progressed / scrollable;
    const raw = storyProgress * STORY_CHAPTERS.length;
    const nextChapter = Math.min(
      STORY_CHAPTERS.length - 1,
      Math.floor(raw === STORY_CHAPTERS.length ? STORY_CHAPTERS.length - 1 : raw),
    );
    const localProgress =
      nextChapter === STORY_CHAPTERS.length - 1
        ? clamp(raw - nextChapter, 0, 1)
        : clamp(raw - nextChapter, 0, 0.999);
    const totalFrames = STORY_CHAPTERS[nextChapter].totalFrames;
    const nextFrame = clamp(
      Math.round(localProgress * (totalFrames - 1)),
      0,
      totalFrames - 1,
    );

    if (
      nextChapter !== chapterRef.current ||
      nextFrame !== frameRef.current ||
      Math.abs(localProgress - progressRef.current) > 0.002
    ) {
      showChapterFrame(nextChapter, nextFrame, localProgress);
    }
  }, [showChapterFrame]);

  useEffect(() => {
    cachesRef.current = createCaches();
    chapterRef.current = 0;
    frameRef.current = 0;
    progressRef.current = 0;
    activeCanvasRef.current = "a";
    setChapterIndex(0);
    setFrameIndex(0);
    setChapterProgress(0);
    setIsReady(false);
    setFadeToB(false);
    void loadFrame(0, 0).then(() => {
      drawOnCanvas(canvasARef.current, 0, 0);
      void preloadChapter(0);
    });
  }, [drawOnCanvas, loadFrame, preloadChapter]);

  useEffect(() => {
    resizeCanvases();
    window.addEventListener("resize", resizeCanvases);
    return () => window.removeEventListener("resize", resizeCanvases);
  }, [resizeCanvases]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      rafRef.current = window.requestAnimationFrame(() => {
        updateFromScroll();
        ticking = false;
      });
    };

    updateFromScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [updateFromScroll]);

  const storyProgress =
    ((chapterIndex + chapterProgress) / STORY_CHAPTERS.length) * 100;

  return (
    <section
      id="tour"
      ref={sectionRef}
      className="relative w-full bg-[#f4f1ea]"
      style={{ height: `${STORY_CHAPTERS.length * CHAPTER_SCROLL_VH}vh` }}
      aria-label="Dental Care clinic walkthrough"
    >
      <div
        ref={videoPaneRef}
        className="sticky top-0 h-screen w-full overflow-hidden bg-[#f4f1ea]"
      >
        <canvas
          ref={canvasARef}
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
            fadeToB ? "opacity-0" : "opacity-100"
          }`}
          role="img"
          aria-label={`${chapter.ariaLabel}, frame ${frameIndex + START_INDEX} of ${chapter.totalFrames}`}
        />
        <canvas
          ref={canvasBRef}
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
            fadeToB ? "opacity-100" : "opacity-0"
          }`}
          aria-hidden="true"
        />

        {!isReady && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#f4f1ea] text-sm tracking-[0.2em] text-[#0b1c2c]/60 uppercase">
            Loading clinic tour…
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[38%] bg-gradient-to-t from-white via-white/88 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 z-20 px-5 pb-8 sm:px-10 sm:pb-10 lg:px-14">
          <div className="max-w-4xl">
            {chapterIndex === 0 ? (
              <h1 className="font-serif text-3xl leading-[1.05] text-[#0b1c2c] sm:text-4xl lg:text-5xl">
                {chapter.title}
              </h1>
            ) : (
              <h2 className="font-serif text-3xl leading-[1.05] text-[#0b1c2c] sm:text-4xl lg:text-5xl">
                {chapter.title}
              </h2>
            )}
            <p className="mt-2 max-w-2xl text-sm text-[#0b1c2c]/80 sm:text-lg">
              {chapter.line}
            </p>
          </div>

          <p className="mt-6 text-center text-[11px] font-semibold tracking-[0.28em] text-[#0b1c2c]/70 uppercase">
            Scroll down to explore
          </p>
        </div>

        <div className="absolute inset-x-0 bottom-0 z-30 h-[3px] bg-[#0b1c2c]/10">
          <div
            className="h-full bg-[#0b1c2c] transition-[width] duration-150"
            style={{ width: `${storyProgress}%` }}
          />
        </div>
      </div>
    </section>
  );
}
