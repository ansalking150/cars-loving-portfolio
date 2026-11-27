import { useEffect, useRef, useState, type ReactNode } from "react";

type MobileRevealProps = {
  children: ReactNode;
  delayMs?: number;
  className?: string;
};

/**
 * Lightweight GPU-only scroll-reveal wrapper active only on mobile (< 768px).
 * Desktop (>= 768px) stays 100% static/untouched via md:!opacity-100 md:!transform-none.
 */
export function MobileReveal({ children, delayMs = 0, className = "" }: MobileRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || window.innerWidth >= 768) {
      setVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: visible ? `${delayMs}ms` : "0ms" }}
      className={`transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:!translate-y-0 md:!opacity-100 md:transition-none ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      } ${className}`}
    >
      {children}
    </div>
  );
}
