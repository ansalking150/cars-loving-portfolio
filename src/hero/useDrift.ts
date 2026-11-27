import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { asset } from "./assets";

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

// Preload the all-intra MP4 into a Blob URL once so scrubbing seeks purely in RAM.
let cachedVideoSrc: Promise<string> | null = null;
function getDriftVideoSrc(): Promise<string> {
  if (!cachedVideoSrc) {
    cachedVideoSrc = fetch(asset.driftVideo)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => URL.createObjectURL(blob))
      .catch(() => asset.driftVideo);
  }
  return cachedVideoSrc;
}

/**
 * Scroll-scrubbed hero drift. Scrubs the 24fps all-keyframe garage clip across 0–100%
 * scroll while driving the Figma UI keyframes via CSS custom properties on the stage:
 *   0%  start pose · headline 0 · card 1.00 · roof mask active
 *   45% side profile · headline −40px · card 0.90
 *   90% heavy tire smoke · headline −80px @ 20% · card 0.80 · "Selected work — 01" in
 */
export function useDrift(
  sectionRef: RefObject<HTMLElement | null>,
  stageRef: RefObject<HTMLElement | null>,
  videoRef: RefObject<HTMLVideoElement | null>,
) {
  const playRef = useRef<{ raf: number; stop: () => void } | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    getDriftVideoSrc().then((url) => {
      if (!cancelled) setVideoSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const onVideoError = useCallback(() => {
    setVideoSrc((prev) => (prev !== asset.driftVideo ? asset.driftVideo : prev));
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!section || !stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let target = 0;
    let current = 0;
    let desiredProgress = 0;
    let raf = 0;

    const flushSeek = () => {
      const v = videoRef.current;
      if (!v || v.readyState < 1 || !Number.isFinite(v.duration) || v.duration <= 0) return;
      if (v.seeking) return;
      const maxT = Math.max(0, v.duration - 0.02);
      const nextT = clamp(desiredProgress) * maxT;
      if (Math.abs(v.currentTime - nextT) > 0.004) {
        try {
          v.currentTime = nextT;
        } catch {
          // Media decoder not ready yet; loadeddata/canplay will retry.
        }
      }
    };

    const markReadyAndSync = () => {
      const v = videoRef.current;
      flushSeek();
      if (v && v.readyState >= 2 && !v.seeking) {
        v.dataset.ready = "true";
      }
    };

    const read = () => {
      const dist = section.offsetHeight - window.innerHeight;
      target = dist > 0 ? clamp(-section.getBoundingClientRect().top / dist) : 0;
    };
    const apply = (p: number) => {
      const a = clamp(p / 0.45);
      const b = clamp((p - 0.45) / 0.45);
      const t = clamp((p - 0.72) / 0.18);
      // Fade out the static frame-0 roof mask before the car turns on headlights & rotates (~10%).
      const roof = clamp(1 - p / 0.08);
      const s = stage.style;
      s.setProperty("--roof", roof.toFixed(4));
      s.setProperty("--hy", (-40 * a - 40 * b).toFixed(2));
      s.setProperty("--ho", (1 - 0.8 * b).toFixed(4));
      s.setProperty("--cs", (1 - 0.1 * a - 0.1 * b).toFixed(4));
      s.setProperty("--rail", p.toFixed(4));
      s.setProperty("--lt", t.toFixed(4));
      stage.dataset.handoff = t > 0.5 ? "true" : "false";
      desiredProgress = p;
      flushSeek();
    };
    const tick = () => {
      current += (target - current) * (reduce.matches ? 1 : 0.16);
      if (Math.abs(target - current) < 0.0004) current = target;
      apply(current);
      raf = current === target ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      read();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    if (video) {
      delete video.dataset.ready;
      video.pause();
      video.addEventListener("loadedmetadata", flushSeek);
      video.addEventListener("loadeddata", markReadyAndSync);
      video.addEventListener("canplay", markReadyAndSync);
      video.addEventListener("seeked", markReadyAndSync);
    }

    read();
    current = target;
    apply(current);
    if (video && video.readyState >= 2 && !video.seeking) {
      video.dataset.ready = "true";
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (video) {
        video.removeEventListener("loadedmetadata", flushSeek);
        video.removeEventListener("loadeddata", markReadyAndSync);
        video.removeEventListener("canplay", markReadyAndSync);
        video.removeEventListener("seeked", markReadyAndSync);
      }
      cancelAnimationFrame(raf);
      playRef.current?.stop();
    };
  }, [sectionRef, stageRef, videoRef, videoSrc]);

  const range = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return null;
    const start = section.getBoundingClientRect().top + window.scrollY;
    return { start, end: start + section.offsetHeight - window.innerHeight };
  }, [sectionRef]);

  /** Smooth-scroll to a drift position (0–1). */
  const seek = useCallback(
    (p: number) => {
      const r = range();
      if (!r) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: r.start + (r.end - r.start) * p,
        behavior: reduce ? "auto" : "smooth",
      });
    },
    [range],
  );

  /** PLAY INTRO: drives the scroll through the whole drift; any user input cancels it. */
  const playIntro = useCallback(() => {
    if (playRef.current) {
      playRef.current.stop();
      return;
    }
    const r = range();
    if (!r) return;
    let from = window.scrollY;
    if (from >= r.end - 4 || from < r.start) {
      window.scrollTo({ top: r.start });
      from = r.start;
    }
    const duration = Math.max(1500, (7500 * (r.end - from)) / Math.max(1, r.end - r.start));
    const t0 = performance.now();
    const cancelEvents = ["wheel", "touchstart", "keydown"] as const;
    const stop = () => {
      if (!playRef.current) return;
      cancelAnimationFrame(playRef.current.raf);
      cancelEvents.forEach((e) => window.removeEventListener(e, stop));
      playRef.current = null;
    };
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / duration);
      window.scrollTo({ top: from + (r.end - from) * easeInOut(k) });
      if (k < 1 && playRef.current) playRef.current.raf = requestAnimationFrame(step);
      else stop();
    };
    playRef.current = { raf: requestAnimationFrame(step), stop };
    cancelEvents.forEach((e) => window.addEventListener(e, stop, { passive: true }));
  }, [range]);

  return { seek, playIntro, videoSrc, onVideoError };
}
