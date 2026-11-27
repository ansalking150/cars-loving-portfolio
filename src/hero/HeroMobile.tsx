import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { asset } from "./assets";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

const bandMediaStyle: CSSProperties = {
  left: "-13.59%",
  top: "-21.0%",
  width: "131.28%",
  height: "131.51%",
};

export function HeroMobile() {
  const { isRTL, t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  const [videoSrc, setVideoSrc] = useState<string>(asset.driftVideo);

  // Preload MP4 into a Blob URL once so iOS/mobile seeking happens purely in RAM
  useEffect(() => {
    let cancelled = false;
    let blobUrl: string | null = null;
    fetch(asset.driftVideo)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        blobUrl = URL.createObjectURL(blob);
        setVideoSrc(blobUrl);
      })
      .catch(() => {
        // Keep asset.driftVideo fallback
      });
    return () => {
      cancelled = true;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, []);

  // iOS Safari Unlock Hook: silently unlock video playback on the very first touch anywhere on the page
  useEffect(() => {
    const unlock = () => {
      const video = videoRef.current;
      if (!video) return;
      video.muted = true;
      video.playsInline = true;
      const p = video.play();
      if (p && typeof p.then === "function") {
        p.then(() => {
          video.pause();
          if (video.readyState >= 2) {
            video.dataset.ready = "true";
          }
        }).catch(() => {
          // Ignore if browser rejects premature unlock
        });
      }
    };

    window.addEventListener("touchstart", unlock, { once: true, passive: true });
    return () => window.removeEventListener("touchstart", unlock);
  }, [videoSrc]);

  // 100% scroll-driven drift across the 220svh runway with smooth lerp & iOS seek-freeze guard
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = 0;
    let current = 0;
    let raf = 0;

    const updateTelemetry = (p: number) => {
      const pct = Math.round(clamp(p) * 100);
      if (pctRef.current) {
        pctRef.current.textContent = `DRIFT // ${String(pct).padStart(2, "0")}%`;
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${clamp(p).toFixed(4)})`;
      }
    };

    const syncVideoFrame = () => {
      if (
        video.readyState >= 2 &&
        !video.seeking &&
        Number.isFinite(video.duration) &&
        video.duration > 0
      ) {
        if (video.dataset.ready !== "true") {
          video.dataset.ready = "true";
        }
        const maxT = Math.max(0, video.duration - 0.02);
        const targetTime = clamp(current) * maxT;
        if (Math.abs(video.currentTime - targetTime) > 0.025) {
          try {
            video.currentTime = targetTime;
          } catch {
            // Decoder not ready yet
          }
        }
      }
    };

    const readScrollProgress = () => {
      const dist = section.offsetHeight - window.innerHeight;
      target = dist > 0 ? clamp(-section.getBoundingClientRect().top / dist) : 0;
    };

    const tick = () => {
      current += (target - current) * (reduceMotion ? 1 : 0.16);
      if (Math.abs(target - current) < 0.0005) current = target;
      updateTelemetry(current);
      syncVideoFrame();
      raf = current === target ? 0 : requestAnimationFrame(tick);
    };

    const onScroll = () => {
      readScrollProgress();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMediaReady = () => {
      if (video.readyState >= 2 && !video.seeking) {
        video.dataset.ready = "true";
      }
      syncVideoFrame();
    };

    video.pause();
    video.addEventListener("loadeddata", onMediaReady);
    video.addEventListener("canplay", onMediaReady);
    video.addEventListener("seeked", onMediaReady);

    readScrollProgress();
    current = target;
    updateTelemetry(current);
    onMediaReady();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      video.removeEventListener("loadeddata", onMediaReady);
      video.removeEventListener("canplay", onMediaReady);
      video.removeEventListener("seeked", onMediaReady);
      cancelAnimationFrame(raf);
    };
  }, [videoSrc]);

  const onVideoError = useCallback(() => {
    setVideoSrc((prev) => (prev !== asset.driftVideo ? asset.driftVideo : prev));
  }, []);

  return (
    <section
      id="drift"
      ref={sectionRef}
      aria-labelledby="machine-heading-mobile"
      className="no-ios-callout relative h-[220svh] border-t border-surface bg-bg select-none"
    >
      <div
        className="sticky top-0 mx-auto flex h-svh w-full max-w-[480px] flex-col justify-between overflow-hidden pt-[84px]"
        style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
      >
        {/* Subtle telemetry grid */}
        <div aria-hidden className="bg-telemetry-grid pointer-events-none absolute inset-0" />

        {/* Section Header (no scale/filter/will-change transforms on text for crisp iOS Safari rendering) */}
        <div className="relative z-10 shrink-0 px-5">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="dot-pulse size-1.5 rounded-full bg-crimson" />
            <span className={`${isRTL ? "label-ar" : "label-mono"} text-muted`}>
              {t.drift.tag}
            </span>
          </div>
          <h2
            id="machine-heading-mobile"
            style={{ wordBreak: "normal" }}
            className={`${
              isRTL ? "type-ar-display" : "type-display-wrap"
            } mt-3 text-[clamp(1.5rem,6.8vw,2.2rem)] leading-[1.08] text-ink`}
          >
            {t.drift.heading}
          </h2>
        </div>

        {/* Center Drift Visual Band */}
        <div
          dir="ltr"
          className="relative z-10 aspect-[390/219] w-full shrink-0 overflow-hidden"
        >
          {/* Subtle pulsing crimson ambient glow behind AMG taillights */}
          <div
            aria-hidden
            className="dot-pulse pointer-events-none absolute top-[54%] right-[14%] h-24 w-44 -translate-y-1/2 rounded-full blur-2xl"
            style={{
              background:
                "radial-gradient(circle, rgba(200, 16, 46, 0.34) 0%, rgba(200, 16, 46, 0) 72%)",
            }}
          />

          <img
            src={asset.drift0}
            alt="Mercedes-AMG GT Black Series in a dark parking garage"
            className="absolute max-w-none object-cover select-none"
            style={bandMediaStyle}
            draggable={false}
          />
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            playsInline
            webkit-playsinline="true"
            preload="auto"
            disablePictureInPicture
            aria-hidden
            onError={onVideoError}
            className="absolute max-w-none object-cover opacity-0 transition-opacity duration-150 select-none data-[ready=true]:opacity-100"
            style={bandMediaStyle}
          />
          <span className="pointer-events-none absolute inset-x-0 top-0 h-[29.2%] bg-gradient-to-b from-bg to-bg/0" />
          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[32.9%] bg-gradient-to-b from-bg/0 to-bg" />
          <span className="pointer-events-none absolute inset-y-0 left-0 w-[10.26%] bg-gradient-to-r from-bg to-bg/0" />
          <span className="pointer-events-none absolute inset-y-0 right-0 w-[10.26%] bg-gradient-to-r from-bg/0 to-bg" />
        </div>

        {/* Bottom Telemetry Bar: Ride Label + Live Scroll Progress Readout & Crimson Scrubber */}
        <div className="relative z-10 mx-5 shrink-0 border-t border-hairline pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className={`${isRTL ? "label-ar" : "caption-mono"} text-muted`}>
              <span className="text-ink">{t.drift.ridePrefix}</span>
              <span dir="ltr">{t.drift.rideMobileModel}</span>
            </span>

            <span
              ref={pctRef}
              dir="ltr"
              className="label-mono text-[11px] text-ink tabular-nums"
            >
              DRIFT // 00%
            </span>
          </div>

          <div
            aria-hidden
            dir="ltr"
            className="mt-3 h-[2px] w-full overflow-hidden bg-divider"
          >
            <span
              ref={barRef}
              className="block h-full w-full origin-left bg-crimson"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
