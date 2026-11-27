import { useEffect, useRef, useState } from "react";
import {
  LiquidXRayCanvas,
  type LiquidXRayHandle,
} from "../about/LiquidXRayCanvas";
import { useLanguage } from "../i18n/LanguageContext";

export type HelmetHeroProps = {
  topLayer?: string;
  revealLayer?: string;
};

export function HelmetHero({ topLayer, revealLayer }: HelmetHeroProps) {
  const { isRTL, t } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const depthSceneRef = useRef<HTMLDivElement>(null);
  const backLayerRef = useRef<HTMLHeadingElement>(null);
  const xrayRef = useRef<LiquidXRayHandle>(null);

  const [visorBypassed, setVisorBypassed] = useState(false);
  const [fullActive, setFullActive] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Hero-to-Car Scroll Exit: subtle scale-down & depth fade as user scrolls into Section 2
  useEffect(() => {
    const section = sectionRef.current;
    const scene = depthSceneRef.current;
    if (!section || !scene) return;

    let raf = 0;
    const updateExit = () => {
      raf = 0;
      const vh = Math.max(1, window.innerHeight);
      const rect = section.getBoundingClientRect();
      // Progress 0 at top -> 1 when hero has scrolled 90% out of view
      const scrolled = Math.max(0, -rect.top);
      const p = Math.min(1, scrolled / (vh * 0.95));
      const scale = 1 - p * 0.11;
      const opacity = 1 - Math.pow(p, 1.35) * 0.82;
      const ty = -p * 32;
      scene.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      scene.style.opacity = opacity.toFixed(4);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(updateExit);
    };
    updateExit();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Pill button supports both click-to-toggle AND press-and-hold (>230ms)
  const holdTimerRef = useRef<number>(0);
  const holdTriggeredRef = useRef(false);

  const onPillPointerDown = () => {
    holdTriggeredRef.current = false;
    window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      holdTriggeredRef.current = true;
      xrayRef.current?.setHoldReveal(true);
    }, 230);
  };

  const onPillPointerUp = () => {
    window.clearTimeout(holdTimerRef.current);
    if (holdTriggeredRef.current) {
      xrayRef.current?.setHoldReveal(false);
    }
  };

  const onPillPointerAbort = () => {
    window.clearTimeout(holdTimerRef.current);
    if (holdTriggeredRef.current) {
      xrayRef.current?.setHoldReveal(false);
      holdTriggeredRef.current = false;
    }
  };

  const onPillClick = () => {
    if (holdTriggeredRef.current) {
      holdTriggeredRef.current = false;
      return;
    }
    xrayRef.current?.toggleFullReveal();
  };

  const scrollToDrift = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById("drift");
    if (el) {
      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Hero"
      className="no-ios-callout relative h-[112svh] w-full bg-bg select-none"
    >
      <div className="sticky top-0 h-svh min-h-[100svh] w-full overflow-hidden bg-bg">
        {/* Mobile faint telemetry grid + ambient crimson radial glow behind helmet */}
        <div
          aria-hidden
          className="bg-telemetry-grid pointer-events-none absolute inset-0 md:hidden"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.08] md:hidden"
          style={{
            background:
              "radial-gradient(62% 50% at 50% 50%, #C8102E 0%, transparent 72%)",
          }}
        />
        {/* Subtle 1.2s initial crimson visor scan pulse on mobile */}
        <div
          aria-hidden
          className="animate-visor-pulse pointer-events-none absolute top-[51%] left-1/2 z-10 h-32 w-56 rounded-full border border-crimson/55 md:hidden"
          style={{
            boxShadow: "0 0 32px rgba(200, 16, 46, 0.35), inset 0 0 24px rgba(200, 16, 46, 0.18)",
          }}
        />

        {/* Ambient radial depth vignette behind back-layer typography */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 50% at 50% 52%, rgba(28, 28, 36, 0.28) 0%, rgba(10, 10, 12, 0) 72%)",
          }}
        />

        {/* Scroll-exit wrapper for Layer 1 (Back Typography) + Layer 2 (Middle Giant Helmet) */}
        <div
          ref={depthSceneRef}
          className="absolute inset-0 origin-center will-change-[transform,opacity]"
        >
          {/* 1. BACK LAYER (z-0, behind the helmet): Massive edge-to-edge brutalist typography */}
          <div className="pointer-events-none absolute inset-x-0 top-[15.5svh] z-0 mx-auto max-w-[1440px] px-6 sm:top-[16.5svh] sm:px-12 lg:px-16">
            <h1
              ref={backLayerRef}
              className="flex flex-col items-center text-center select-none will-change-transform"
            >
              <span
                dir="ltr"
                className="type-display block max-w-full text-[clamp(26px,7.3vw,108px)] leading-[0.94] text-muted/65"
              >
                Anas Ahmed
              </span>
              <span className="sr-only">, </span>
              <span
                className={`${
                  isRTL
                    ? "type-ar-display mt-3 block max-w-full text-[clamp(16px,3.2vw,44px)] text-muted/42"
                    : "type-display mt-2.5 block max-w-full text-[clamp(12px,2.75vw,40px)] leading-none tracking-[0.04em] text-muted/38 sm:mt-3"
                }`}
              >
                {t.hero.subHeadline}
              </span>
            </h1>
          </div>

          {/* 2. MIDDLE LAYER (z-10): Full-bleed 100vw x 100vh Giant AMG Helmet + 2.5D Tilt + Liquid Mask */}
          <div className="absolute inset-0 z-10">
            <LiquidXRayCanvas
              ref={xrayRef}
              topLayer={topLayer}
              revealLayer={revealLayer}
              backLayerRef={backLayerRef}
              onBypassChange={setVisorBypassed}
              onFullRevealChange={setFullActive}
              onFirstInteract={() => setHasInteracted(true)}
            />
          </div>
        </div>

        {/* 3. FRONT FLOATING HUD LAYER (z-20): Pinned cleanly to 100vh viewport edges */}
        <div dir="ltr" className="no-ios-callout pointer-events-none absolute inset-0 z-20 mx-auto max-w-[1440px] select-none">
          {/* Top-Left (below navbar): SCAN // BIOMETRICS */}
          <div
            aria-hidden
            className="absolute top-[84px] left-6 pt-2.5 pl-3 sm:left-12 min-[900px]:top-[104px] lg:left-20"
          >
            <span className="absolute top-0 left-0 size-3.5 border-t border-l border-divider" />
            <span className="label-mono block text-muted/70">{t.hero.scanLabel}</span>
            <span
              dir={isRTL ? "rtl" : "ltr"}
              className={`${
                isRTL ? "label-ar" : "label-mono"
              } mt-1 hidden text-muted/40 transition-opacity duration-500 sm:block ${
                hasInteracted || fullActive ? "opacity-0" : "opacity-100"
              }`}
            >
              {t.hero.moveHint}
            </span>
          </div>

          {/* Top-Right (below navbar): ● SHELL: 3K_CARBON */}
          <div
            aria-hidden
            className="absolute top-[84px] right-6 pt-2.5 pr-3 text-right sm:right-12 min-[900px]:top-[104px] lg:right-20"
          >
            <span className="absolute top-0 right-0 size-3.5 border-t border-r border-divider" />
            <span className="label-mono inline-flex items-center gap-2 text-muted/70">
              <span className="size-1.5 rounded-full bg-muted/65" />
              {t.hero.shellLabel}
            </span>
          </div>

          {/* Mobile (< 768px) Bottom HUD: Clean vertical Flex column with safe-area padding, zero overlap */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 px-6 md:hidden"
            style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}
          >
            <button
              type="button"
              aria-pressed={fullActive}
              onClick={() => xrayRef.current?.toggleFullReveal()}
              dir={isRTL ? "rtl" : "ltr"}
              className={`${
                isRTL ? "label-ar" : "label-mono"
              } pointer-events-auto flex cursor-pointer items-center gap-2.5 rounded-full border px-4 py-2.5 backdrop-blur-sm transition-colors duration-200 select-none ${
                fullActive
                  ? "border-crimson bg-crimson/15 text-ink"
                  : "border-divider bg-surface/85 text-muted hover:border-crimson/60 hover:text-ink"
              }`}
            >
              <span
                aria-hidden
                className={`size-1.5 rounded-full transition-colors duration-200 ${
                  fullActive ? "bg-crimson" : "bg-muted/60"
                }`}
              />
              <span className="whitespace-nowrap">
                {fullActive ? t.hero.pillTapHide : t.hero.pillTapReveal}
              </span>
            </button>

            <div className="flex w-full items-center justify-between gap-3 border-t border-divider/60 pt-2.5">
              <div
                aria-hidden
                className="label-mono flex min-w-0 items-center gap-2 truncate text-[11px] text-muted/75"
              >
                <span dir={isRTL ? "rtl" : "ltr"} className={isRTL ? "label-ar text-[11px]" : ""}>
                  {t.hero.idLabel}
                </span>
                <span className="text-divider">//</span>
                <span className={visorBypassed ? "text-crimson" : "text-muted/75"}>
                  {visorBypassed ? t.hero.visorBypassed : t.hero.visorLocked}
                </span>
              </div>

              <a
                href="#drift"
                onClick={scrollToDrift}
                aria-label={t.hero.scrollToDrift}
                className="pointer-events-auto flex shrink-0 items-center text-muted/70 transition-colors duration-200 hover:text-ink"
              >
                <span aria-hidden className="relative h-6 w-px overflow-hidden bg-hairline">
                  <span className="scroll-line-drop absolute inset-x-0 top-0 h-1/2 bg-crimson" />
                </span>
              </a>
            </div>
          </div>

          {/* Desktop (>= 768px) Bottom-Left: Live Biometric Telemetry */}
          <div
            aria-hidden
            className="absolute bottom-9 left-12 hidden pb-2.5 pl-3 md:block lg:left-20"
          >
            <span className="absolute bottom-0 left-0 size-3.5 border-b border-l border-divider" />
            <div className="label-mono flex flex-col items-start gap-1 text-muted/70">
              <span dir={isRTL ? "rtl" : "ltr"} className={isRTL ? "label-ar" : ""}>
                {t.hero.idLabel}
              </span>
              <span
                className={`transition-colors duration-200 ${
                  visorBypassed ? "text-crimson" : "text-muted/70"
                }`}
              >
                {visorBypassed ? t.hero.visorBypassed : t.hero.visorLocked}
              </span>
              <span>{t.hero.statusActive}</span>
            </div>
          </div>

          {/* Desktop (>= 768px) Bottom-Center: [ HOLD / CLICK TO REVEAL ] Pill Toggle */}
          <div className="pointer-events-auto absolute bottom-9 left-1/2 hidden -translate-x-1/2 md:block">
            <button
              type="button"
              aria-pressed={fullActive}
              onPointerDown={onPillPointerDown}
              onPointerUp={onPillPointerUp}
              onPointerLeave={onPillPointerAbort}
              onPointerCancel={onPillPointerAbort}
              onClick={onPillClick}
              dir={isRTL ? "rtl" : "ltr"}
              className={`${
                isRTL ? "label-ar" : "label-mono"
              } flex cursor-pointer items-center gap-2.5 rounded-full border px-5 py-2.5 backdrop-blur-sm transition-colors duration-200 select-none ${
                fullActive
                  ? "border-crimson bg-crimson/15 text-ink"
                  : "border-divider bg-surface/85 text-muted hover:border-crimson/60 hover:text-ink"
              }`}
            >
              <span
                aria-hidden
                className={`size-1.5 rounded-full transition-colors duration-200 ${
                  fullActive ? "bg-crimson" : "bg-muted/60"
                }`}
              />
              <span className="whitespace-nowrap">
                {fullActive ? t.hero.pillLock : t.hero.pillReveal}
              </span>
            </button>
          </div>

          {/* Desktop (>= 768px) Bottom-Right: Subtle Scroll Indicator */}
          <div className="pointer-events-auto absolute right-12 bottom-9 hidden pr-3 pb-2.5 md:block lg:right-20">
            <span
              aria-hidden
              className="pointer-events-none absolute right-0 bottom-0 size-3.5 border-r border-b border-divider"
            />
            <a
              href="#drift"
              onClick={scrollToDrift}
              className="group flex items-end gap-3 text-muted/70 transition-colors duration-200 hover:text-ink"
            >
              <span
                dir={isRTL ? "rtl" : "ltr"}
                className={`${isRTL ? "label-ar" : "label-mono"}`}
              >
                {t.hero.scrollToDrift}
              </span>
              <span aria-hidden className="relative h-9 w-px overflow-hidden bg-hairline">
                <span className="scroll-line-drop absolute inset-x-0 top-0 h-1/2 bg-crimson" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
