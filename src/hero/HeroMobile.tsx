import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { asset } from "./assets";
import { useDrift } from "./useDrift";

const U = (n: number) => `calc(var(--u) * ${n})`;
const bandMediaStyle: CSSProperties = {
  left: "-13.59%",
  top: "-21.0%",
  width: "131.28%",
  height: "131.51%",
};

export function HeroMobile() {
  const { isRTL, t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const tweenRafRef = useRef<number>(0);
  const [driftState, setDriftState] = useState<"idle" | "playing" | "ended">("idle");
  const { videoSrc, onVideoError } = useDrift(sectionRef, stageRef, videoRef);

  useEffect(() => {
    return () => cancelAnimationFrame(tweenRafRef.current);
  }, []);

  const handlePlayDrift = () => {
    const video = videoRef.current;
    cancelAnimationFrame(tweenRafRef.current);

    if (driftState === "playing") {
      video?.pause();
      setDriftState("ended");
      return;
    }

    if (video) {
      try {
        video.muted = true;
        video.playsInline = true;
        video.currentTime = 0;
        video.dataset.ready = "true";
        const playPromise = video.play();
        setDriftState("playing");

        const onEnded = () => {
          setDriftState("ended");
        };
        video.addEventListener("ended", onEnded, { once: true });

        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            // Fallback rAF progress tween over 3.5s if mobile browser blocks native video.play()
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
                setDriftState("ended");
              }
            };
            tweenRafRef.current = requestAnimationFrame(step);
          });
        }
        return;
      } catch {
        // Fallback below
      }
    }

    setDriftState("ended");
  };

  return (
    <section
      id="drift"
      ref={sectionRef}
      aria-labelledby="machine-heading-mobile"
      className="relative h-[280svh] border-t border-surface"
    >
      <div
        ref={stageRef}
        className="sticky top-0 mx-auto h-svh w-full max-w-[480px] overflow-hidden [container-type:size]"
      >
        <div
          className="relative flex h-full flex-col"
          style={{ "--u": "min(calc(100cqw / 390), calc(100cqh / 844))" } as CSSProperties}
        >
          {/* Spacer below fixed Navbar */}
          <div className="shrink-0" style={{ height: U(88) }} />

          <div className="shrink-0" style={{ paddingInline: U(24) }}>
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
              } mt-3 text-[clamp(22px,6.4vw,30px)] text-ink`}
            >
              {t.drift.heading}
            </h2>
          </div>

          <div className="flex-1" style={{ minHeight: U(24) }} />

          <div
            dir="ltr"
            className="relative aspect-[390/219] w-full shrink-0 overflow-hidden"
          >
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

          <div className="flex-1" style={{ minHeight: U(24) }} />

          {/* Mobile Drift Telemetry + Play Intro Bar */}
          <div
            className="flex shrink-0 items-center justify-between border-t border-hairline"
            style={{ height: U(72), marginInline: U(24), marginBottom: U(16) }}
          >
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
      </div>
    </section>
  );
}
