import { useEffect, useState, type FormEvent } from "react";
import { MobileReveal } from "../components/MobileReveal";
import { CONTACT_EMAIL } from "../hero/assets";
import { useLanguage } from "../i18n/LanguageContext";

function AlexandriaTelemetryClock({ prefix }: { prefix: string }) {
  const [timeStr, setTimeStr] = useState<string>("");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const update = () => setTimeStr(fmt.format(new Date()));
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span dir="ltr" className="label-mono text-muted/65">
      {prefix} {timeStr || "00:00:00"} EET
    </span>
  );
}

export function ContactFooter() {
  const { isRTL, t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [brief, setBrief] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onPrefill = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (typeof detail === "string") {
        setBrief(detail);
      }
    };
    window.addEventListener("prefill-contact-brief", onPrefill);
    return () => window.removeEventListener("prefill-contact-brief", onPrefill);
  }, []);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanSubject = `Portfolio Inquiry — ${name.trim() || "New Project"}`;
    const bodyLines = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      "",
      brief.trim(),
    ].join("\n");
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
      cleanSubject,
    )}&body=${encodeURIComponent(bodyLines)}`;
    setSubmitted(true);
    window.location.href = mailto;
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const labelCls = isRTL ? "label-ar" : "label-mono";
  const headingCls = isRTL ? "type-ar-display" : "type-display-wrap";
  const bodyLeading = isRTL ? "leading-[28px]" : "leading-[26px]";

  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative overflow-hidden border-t border-divider bg-bg py-24 sm:py-28 lg:py-36"
      >
        {/* Mobile subtle telemetry grid + restrained crimson radial ambience behind Pit Radio */}
        <div aria-hidden className="bg-telemetry-grid pointer-events-none absolute inset-0 md:hidden" />
        <div
          aria-hidden
          className="pointer-events-none absolute top-10 left-1/2 h-64 w-[90vw] -translate-x-1/2 rounded-full opacity-[0.09] blur-3xl md:hidden"
          style={{
            background: "radial-gradient(circle, #C8102E 0%, transparent 72%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 sm:px-12 lg:px-20">
          <div className="mx-auto max-w-[1280px]">
            {/* Header: 05 // PIT RADIO + Pulsing Status Badge + Massive Display Headline */}
            <MobileReveal>
              <div>
                <div className="flex flex-wrap items-center gap-4">
                  <span className={`${labelCls} text-muted`}>{t.contact.label}</span>
                  <span
                    className={`${labelCls} inline-flex items-center gap-2.5 rounded-full border border-crimson/40 bg-crimson/10 px-3.5 py-1 text-ink`}
                  >
                    <span aria-hidden className="dot-pulse size-2 rounded-full bg-crimson" />
                    {t.contact.availability}
                  </span>
                </div>

                <h2
                  id="contact-heading"
                  className={`${headingCls} mt-6 text-[clamp(34px,6vw,84px)] text-ink`}
                >
                  {t.contact.heading}
                </h2>
              </div>
            </MobileReveal>

            {/* Split Contact Grid: Left 45% Telemetry Rows | Right 55% Minimal Underline Form */}
            <div className="mt-14 grid grid-cols-1 gap-14 lg:mt-18 lg:grid-cols-[45fr_55fr] lg:gap-20">
              {/* Left (45%): Direct Clickable Telemetry Contact Rows */}
              <div className="border-t border-divider">
                {t.contact.rows.map((row) => (
                  <a
                    key={row.tag}
                    href={row.href}
                    target={row.external ? "_blank" : undefined}
                    rel={row.external ? "noreferrer" : undefined}
                    className="group/row relative flex items-center justify-between gap-4 border-b border-divider py-6 transition-colors duration-200"
                  >
                    <div>
                      <span className={`${labelCls} block text-muted transition-colors duration-200 group-hover/row:text-crimson`}>
                        {row.tag}
                      </span>
                      <span
                        dir="ltr"
                        className="mt-1.5 inline-block font-mono text-[16px] text-ink sm:text-[17px]"
                      >
                        {row.value}
                      </span>
                    </div>

                    <span
                      aria-hidden
                      className={`label-mono text-[16px] text-muted transition-all duration-300 group-hover/row:-translate-y-1 group-hover/row:text-crimson ${
                        isRTL ? "group-hover/row:-translate-x-1" : "group-hover/row:translate-x-1"
                      }`}
                    >
                      {isRTL ? "↖" : "↗"}
                    </span>

                    {/* Animated crimson bottom highlight line */}
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-crimson transition-transform duration-300 ease-out group-hover/row:scale-x-100 rtl:origin-right"
                    />
                  </a>
                ))}
              </div>

              {/* Right (55%): Minimal Underline Telemetry Form */}
              <form onSubmit={onSubmit} className="flex flex-col gap-9">
                {/* 01 / NAME */}
                <div className="relative">
                  <label htmlFor="pit-name" className={`${labelCls} block text-muted`}>
                    {t.contact.form.name}
                  </label>
                  <input
                    id="pit-name"
                    name="name"
                    type="text"
                    required
                    placeholder={t.contact.form.namePlaceholder}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="peer mt-2 h-12 w-full border-b border-divider bg-transparent text-[17px] text-ink placeholder:text-muted/35 focus:outline-none"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-crimson transition-transform duration-300 ease-out peer-focus:scale-x-100 rtl:origin-right"
                  />
                </div>

                {/* 02 / EMAIL */}
                <div className="relative">
                  <label htmlFor="pit-email" className={`${labelCls} block text-muted`}>
                    {t.contact.form.email}
                  </label>
                  <input
                    id="pit-email"
                    name="email"
                    type="email"
                    required
                    dir="ltr"
                    placeholder={t.contact.form.emailPlaceholder}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`peer mt-2 h-12 w-full border-b border-divider bg-transparent text-[17px] text-ink placeholder:text-muted/35 focus:outline-none ${
                      isRTL ? "text-right" : ""
                    }`}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-crimson transition-transform duration-300 ease-out peer-focus:scale-x-100 rtl:origin-right"
                  />
                </div>

                {/* 03 / PROJECT BRIEF */}
                <div className="relative">
                  <label htmlFor="pit-brief" className={`${labelCls} block text-muted`}>
                    {t.contact.form.brief}
                  </label>
                  <textarea
                    id="pit-brief"
                    name="brief"
                    rows={3}
                    required
                    placeholder={t.contact.form.briefPlaceholder}
                    value={brief}
                    onChange={(e) => setBrief(e.target.value)}
                    className={`peer mt-2 w-full resize-y border-b border-divider bg-transparent py-2.5 text-[17px] text-ink placeholder:text-muted/35 focus:outline-none ${bodyLeading}`}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 bottom-[6px] h-px origin-left scale-x-0 bg-crimson transition-transform duration-300 ease-out peer-focus:scale-x-100 rtl:origin-right"
                  />
                </div>

                {/* Wide TRANSMIT MESSAGE → CTA with Smooth Crimson Fill-Sweep Hover */}
                <div className="pt-2">
                  <button
                    type="submit"
                    className={`${labelCls} group/btn relative flex w-full cursor-pointer items-center justify-center overflow-hidden border border-crimson px-8 py-4 text-ink`}
                  >
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-0 origin-left scale-x-0 bg-crimson transition-transform duration-300 ease-out group-hover/btn:scale-x-100 rtl:origin-right"
                    />
                    <span className="relative z-10">{t.contact.form.submit}</span>
                  </button>

                  {submitted && (
                    <p role="status" className="mt-4 text-[14px] text-muted">
                      {t.contact.form.sentNotice}
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Motorsport Footer */}
      <footer className="border-t border-divider bg-bg py-8 sm:py-9">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-5 px-6 sm:px-12 md:flex-row lg:px-20">
          <p className={`${labelCls} text-muted/80`}>{t.footer.copyright}</p>

          <AlexandriaTelemetryClock prefix={t.footer.telemetryPrefix} />

          <button
            type="button"
            onClick={scrollToTop}
            className={`${labelCls} cursor-pointer text-ink transition-colors duration-200 hover:text-crimson`}
          >
            {t.footer.backToGrid}
          </button>
        </div>
      </footer>
    </>
  );
}
