const baseUrl = import.meta.env.BASE_URL;
const base = `${baseUrl}assets/hero`;

export const asset = {
  drift0: `${base}/drift-0.webp`,
  driftVideo: `${base}/drift.mp4`,
  bracketTL: `${base}/bracket-tl.svg`,
  bracketTR: `${base}/bracket-tr.svg`,
  bracketBL: `${base}/bracket-bl.svg`,
  bracketBR: `${base}/bracket-br.svg`,
  dot: `${base}/dot.svg`,
  railHead: `${base}/rail-head.svg`,
  play: `${base}/icon-play.svg`,
};

export const aboutAsset = {
  helmetVisorClosed: `${baseUrl}assets/about/helmet-visor-closed.webp`,
  helmetFaceReveal: `${baseUrl}assets/about/helmet-face-reveal.webp`,
  helmetMatte: `${baseUrl}assets/about/helmet-matte.webp`,
};

export const CONTACT_EMAIL = "anaslking150@gmail.com";
export const HIRE_HREF = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Project inquiry")}`;

export const NAV_LINKS = [
  { label: "Work", href: "#drift" },
  { label: "About", href: "#about" },
  { label: "Services", href: "#specs" },
  { label: "Contact", href: `mailto:${CONTACT_EMAIL}` },
] as const;
