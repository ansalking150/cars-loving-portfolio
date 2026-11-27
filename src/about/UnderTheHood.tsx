import { useEffect, useRef, useState } from "react";
import { MobileReveal } from "../components/MobileReveal";
import { TECH_MARQUEE, useLanguage } from "../i18n/LanguageContext";

const SHUTTER_EASE = "cubic-bezier(0.77, 0, 0.175, 1)";

export function UnderTheHood() {
  const { isRTL, t } = useLanguage();
  const specGridRef = useRef<HTMLDivElement>(null);
  const specCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const portraitRef = useRef<HTMLDivElement>(null);
  const laserTimerRef = useRef<number | null>(null);
  const lastTouchAtRef = useRef<number>(0);

  const [isOffDuty, setIsOffDuty] = useState(false);
  const [laserVisible, setLaserVisible] = useState(false);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  const [activeSpecIdx, setActiveSpecIdx] = useState<number | null>(null);

  const labelCls = isRTL ? "label-ar" : "label-mono";
  const headingCls = isRTL ? "type-ar-display" : "type-display-wrap";
  const bodyLeading = isRTL ? "leading-[28px]" : "leading-[26px]";

  useEffect(() => {
    const mq = window.matchMedia("(pointer: coarse)");
    const update = () => setIsCoarsePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      if (laserTimerRef.current !== null) {
        window.clearTimeout(laserTimerRef.current);
      }
    };
  }, []);

  // Mobile Scroll-Active Spotlight: illuminate whichever spec card is centered in the viewport
  useEffect(() => {
    if (window.innerWidth >= 768) {
      setActiveSpecIdx(null);
      return;
    }

    const ratios = new Map<number, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const idx = Number((entry.target as HTMLElement).dataset.specIdx);
          if (!Number.isNaN(idx)) {
            ratios.set(idx, entry.isIntersecting ? entry.intersectionRatio : 0);
          }
        }
        let bestIdx: number | null = null;
        let bestRatio = 0;
        ratios.forEach((r, idx) => {
          if (r > bestRatio) {
            bestRatio = r;
            bestIdx = idx;
          }
        });
        setActiveSpecIdx(bestIdx);
      },
      {
        rootMargin: "-32% 0px -32% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    specCardRefs.current.forEach((el) => {
      if (el) io.observe(el);
    });

    return () => io.disconnect();
  }, []);

  const triggerShutterMode = (next: boolean) => {
    setIsOffDuty(next);
    setLaserVisible(true);
    if (laserTimerRef.current !== null) {
      window.clearTimeout(laserTimerRef.current);
    }
    laserTimerRef.current = window.setTimeout(() => {
      setLaserVisible(false);
    }, 550);
  };

  const onPortraitPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = portraitRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--px", `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty("--py", `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  // Cursor-reactive Spotlight Hover along 2x2 Spec Grid borders & carbon surfaces
  const onGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = specGridRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--gx", `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty("--gy", `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative border-t border-divider bg-bg py-24 sm:py-28 lg:py-36"
    >
      {/* Mobile subtle atmospheric telemetry grid */}
      <div aria-hidden className="bg-telemetry-grid pointer-events-none absolute inset-0 md:hidden" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-12 lg:px-20">
        <div className="mx-auto max-w-[1280px]">
          {/* Section Header */}
          <MobileReveal>
            <div>
              <div className="flex items-center gap-3">
                <span aria-hidden className="dot-pulse size-2 rounded-full bg-crimson" />
                <span className={`${labelCls} text-muted`}>{t.underHood.tag}</span>
              </div>

              <h2
                id="about-heading"
                className={`${headingCls} mt-4 max-w-[26ch] text-[clamp(1.75rem,7vw,2.5rem)] leading-[1.08] text-ink md:text-[clamp(32px,3.6vw,48px)] md:leading-[1.04]`}
              >
                {t.underHood.heading}
              </h2>
            </div>
          </MobileReveal>

          {/* Unified Bento Split: Left 40% Portrait + Bio + Resume | Right 60% Spotlight 2x2 Spec Grid */}
          <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:mt-14 lg:grid-cols-[40fr_60fr] lg:gap-8">
            {/* Left Column (40%): Editorial Dark-Framed Portrait + 3-Line Bio + Crimson Sweep Resume CTA */}
            <div className="flex flex-col justify-between border border-divider bg-carbon p-6 sm:p-8">
              <div>
                {/* Interactive TRACK MODE ⇄ OFF-DUTY Shutter Wipe Portrait Card */}
                <div
                  ref={portraitRef}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isOffDuty}
                  aria-label="Toggle portrait between Track Mode and Off-Duty"
                  onPointerDown={(e) => {
                    if (e.pointerType === "touch") {
                      lastTouchAtRef.current = performance.now();
                    }
                  }}
                  onPointerMove={onPortraitPointerMove}
                  onPointerEnter={(e) => {
                    if (
                      e.pointerType === "touch" ||
                      performance.now() - lastTouchAtRef.current < 600
                    ) {
                      return;
                    }
                    triggerShutterMode(true);
                  }}
                  onPointerLeave={(e) => {
                    if (
                      e.pointerType === "touch" ||
                      performance.now() - lastTouchAtRef.current < 600
                    ) {
                      return;
                    }
                    triggerShutterMode(false);
                  }}
                  onClick={() => {
                    if (
                      performance.now() - lastTouchAtRef.current < 800 ||
                      isCoarsePointer ||
                      window.innerWidth < 768
                    ) {
                      triggerShutterMode(!isOffDuty);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      triggerShutterMode(!isOffDuty);
                    }
                  }}
                  className="group/portrait relative cursor-pointer select-none overflow-hidden bg-divider p-px focus-visible:outline-1 focus-visible:outline-crimson"
                >
                  {/* Border-illuminating radial spotlight layer synced with 2x2 Spec Grid */}
                  <div
                    aria-hidden
                    className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                      isOffDuty ? "opacity-100" : "opacity-0 group-hover/portrait:opacity-100"
                    }`}
                    style={{
                      background:
                        "radial-gradient(300px circle at var(--px, 50%) var(--py, 50%), rgba(200, 16, 46, 0.9), rgba(242, 242, 244, 0.2) 45%, transparent 75%)",
                    }}
                  />

                  <div className="relative z-10 aspect-[1145/1188] w-full overflow-hidden bg-bg">
                    {/* Depth zoom wrapper (1.0 -> 1.03 on active) */}
                    <div
                      className="relative h-full w-full transition-transform duration-[550ms]"
                      style={{
                        transform: isOffDuty ? "scale(1.03)" : "scale(1)",
                        transitionTimingFunction: SHUTTER_EASE,
                      }}
                    >
                      {/* Default Layer (TRACK MODE): Dark AMG racing-suit portrait */}
                      <img
                        src={`${import.meta.env.BASE_URL}assets/about/anas-portrait.webp`}
                        alt={t.underHood.portraitAlt}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />

                      {/* Hover/Tap Layer (OFF-DUTY): Real photo with smart chest-up crop & dark mood grading */}
                      <div
                        aria-hidden={!isOffDuty}
                        className="pointer-events-none absolute inset-0 overflow-hidden transition-[clip-path] duration-[550ms]"
                        style={{
                          clipPath: isOffDuty ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
                          transitionTimingFunction: SHUTTER_EASE,
                        }}
                      >
                        <img
                          src={`${import.meta.env.BASE_URL}assets/about/anas-off-duty.jpg`}
                          alt="Anas Ahmed off-duty portrait in black button-up shirt"
                          loading="lazy"
                          className="h-full w-full scale-[1.18] object-cover object-[50%_18%] contrast-[1.06] brightness-[0.92] saturate-[0.85]"
                        />
                        {/* Soft dark edge & bottom vignette blending into #0A0A0C */}
                        <div
                          aria-hidden
                          className="absolute inset-0"
                          style={{
                            background:
                              "radial-gradient(circle at 50% 42%, transparent 48%, rgba(10, 10, 12, 0.58) 100%)",
                          }}
                        />
                      </div>
                    </div>

                    {/* Shared bottom vignette into #0A0A0C */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/55 to-transparent"
                    />

                    {/* Crimson Laser Leading Edge riding along the shutter wipe boundary */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-y-0 z-20 w-[2px] -translate-x-1/2 bg-crimson transition-[left,opacity]"
                      style={{
                        left: isOffDuty ? "100%" : "0%",
                        opacity: laserVisible ? 1 : 0,
                        boxShadow:
                          "0 0 12px 2px rgba(200, 16, 46, 0.9), 0 0 26px 4px rgba(200, 16, 46, 0.45)",
                        transitionProperty: "left, opacity",
                        transitionDuration: "550ms, 180ms",
                        transitionTimingFunction: `${SHUTTER_EASE}, ease-out`,
                      }}
                    />

                    {/* Top-Right Telemetry Mode Pill */}
                    <div
                      dir="ltr"
                      className="pointer-events-none absolute right-3 top-3 z-30 flex transform-gpu items-center gap-2 border border-[#1E1E24] bg-[#0A0A0C]/80 px-2.5 py-1 font-mono text-[11px] tracking-[0.06em] backdrop-blur-md transition-colors duration-300"
                    >
                      <span
                        aria-hidden
                        className={`size-1.5 rounded-full transition-colors duration-300 ${
                          isOffDuty ? "dot-pulse bg-crimson" : "bg-muted"
                        }`}
                      />
                      <span
                        className={`transition-colors duration-300 ${
                          isOffDuty ? "text-ink" : "text-muted"
                        }`}
                      >
                        {isOffDuty ? "OFF-DUTY // REAL ME" : "TRACK MODE"}
                      </span>
                    </div>

                    {/* Bottom-Left Telemetry Micro Caption */}
                    <div
                      dir="ltr"
                      className="pointer-events-none absolute bottom-3 left-3 z-30 transform-gpu font-mono text-[11px] tracking-[0.06em] transition-colors duration-300"
                    >
                      <span className={isOffDuty ? "text-ink/90" : "text-muted/90"}>
                        {isOffDuty
                          ? "ANAS AHMED // ALEXANDRIA, EG"
                          : isCoarsePointer
                            ? "[ TAP TO SWITCH MODE ]"
                            : "[ HOVER TO SWITCH MODE ]"}
                      </span>
                    </div>
                  </div>
                </div>

                <p className={`mt-6 text-[16px] text-muted ${bodyLeading}`}>
                  {t.underHood.bio}
                </p>
              </div>

              <div className="mt-8 pt-2">
                <a
                  href={`${import.meta.env.BASE_URL}Anas-Ahmed-Hasan-Resume.html`}
                  download="Anas-Ahmed-Hasan-Resume.html"
                  className={`${labelCls} group/btn relative inline-flex overflow-hidden border border-crimson px-6 py-3.5 text-ink`}
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-crimson transition-transform duration-300 ease-out group-hover/btn:scale-x-100 rtl:origin-right"
                  />
                  <span className="relative z-10">{t.underHood.downloadResume}</span>
                </a>
              </div>
            </div>

            {/* Right Column (60%): 2x2 Motorsport Spec Grid with Cursor-Reactive Spotlight */}
            <div
              ref={specGridRef}
              onPointerMove={onGridPointerMove}
              className="group/spot relative bg-divider p-px md:overflow-hidden"
            >
              {/* Border-illuminating radial spotlight layer sitting right behind the 1px grid hairlines */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
                style={{
                  background:
                    "radial-gradient(380px circle at var(--gx, 50%) var(--gy, 50%), rgba(200, 16, 46, 0.85), rgba(242, 242, 244, 0.20) 45%, transparent 75%)",
                }}
              />

              <dl className="relative z-10 grid h-full grid-cols-1 gap-px sm:grid-cols-2">
                {t.underHood.specs.map((item, idx) => {
                  const isMobileSpotlight = activeSpecIdx === idx;
                  return (
                    <div
                      key={item.code}
                      ref={(el) => {
                        specCardRefs.current[idx] = el;
                      }}
                      data-spec-idx={idx}
                      className={`relative flex flex-col justify-between gap-8 bg-carbon p-7 transition-colors duration-300 sm:p-9 md:border-0 ${
                        isMobileSpotlight
                          ? "ring-1 ring-inset ring-crimson/75 md:ring-0"
                          : ""
                      }`}
                    >
                      {/* Mobile scroll-active soft top-left crimson radial spotlight */}
                      <div
                        aria-hidden
                        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 md:hidden ${
                          isMobileSpotlight ? "opacity-100" : "opacity-0"
                        }`}
                        style={{
                          background:
                            "radial-gradient(240px circle at 0% 0%, rgba(200, 16, 46, 0.14), transparent 70%)",
                        }}
                      />

                      <div className="relative z-10 flex items-center justify-between border-b border-divider pb-4">
                        <dt className={`${labelCls} text-muted`}>{item.label}</dt>
                        <span
                          dir="ltr"
                          className={`label-mono transition-all duration-300 ${
                            isMobileSpotlight
                              ? "text-crimson drop-shadow-[0_0_8px_rgba(200,16,46,0.75)] md:text-crimson/85 md:drop-shadow-none"
                              : "text-crimson/85"
                          }`}
                        >
                          {item.code}
                        </span>
                      </div>

                      <div className="relative z-10">
                        <dd
                          dir={item.code === "02" ? "ltr" : undefined}
                          className={`${
                            isRTL && item.code !== "02"
                              ? "type-ar-display text-[22px]"
                              : "type-display-wrap text-[21px] sm:text-[23px]"
                          } leading-[1.15] text-ink antialiased ${
                            isRTL && item.code === "02" ? "text-right" : ""
                          }`}
                        >
                          {item.value}
                        </dd>
                        <p className={`mt-2.5 text-[15px] text-muted/80 ${bodyLeading}`}>
                          {item.note}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </dl>

              {/* Subtle surface illumination tracing cursor across the #111115 carbon faces */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
                style={{
                  background:
                    "radial-gradient(460px circle at var(--gx, 50%) var(--gy, 50%), rgba(200, 16, 46, 0.065), rgba(255, 255, 255, 0.025) 38%, transparent 70%)",
                }}
              />
            </div>
          </div>

          {/* Bottom Kinetic Tech Telemetry Marquee Strip */}
          <div
            dir="ltr"
            aria-label="Technical stack telemetry"
            className="group/marquee relative mt-6 overflow-hidden border border-divider bg-carbon py-4 lg:mt-8"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-carbon to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-carbon to-transparent"
            />

            <div className="animate-marquee flex w-max items-center group-hover/marquee:[animation-play-state:paused]">
              {[0, 1].map((loopIdx) => (
                <ul
                  key={loopIdx}
                  aria-hidden={loopIdx === 1 || undefined}
                  className="flex shrink-0 items-center"
                >
                  {TECH_MARQUEE.map((tech) => (
                    <li key={`${loopIdx}-${tech}`} className="flex items-center">
                      <span className="label-mono cursor-default px-6 text-muted transition-colors duration-200 hover:text-crimson sm:px-8">
                        {tech}
                      </span>
                      <span aria-hidden className="text-[9px] text-crimson/75 select-none">
                        ◆
                      </span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
