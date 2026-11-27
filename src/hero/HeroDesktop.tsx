import { useRef, type CSSProperties } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { asset } from "./assets";
import { useDrift } from "./useDrift";

// The stage maps the 1440×900 Figma frame onto any landscape viewport:
// --s = px per design unit, --x0/--y0 = offset of the design frame inside the stage.
const S = (n: number | string) => `calc(var(--s) * ${n})`;
const X = (n: number | string) => `calc(var(--x0) + var(--s) * ${n})`;
const Y = (n: number | string) => `calc(var(--y0) + var(--s) * ${n})`;

// Fixed camera: every still shares one crop (1600×900 at −80, 90).
const photo: CSSProperties = { left: X(-80), top: Y(90), width: S(1600), height: S(900) };

const BG = "#0a0a0c";
const BG0 = "rgba(10,10,12,0)";

export function HeroDesktop() {
  const { isRTL, t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { playIntro, videoSrc, onVideoError } = useDrift(sectionRef, stageRef, videoRef);

  return (
    <section
      id="drift"
      ref={sectionRef}
      aria-labelledby="machine-heading-desktop"
      className="relative h-[350svh] border-t border-surface"
    >
      <div
        ref={stageRef}
        dir="ltr"
        className="group/stage sticky top-0 h-svh w-full overflow-hidden [container-type:size]"
      >
        <div
          className="absolute inset-0"
          style={
            {
              "--s": "min(calc(100cqw / 1440), calc(100cqh / 900))",
              "--x0": "calc((100cqw - var(--s) * 1440) / 2)",
              "--y0": "calc((100cqh - var(--s) * 900) / 2)",
            } as CSSProperties
          }
        >
          {/* Scroll-scrubbed garage clip with instant frame-0 poster underlay */}
          <div className="absolute inset-0 overflow-hidden">
            <img
              src={asset.drift0}
              alt="Mercedes-AMG GT Black Series in a dark parking garage"
              className="absolute max-w-none object-cover select-none"
              style={photo}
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
              style={photo}
            />
          </div>

          {/* Fades — blend the garage into the page; no visible photo rectangle */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div
              className="absolute"
              style={{
                left: X(0),
                top: Y(0),
                width: S(1440),
                height: S(900),
                background: `radial-gradient(50% 50% at 50% 50%, ${BG0} 0%, ${BG0} 55%, rgba(10,10,12,0.9) 100%)`,
              }}
            />
            <div
              className="absolute inset-x-0 top-0"
              style={{
                height: Y(300),
                background: `linear-gradient(180deg, ${BG} ${Y(96)}, ${BG0} 100%)`,
              }}
            />
            <div
              className="absolute inset-y-0 left-0"
              style={{
                width: X(160),
                background: `linear-gradient(90deg, ${BG} var(--x0), ${BG0} 100%)`,
              }}
            />
            <div
              className="absolute inset-y-0 right-0"
              style={{
                width: X(160),
                background: `linear-gradient(270deg, ${BG} var(--x0), ${BG0} 100%)`,
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0"
              style={{
                top: Y(620),
                background: `linear-gradient(180deg, ${BG0} 0, ${BG} ${S(196)})`,
              }}
            />
          </div>

          {/* Section 2 Motorsport Header — positioned cleanly above the roofline & tire smoke */}
          <div
            dir={isRTL ? "rtl" : "ltr"}
            className="pointer-events-none absolute z-10 will-change-transform"
            style={{
              left: X(80),
              right: X(80),
              top: `max(96px, ${Y(112)})`,
              transform: `translateY(${S("var(--hy, 0)")})`,
              opacity: "var(--ho, 1)",
            }}
          >
            <div className="flex items-center gap-3">
              <span aria-hidden className="dot-pulse size-2 rounded-full bg-crimson" />
              <span className={`${isRTL ? "label-ar" : "label-mono"} text-muted`}>
                {t.drift.tag}
              </span>
            </div>
            <h2
              id="machine-heading-desktop"
              className={`${
                isRTL ? "type-ar-display" : "type-display-wrap"
              } mt-3.5 max-w-[26ch] text-ink/90`}
              style={{ fontSize: `clamp(24px, ${S(42)}, 48px)` }}
            >
              {t.drift.heading}
            </h2>
          </div>

          {/* Left rail — progress fills with the drift */}
          <div
            aria-hidden
            className="absolute flex w-4 flex-col items-center gap-4"
            style={{ left: X(32), top: Y(254) }}
          >
            <span
              className={`${
                isRTL ? "label-ar" : "label-mono"
              } whitespace-nowrap text-muted [writing-mode:vertical-rl] rotate-180`}
            >
              {t.drift.railLabel}
            </span>
            <span className="relative w-px bg-hairline" style={{ height: S(160) }}>
              <span
                className="absolute inset-x-0 top-0 bg-crimson"
                style={{ height: "calc(100% * var(--rail, 0))" }}
              />
              <img
                src={asset.railHead}
                alt=""
                className="absolute left-1/2 size-[5px] max-w-none -translate-x-1/2"
                style={{ top: "calc(100% * var(--rail, 0) - 2.5px)" }}
              />
            </span>
          </div>

          {/* Bottom bar — hands off to the next section at the end of the drift */}
          <footer
            dir={isRTL ? "rtl" : "ltr"}
            className="absolute bottom-0"
            style={{ left: X(80), right: X(80), height: `max(76px, ${S(92)})` }}
          >
            <span className="absolute inset-x-0 top-0 h-px bg-hairline" />
            <div
              className="absolute inset-x-0 flex h-10 items-center justify-between group-data-[handoff=true]/stage:pointer-events-none"
              style={{ top: `min(20px, ${S(20)})`, opacity: "calc(1 - var(--lt, 0))" }}
            >
              <span dir="ltr" className="label-mono text-muted">
                React · GSAP · Three.js
              </span>
              <button
                type="button"
                onClick={playIntro}
                className={`${
                  isRTL ? "label-ar" : "label-mono"
                } absolute left-1/2 flex -translate-x-1/2 cursor-pointer items-center gap-2.5 rounded-full border border-hairline bg-surface py-3 pr-[22px] pl-[18px] text-ink transition-colors duration-200 hover:border-muted/50`}
              >
                <img src={asset.play} alt="" aria-hidden className="h-[10px] w-2" />
                {t.drift.playIntro}
              </button>
              <span className={`${isRTL ? "label-ar" : "caption-mono"} text-muted`}>
                <span className="text-ink">{t.drift.ridePrefix}</span>
                <span dir="ltr">{t.drift.rideModel}</span>
              </span>
            </div>
            <p
              className={`${
                isRTL ? "label-ar right-0" : "label-mono left-0"
              } pointer-events-none absolute flex h-10 items-center text-ink`}
              style={{
                top: `min(20px, ${S(20)})`,
                opacity: "var(--lt, 0)",
                transform: "translateY(calc((1 - var(--lt, 0)) * 40px))",
              }}
            >
              {t.drift.handoff}
            </p>
          </footer>
        </div>
      </div>
    </section>
  );
}
