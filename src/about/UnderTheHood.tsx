import { useRef } from "react";
import { TECH_MARQUEE, useLanguage } from "../i18n/LanguageContext";

export function UnderTheHood() {
  const { isRTL, t } = useLanguage();
  const specGridRef = useRef<HTMLDivElement>(null);

  const labelCls = isRTL ? "label-ar" : "label-mono";
  const headingCls = isRTL ? "type-ar-display" : "type-display-wrap";
  const bodyLeading = isRTL ? "leading-[28px]" : "leading-[26px]";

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
      <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-12 lg:px-20">
        <div className="mx-auto max-w-[1280px]">
          {/* Section Header */}
          <div>
            <div className="flex items-center gap-3">
              <span aria-hidden className="dot-pulse size-2 rounded-full bg-crimson" />
              <span className={`${labelCls} text-muted`}>{t.underHood.tag}</span>
            </div>

            <h2
              id="about-heading"
              className={`${headingCls} mt-4 max-w-[26ch] text-[clamp(28px,3.6vw,48px)] text-ink`}
            >
              {t.underHood.heading}
            </h2>
          </div>

          {/* Unified Bento Split: Left 40% Portrait + Bio + Resume | Right 60% Spotlight 2x2 Spec Grid */}
          <div className="mt-12 grid grid-cols-1 items-stretch gap-6 lg:mt-14 lg:grid-cols-[40fr_60fr] lg:gap-8">
            {/* Left Column (40%): Editorial Dark-Framed Portrait + 3-Line Bio + Crimson Sweep Resume CTA */}
            <div className="flex flex-col justify-between border border-divider bg-carbon p-6 sm:p-8">
              <div>
                <div className="relative overflow-hidden border border-divider bg-bg">
                  <img
                    src={`${import.meta.env.BASE_URL}assets/about/anas-portrait.webp`}
                    alt={t.underHood.portraitAlt}
                    loading="lazy"
                    className="aspect-[1145/1188] w-full object-cover"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-carbon/80 to-transparent"
                  />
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
              className="group/spot relative overflow-hidden bg-divider p-px"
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
                {t.underHood.specs.map((item) => (
                  <div
                    key={item.code}
                    className="flex flex-col justify-between gap-8 bg-carbon p-7 sm:p-9"
                  >
                    <div className="flex items-center justify-between border-b border-divider pb-4">
                      <dt className={`${labelCls} text-muted`}>{item.label}</dt>
                      <span dir="ltr" className="label-mono text-crimson/85">
                        {item.code}
                      </span>
                    </div>

                    <div>
                      <dd
                        dir={item.code === "02" ? "ltr" : undefined}
                        className={`${
                          isRTL && item.code !== "02" ? "type-ar-display text-[22px]" : "type-display-wrap text-[21px] sm:text-[23px]"
                        } text-ink ${isRTL && item.code === "02" ? "text-right" : ""}`}
                      >
                        {item.value}
                      </dd>
                      <p className={`mt-2.5 text-[15px] text-muted/80 ${bodyLeading}`}>
                        {item.note}
                      </p>
                    </div>
                  </div>
                ))}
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
