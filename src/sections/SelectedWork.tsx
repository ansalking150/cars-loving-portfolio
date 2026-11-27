import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MobileReveal } from "../components/MobileReveal";
import {
  PROJECTS,
  useLanguage,
  type ProjectItem,
} from "../i18n/LanguageContext";

const STICKY_TOPS = [90, 112, 134, 156, 178] as const;
const TOTAL_COUNT = String(PROJECTS.length).padStart(2, "0");

export function SelectedWork() {
  const { lang, isRTL, t } = useLanguage();
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [mobileDeckIdx, setMobileDeckIdx] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const deckCardRefs = useRef<(HTMLElement | null)[]>([]);
  const outerRefs = useRef<(HTMLElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Track active centered card inside mobile swipeable horizontal deck
  const onDeckScroll = () => {
    const deck = deckRef.current;
    if (!deck) return;
    const center = deck.scrollLeft + deck.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < PROJECTS.length; i++) {
      const card = deckCardRefs.current[i];
      if (!card) continue;
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const d = Math.abs(cardCenter - center);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    setMobileDeckIdx((prev) => (prev === bestIdx ? prev : bestIdx));
  };

  const scrollToDeckCard = (idx: number) => {
    const clamped = Math.max(0, Math.min(PROJECTS.length - 1, idx));
    const card = deckCardRefs.current[clamped];
    const deck = deckRef.current;
    if (!card || !deck) return;
    const targetLeft = card.offsetLeft - (deck.clientWidth - card.offsetWidth) / 2;
    deck.scrollTo({ left: targetLeft, behavior: "smooth" });
    setMobileDeckIdx(clamped);
  };

  // GPU-only sticky stack depth: scale covered card to 0.96 & dim cleanly on >= 768px
  useEffect(() => {
    let raf = 0;
    const updateStack = () => {
      raf = 0;
      const isMd = window.innerWidth >= 768;
      for (let i = 0; i < PROJECTS.length; i++) {
        const inner = innerRefs.current[i];
        const dim = dimRefs.current[i];
        if (!inner || !dim) continue;

        if (!isMd || i === PROJECTS.length - 1) {
          inner.style.transform = isMd ? "" : "none";
          dim.style.opacity = "0";
          continue;
        }

        const curOuter = outerRefs.current[i];
        const nextOuter = outerRefs.current[i + 1];
        if (!curOuter || !nextOuter) continue;

        const cardH = Math.max(1, curOuter.offsetHeight);
        const nextTop = nextOuter.getBoundingClientRect().top;
        const targetTop = STICKY_TOPS[i + 1];
        // Progress 0 when next card touches bottom of pinned card i -> 1 when fully covering card i
        const raw = 1 - (nextTop - targetTop) / cardH;
        const cover = Math.min(1, Math.max(0, raw));

        if (cover <= 0.001) {
          inner.style.transform = "scale(1)";
          dim.style.opacity = "0";
        } else {
          const scale = 1 - 0.04 * cover;
          inner.style.transform = `scale(${scale.toFixed(4)})`;
          dim.style.opacity = (0.5 * cover).toFixed(3);
        }
      }
    };

    const onScrollOrResize = () => {
      if (!raf) raf = requestAnimationFrame(updateStack);
    };

    updateStack();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!activeProject) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeProject]);

  const handleInquireProject = (project: ProjectItem) => {
    const title = project.title[lang];
    setActiveProject(null);
    window.dispatchEvent(
      new CustomEvent("prefill-contact-brief", {
        detail:
          lang === "ar"
            ? `أرغب في بناء مشروع مشابه لـ ${title}: `
            : `Interested in building a project similar to ${title}: `,
      }),
    );
    const contactEl = document.getElementById("contact");
    contactEl?.scrollIntoView({ behavior: "smooth" });
  };

  const onMediaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--cx", `${(e.clientX - rect.left).toFixed(1)}px`);
    e.currentTarget.style.setProperty("--cy", `${(e.clientY - rect.top).toFixed(1)}px`);
  };

  const labelCls = isRTL ? "label-ar" : "label-mono";
  const headingCls = isRTL ? "type-ar-display" : "type-display-wrap";

  return (
    <section
      id="work"
      ref={sectionRef}
      aria-labelledby="selected-work-heading"
      className="relative border-t border-divider bg-bg py-24 sm:py-28 lg:py-36"
    >
      {/* Mobile subtle atmospheric telemetry grid */}
      <div aria-hidden className="bg-telemetry-grid pointer-events-none absolute inset-0 md:hidden" />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-12 lg:px-20">
        {/* Section Header */}
        <MobileReveal>
          <div className="mx-auto flex max-w-[1280px] flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span aria-hidden className="dot-pulse size-2 rounded-full bg-crimson" />
                <span className={`${labelCls} text-muted`}>{t.work.label}</span>
              </div>
              <h2
                id="selected-work-heading"
                className={`${headingCls} mt-4 text-[clamp(30px,3.6vw,48px)] text-ink`}
              >
                {t.work.heading}
              </h2>
            </div>

            <span className={`${labelCls} text-muted/65`}>{t.work.subLabel}</span>
          </div>
        </MobileReveal>
      </div>

      {/* MOBILE (< 768px): Horizontal Touch-Swipeable 3D Garage Deck */}
      <div className="relative z-10 mt-10 md:hidden">
        {/* Ambient crimson glow behind centered active project card */}
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/3 left-1/2 h-56 w-[84vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.12] blur-3xl"
          style={{
            background: "radial-gradient(circle, #C8102E 0%, transparent 72%)",
          }}
        />

        <div
          ref={deckRef}
          dir="ltr"
          onScroll={onDeckScroll}
          className="no-ios-callout relative flex snap-x snap-mandatory gap-[14px] overflow-x-auto px-[8vw] py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {PROJECTS.map((project, idx) => {
            const isActive = idx === mobileDeckIdx;
            const isLatinTitle = lang === "en" || project.titleIsLatinInAr;
            return (
              <article
                key={project.id}
                ref={(el) => {
                  deckCardRefs.current[idx] = el;
                }}
                dir={isRTL ? "rtl" : "ltr"}
                className={`flex w-[84vw] shrink-0 snap-center flex-col overflow-hidden border bg-carbon transition-[transform,opacity,border-color,box-shadow] duration-300 ease-out ${
                  isActive
                    ? "scale-100 border-crimson/65 opacity-100 shadow-[0_0_28px_-8px_rgba(200,16,46,0.45)]"
                    : "scale-[0.93] border-divider opacity-55"
                }`}
              >
                {/* Unified 16:10 Dark Rounded Preview Frame + Inner Vignette */}
                <div className="p-3 pb-0">
                  <div
                    onClick={() => setActiveProject(project)}
                    className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-sm border border-divider/80 bg-[#0A0A0C]"
                  >
                    <img
                      src={project.image}
                      alt={project.title[lang]}
                      loading={idx <= 1 ? "eager" : "lazy"}
                      className="size-full object-cover object-top"
                    />
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{
                        boxShadow: "inset 0 0 28px rgba(10, 10, 12, 0.72)",
                        background:
                          "linear-gradient(to top, rgba(10, 10, 12, 0.72) 0%, transparent 45%, rgba(10, 10, 12, 0.25) 100%)",
                      }}
                    />
                  </div>
                </div>

                {/* Card Telemetry Details */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-baseline justify-between gap-3 border-b border-divider pb-3.5">
                      <div dir="ltr" className="flex items-baseline gap-1.5 select-none">
                        <span
                          className={`type-display text-[28px] transition-colors duration-300 ${
                            isActive ? "text-crimson" : "text-muted/45"
                          }`}
                        >
                          {project.index}
                        </span>
                        <span className="label-mono text-muted/35">/ {TOTAL_COUNT}</span>
                      </div>
                      <span className={`${labelCls} text-end text-muted/75`}>
                        {project.categoryLabel[lang]}
                      </span>
                    </div>

                    <h3
                      dir={isLatinTitle ? "ltr" : undefined}
                      className={`${
                        isLatinTitle ? "type-display-wrap" : "type-ar-display"
                      } mt-4 text-[22px] leading-[1.15] text-ink ${
                        isRTL && isLatinTitle ? "text-right" : ""
                      }`}
                    >
                      {project.title[lang]}
                    </h3>

                    <p
                      className={`mt-2.5 line-clamp-3 text-[14px] text-muted ${
                        isRTL ? "leading-[24px]" : "leading-[22px]"
                      }`}
                    >
                      {project.description[lang]}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-divider pt-4">
                    <p
                      dir="ltr"
                      className={`label-mono text-[10px] text-muted/80 ${isRTL ? "text-right" : ""}`}
                    >
                      {project.stackReadout}
                    </p>
                    <div className="mt-3.5 flex items-center justify-between gap-4">
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`${labelCls} text-ink transition-colors duration-200 hover:text-crimson`}
                      >
                        {t.work.liveDemo}
                      </a>
                      <a
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`${labelCls} text-muted transition-colors duration-200 hover:text-ink`}
                      >
                        {t.work.sourceLink}
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Live Telemetry Deck Controls: Index + Segmented Red Progress Pills + Arrows */}
        <div
          dir="ltr"
          className="mx-auto mt-5 flex max-w-[480px] items-center justify-between gap-4 px-6"
        >
          <span className="label-mono text-[11px] text-ink">
            {String(mobileDeckIdx + 1).padStart(2, "0")}{" "}
            <span className="text-muted/50">/ {TOTAL_COUNT}</span>
          </span>

          <div className="flex flex-1 items-center gap-1.5" role="tablist" aria-label="Select project">
            {PROJECTS.map((project, idx) => {
              const active = idx === mobileDeckIdx;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Jump to ${project.title[lang]}`}
                  onClick={() => scrollToDeckCard(idx)}
                  className="group flex h-6 flex-1 cursor-pointer items-center"
                >
                  <span
                    className={`block h-[3px] w-full rounded-full transition-all duration-300 ${
                      active
                        ? "bg-crimson shadow-[0_0_8px_rgba(200,16,46,0.7)]"
                        : "bg-divider group-hover:bg-muted/50"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous project"
              disabled={mobileDeckIdx === 0}
              onClick={() => scrollToDeckCard(mobileDeckIdx - 1)}
              className="flex size-8 cursor-pointer items-center justify-center border border-divider bg-carbon font-mono text-[13px] text-ink transition-colors duration-200 hover:border-crimson disabled:cursor-not-allowed disabled:opacity-30"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next project"
              disabled={mobileDeckIdx === PROJECTS.length - 1}
              onClick={() => scrollToDeckCard(mobileDeckIdx + 1)}
              className="flex size-8 cursor-pointer items-center justify-center border border-divider bg-carbon font-mono text-[13px] text-ink transition-colors duration-200 hover:border-crimson disabled:cursor-not-allowed disabled:opacity-30"
            >
              →
            </button>
          </div>
        </div>
      </div>

      {/* DESKTOP (>= 768px): Sticky Stacking Telemetry Build Showcase (100% intact) */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-12 lg:px-20">
        <div className="mx-auto mt-16 hidden max-w-[1280px] flex-col gap-14 md:flex">
          {PROJECTS.map((project, idx) => {
            const isLatinTitle = lang === "en" || project.titleIsLatinInAr;
            return (
              <article
                key={project.id}
                ref={(el) => {
                  outerRefs.current[idx] = el;
                }}
                style={
                  {
                    "--st": `${STICKY_TOPS[idx]}px`,
                    zIndex: 10 + idx,
                  } as CSSProperties
                }
                className="md:sticky md:[top:var(--st)]"
              >
                <div
                  ref={(el) => {
                    innerRefs.current[idx] = el;
                  }}
                  className="group relative origin-top overflow-hidden border border-divider bg-carbon transition-colors duration-300 will-change-transform hover:border-crimson/55"
                >
                  <div className="grid grid-cols-1 md:grid-cols-[60fr_40fr]">
                    {/* Left (60%): Clean 16:10 Project Visual + Cursor-Following VIEW BUILD Pill */}
                    <div
                      onClick={() => setActiveProject(project)}
                      onPointerMove={onMediaPointerMove}
                      className="group/media relative aspect-[16/10] w-full cursor-pointer overflow-hidden border-b border-divider bg-surface md:border-e md:border-b-0"
                    >
                      <img
                        src={project.image}
                        alt={project.title[lang]}
                        loading={idx === 0 ? "eager" : "lazy"}
                        className="size-full object-cover transition-transform duration-700 ease-out group-hover/media:scale-[1.04]"
                      />
                      <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/45 via-transparent to-transparent"
                      />

                      {/* Desktop Cursor-Following Floating Pill */}
                      <span
                        aria-hidden
                        style={{
                          left: "var(--cx, 50%)",
                          top: "var(--cy, 50%)",
                        }}
                        className={`${labelCls} pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full border border-crimson/80 bg-bg/90 px-4 py-2 text-ink opacity-0 backdrop-blur-md transition-[opacity,transform] duration-200 group-hover/media:scale-100 group-hover/media:opacity-100 md:inline-flex md:scale-90`}
                      >
                        <span className="size-1.5 rounded-full bg-crimson" />
                        {t.work.viewBuildCursor}
                      </span>
                    </div>

                    {/* Right (40%): Motorsport Telemetry Spec Layout */}
                    <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-10">
                      <div>
                        {/* Oversized Muted Index + Category */}
                        <div className="flex items-baseline justify-between gap-4 border-b border-divider pb-5">
                          <div dir="ltr" className="flex items-baseline gap-1.5 select-none">
                            <span className="type-display text-[32px] text-muted/45 sm:text-[40px]">
                              {project.index}
                            </span>
                            <span className="label-mono text-muted/35">/ {TOTAL_COUNT}</span>
                          </div>
                          <span className={`${labelCls} text-muted/75`}>
                            {project.categoryLabel[lang]}
                          </span>
                        </div>

                        {/* Bold Wide Display Title */}
                        <h3
                          dir={isLatinTitle ? "ltr" : undefined}
                          className={`${isLatinTitle ? "type-display-wrap" : "type-ar-display"
                            } mt-6 text-[clamp(24px,2.4vw,34px)] text-ink ${isRTL && isLatinTitle ? "text-right" : ""
                            }`}
                        >
                          {project.title[lang]}
                        </h3>

                        {/* Concise Engineering Highlight */}
                        <p
                          className={`mt-4 line-clamp-3 text-[16px] text-muted ${isRTL ? "leading-[28px]" : "leading-[26px]"
                            }`}
                        >
                          {project.description[lang]}
                        </p>
                      </div>

                      {/* Minimal Monospace Stack Readout (dot-separated, no boxy pills) + Action Links */}
                      <div className="mt-8 border-t border-divider pt-5">
                        <p
                          dir="ltr"
                          className={`label-mono text-muted/80 ${isRTL ? "text-right" : ""}`}
                        >
                          {project.stackReadout}
                        </p>

                        <div className="mt-5 flex items-center justify-between gap-6">
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`${labelCls} text-ink transition-colors duration-200 hover:text-crimson`}
                          >
                            {t.work.liveDemo}
                          </a>

                          <a
                            href={project.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`${labelCls} text-muted transition-colors duration-200 hover:text-ink`}
                          >
                            {t.work.sourceLink}
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* GPU-Composited Depth Dimming Overlay for Covered Sticky Cards */}
                  <div
                    aria-hidden
                    ref={(el) => {
                      dimRefs.current[idx] = el;
                    }}
                    style={{ opacity: 0 }}
                    className="pointer-events-none absolute inset-0 bg-bg transition-opacity duration-75"
                  />
                </div>
              </article>
            );
          })}
        </div>

        {/* Archive Link */}
        <div className="mx-auto mt-14 flex max-w-[1280px] justify-end">
          <a
            href="https://github.com/ansalking150"
            target="_blank"
            rel="noreferrer"
            className={`${labelCls} inline-flex items-center border-b border-divider pb-1.5 text-muted transition-colors duration-200 hover:border-crimson hover:text-ink`}
          >
            {t.work.moreGithub}
          </a>
        </div>
      </div>

      {/* Minimal Case-Study Preview Modal for LIVE DEMO */}
      {activeProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setActiveProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg/85 p-4 backdrop-blur-sm sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[760px] border border-divider bg-carbon"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-divider bg-bg">
              <img
                src={activeProject.image}
                alt={activeProject.title[lang]}
                className="size-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                className={`${labelCls} absolute top-4 end-4 cursor-pointer border border-divider bg-bg/90 px-3.5 py-1.5 text-ink transition-colors duration-200 hover:border-crimson`}
              >
                {t.work.modalClose}
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <span className={`${labelCls} text-crimson`}>
                {activeProject.categoryLabel[lang]}
              </span>
              <h3
                id="project-modal-title"
                dir={lang === "en" || activeProject.titleIsLatinInAr ? "ltr" : undefined}
                className={`${lang === "en" || activeProject.titleIsLatinInAr
                    ? "type-display-wrap"
                    : "type-ar-display"
                  } mt-2 text-[26px] text-ink ${isRTL && activeProject.titleIsLatinInAr ? "text-right" : ""
                  }`}
              >
                {activeProject.title[lang]}
              </h3>
              <p
                className={`mt-3 text-[16px] text-muted ${isRTL ? "leading-[28px]" : "leading-[26px]"
                  }`}
              >
                {activeProject.description[lang]}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-divider pt-5">
                <span dir="ltr" className="label-mono text-muted/85">
                  {activeProject.stackReadout}
                </span>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`${labelCls} border border-divider px-5 py-2.5 text-ink transition-colors duration-200 hover:border-crimson`}
                  >
                    {t.work.liveDemo}
                  </a>
                  <button
                    type="button"
                    onClick={() => handleInquireProject(activeProject)}
                    className={`${labelCls} cursor-pointer border border-crimson px-5 py-2.5 text-ink transition-colors duration-200 hover:bg-crimson/15`}
                  >
                    {t.work.modalInquire}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
