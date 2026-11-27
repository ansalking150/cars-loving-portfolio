import { useEffect, useState } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { asset } from "./assets";

export function Navbar() {
  const { isRTL, toggleLang, t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);

      const contactEl = document.getElementById("contact");
      const aboutEl = document.getElementById("about");
      const workEl = document.getElementById("work");
      const mid = window.innerHeight * 0.45;

      if (contactEl && contactEl.getBoundingClientRect().top <= mid) {
        setActiveIdx(2);
      } else if (aboutEl && aboutEl.getBoundingClientRect().top <= mid) {
        setActiveIdx(1);
      } else if (workEl && workEl.getBoundingClientRect().top <= mid) {
        setActiveIdx(0);
      } else {
        setActiveIdx(0);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToHref = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith("#")) return;
    if (href === "#top") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  const labelCls = isRTL ? "label-ar" : "label-mono";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || menuOpen ? "bg-bg/80 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between px-6 sm:px-12 min-[900px]:h-20 lg:px-20">
        <a
          href="#top"
          dir="ltr"
          onClick={(e) => {
            setMenuOpen(false);
            scrollToHref(e, "#top");
          }}
          className="type-display text-[22px] text-ink min-[900px]:text-[24px]"
        >
          Anas<span className="text-crimson">.</span>
        </a>

        {/* Desktop Primary Links */}
        <nav
          aria-label="Primary"
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-10 min-[900px]:flex"
        >
          {t.nav.links.map((l, i) => {
            const isActive = i === activeIdx;
            return (
              <a
                key={l.href}
                href={l.href}
                aria-current={isActive ? "page" : undefined}
                onClick={(e) => scrollToHref(e, l.href)}
                className={`${labelCls} flex flex-col items-center gap-1.5 transition-colors duration-200 hover:text-ink ${
                  isActive ? "text-ink" : "text-muted"
                }`}
              >
                <span className="size-1" />
                {l.label}
                <img
                  src={asset.dot}
                  alt=""
                  aria-hidden
                  className={`size-1 transition-opacity duration-200 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Desktop Language Switcher + CTA */}
        <div className="hidden items-center gap-3 min-[900px]:flex">
          <button
            type="button"
            aria-label={t.nav.switchAria}
            onClick={toggleLang}
            dir="ltr"
            className="label-mono cursor-pointer border border-divider px-3.5 py-3 text-muted transition-colors duration-200 hover:border-muted/50 hover:text-ink"
          >
            {t.nav.switchLang}
          </button>
          <a
            href="#contact"
            onClick={(e) => scrollToHref(e, "#contact")}
            className={`${labelCls} border border-crimson px-6 py-3 text-ink transition-colors duration-200 hover:bg-crimson/15`}
          >
            {t.nav.hireMe}
          </a>
        </div>

        {/* Mobile Language Switcher + Menu Button */}
        <div className="flex items-center gap-2 min-[900px]:hidden">
          <button
            type="button"
            aria-label={t.nav.switchAria}
            onClick={toggleLang}
            dir="ltr"
            className="label-mono cursor-pointer border border-divider px-2.5 py-1.5 text-muted transition-colors duration-200 hover:text-ink"
          >
            {t.nav.switchLang}
          </button>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((v) => !v)}
            className="relative -mx-1 size-10 cursor-pointer"
          >
            <span
              className={`absolute top-4 right-[10px] h-px w-5 bg-ink transition-transform duration-300 ease-out ${
                menuOpen ? "translate-y-[3.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`absolute top-[23px] right-[10px] h-px bg-ink transition-[transform,width] duration-300 ease-out ${
                menuOpen ? "w-5 -translate-y-[3.5px] -rotate-45" : "w-3.5"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-6 sm:px-12 lg:px-20">
        <div className="h-px w-full bg-hairline" />
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile Primary"
          className="border-b border-hairline bg-bg/95 px-6 pb-6 backdrop-blur-md sm:px-12 min-[900px]:hidden"
        >
          {t.nav.links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => {
                setMenuOpen(false);
                scrollToHref(e, l.href);
              }}
              className={`${labelCls} flex h-14 items-center border-b border-hairline text-ink`}
            >
              {l.label}
            </a>
          ))}
          <a
            href="#contact"
            onClick={(e) => {
              setMenuOpen(false);
              scrollToHref(e, "#contact");
            }}
            className={`${labelCls} mt-5 flex h-12 w-full items-center justify-center border border-crimson text-ink`}
          >
            {t.nav.hireMe}
          </a>
        </nav>
      )}
    </header>
  );
}
