import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { MobileReveal } from "../components/MobileReveal";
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
  const manualPlayingRef = useRef(false);
  const tweenRafRef = useRef<number>(0);

  const [videoSrc, setVideoSrc] = useState<string>(asset.driftVideo);
  const [driftState, setDriftState] = useState<"idle" | "playing" | "ended">("idle");

  // Load blob URL for instant iOS/mobile frame seeking without network stalls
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

  // Auto scroll-driven drift bound directly to Section 02 viewport progress (NO position: sticky)
  useEffect(() => {
    const section = sectionRef.current;
    const video = videoRef.current;
    if (!section || !video) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let target = 0;
    let current = 0;
    let raf = 0;

    const flushSeek = () => {
      if (manualPlayingRef.current) return;
      if (video.readyState < 1 || !Number.isFinite(video.duration) || video.duration <= 0) return;
      if (video.seeking) return;
      const maxT = Math.max(0, video.duration - 0.02);
      const nextT = clamp(current) * maxT;
      if (Math.abs(video.currentTime - nextT) > 0.008) {
        try {
          video.currentTime = nextT;
        } catch {
          // Ignore until decoder settles
        }
      }
    };

    const markReady = () => {
      if (video.readyState >= 2 && !video.seeking) {
        video.dataset.ready = "true";
      }
      flushSeek();
    };

    const readProgress = () => {
      const rect = section.getBoundingClientRect();
      const vh = Math.max(1, window.innerHeight);
      // Maps smoothly 0% -> 100% as Section 02 travels across the mobile viewport
      target = clamp((vh * 0.92 - rect.top) / (vh * 0.78 + rect.height * 0.45));
    };

    const tick = () => {
      current += (target - current) * (reduceMotion ? 1 : 0.18);
      if (Math.abs(target - current) < 0.001) current = target;
      flushSeek();
      raf = current === target ? 0 : requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (manualPlayingRef.current) return;
      readProgress();
      if (!raf) raf = requestAnimationFrame(tick);
    };

    video.pause();
    video.addEventListener("loadedmetadata", flushSeek);
    video.addEventListener("loadeddata", markReady);
    video.addEventListener("canplay", markReady);
    video.addEventListener("seeked", markReady);

    readProgress();
    current = target;
    markReady();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      video.removeEventListener("loadedmetadata", flushSeek);
      video.removeEventListener("loadeddata", markReady);
      video.removeEventListener("canplay", markReady);
      video.removeEventListener("seeked", markReady);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(tweenRafRef.current);
    };
  }, [videoSrc]);

  const onVideoError = useCallback(() => {
    setVideoSrc((prev) => (prev !== asset.driftVideo ? asset.driftVideo : prev));
  }, []);

  const handlePlayDrift = () => {
    const video = videoRef.current;
    cancelAnimationFrame(tweenRafRef.current);

    if (driftState === "playing") {
      manualPlayingRef.current = false;
      video?.pause();
      setDriftState("ended");
      return;
    }

    if (video) {
      try {
        manualPlayingRef.current = true;
        video.muted = true;
        video.playsInline = true;
        video.currentTime = 0;
        video.dataset.ready = "true";
        const playPromise = video.play();
        setDriftState("playing");

        const onEnded = () => {
          manualPlayingRef.current = false;
          setDriftState("ended");
        };
        video.addEventListener("ended", onEnded, { once: true });

        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            const start = performance.now();
            const dur = 3500;
            const step = (now: number) => {
              const p = Math.min(1, (now - start) / dur);
              if (video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0) {
                video.currentTime = p * Math.max(0, video.duration - 0.02);
              }
              if (p < 1) {
                tweenRafRef.current = requestAnimationFrame(step);
              } else {
                manualPlayingRef.current = false;
                setDriftState("ended");
              }
            };
            tweenRafRef.current = requestAnimationFrame(step);
          });
        }
        return;
      } catch {
        manualPlayingRef.current = false;
      }
    }

    setDriftState("ended");
  };

  return (
    <section
      id="drift"
      ref={sectionRef}
      aria-labelledby="machine-heading-mobile"
      className="no-ios-callout relative overflow-hidden border-t border-surface bg-bg py-20 select-none"
    >
      {/* Subtle telemetry grid + localized pulsing taillight crimson ambience */}
      <div aria-hidden className="bg-telemetry-grid pointer-events-none absolute inset-0" />

      <div className="relative z-10 mx-auto flex w-full max-w-[480px] flex-col">
        <MobileReveal className="px-6">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="dot-pulse size-1.5 rounded-full bg-crimson" />
            <span className={`${isRTL ? "label-ar" : "label-mono"} text-muted`}>
              {t.drift.tag}
            </span>
          </div>
          <h2
            id="machine-heading-mobile"
            className={`${
              isRTL ? "type-ar-display" : "type-display-wrap"
            } mt-3 text-[clamp(24px,6.8vw,32px)] leading-[1.08] text-ink`}
          >
            {t.drift.heading}
          </h2>
        </MobileReveal>

        <div
          dir="ltr"
          className="relative mt-10 aspect-[390/219] w-full overflow-hidden"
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

        {/* Mobile Drift Telemetry + Play / Replay Trigger */}
        <div className="mx-6 mt-10 flex items-center justify-between border-t border-hairline pt-5">
          <span className={`${isRTL ? "label-ar" : "caption-mono"} text-muted`}>
            <span className="text-ink">{t.drift.ridePrefix}</span>
            <span dir="ltr">{t.drift.rideMobileModel}</span>
          </span>
          <button
            type="button"
            onClick={handlePlayDrift}
            className={`${
              isRTL ? "label-ar" : "label-mono"
            } flex cursor-pointer items-center gap-2 rounded-full border border-hairline bg-surface px-4 py-2.5 text-ink transition-colors duration-200 ${
              driftState === "playing" ? "border-crimson bg-crimson/15" : ""
            }`}
          >
            {driftState === "playing" ? (
              <>
                <span aria-hidden className="size-2 bg-crimson" />
                {t.drift.playingMobile}
              </>
            ) : driftState === "ended" ? (
              <>
                <span aria-hidden className="text-[11px] leading-none">↻</span>
                {t.drift.replayDriftMobile}
              </>
            ) : (
              <>
                <img src={asset.play} alt="" aria-hidden className="h-2.5 w-2" />
                {t.drift.playDriftMobile}
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
