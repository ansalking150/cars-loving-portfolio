import { useEffect, useRef, useState, type CSSProperties } from "react";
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

  const sectionRef = useRef<HTMLElement>(null);
  const outerRefs = useRef<(HTMLElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dimRefs = useRef<(HTMLDivElement | null)[]>([]);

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
          inner.style.transform = "";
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
      <div className="mx-auto w-full max-w-[1440px] px-6 sm:px-12 lg:px-20">
        {/* Section Header */}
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

        {/* Sticky Stacking Telemetry Build Showcase (desktop >= 768px sticky, mobile vertical) */}
        <div className="mx-auto mt-14 flex max-w-[1280px] flex-col gap-10 md:mt-16 md:gap-14">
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
                          className={`${
                            isLatinTitle ? "type-display-wrap" : "type-ar-display"
                          } mt-6 text-[clamp(24px,2.4vw,34px)] text-ink ${
                            isRTL && isLatinTitle ? "text-right" : ""
                          }`}
                        >
                          {project.title[lang]}
                        </h3>

                        {/* Concise Engineering Highlight */}
                        <p
                          className={`mt-4 line-clamp-3 text-[16px] text-muted ${
                            isRTL ? "leading-[28px]" : "leading-[26px]"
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
                className={`${
                  lang === "en" || activeProject.titleIsLatinInAr
                    ? "type-display-wrap"
                    : "type-ar-display"
                } mt-2 text-[26px] text-ink ${
                  isRTL && activeProject.titleIsLatinInAr ? "text-right" : ""
                }`}
              >
                {activeProject.title[lang]}
              </h3>
              <p
                className={`mt-3 text-[16px] text-muted ${
                  isRTL ? "leading-[28px]" : "leading-[26px]"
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
