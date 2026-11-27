import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "en" | "ar";

export type ProjectItem = {
  id: string;
  index: string;
  categoryLabel: { en: string; ar: string };
  title: { en: string; ar: string };
  titleIsLatinInAr?: boolean;
  description: { en: string; ar: string };
  stackReadout: string;
  tags: readonly string[];
  image: string;
  sourceUrl: string;
};

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: "negm-global-tex",
    index: "01",
    categoryLabel: { en: "CORPORATE & B2B COMMERCE", ar: "مؤسسي وتجارة إلكترونية" },
    title: { en: "NEGM GLOBAL TEX", ar: "نجم جلوبال تكس" },
    titleIsLatinInAr: false,
    description: {
      en: "Bilingual corporate and e-commerce platform engineered for an industrial uniform manufacturer, featuring multi-sector catalog routing and direct WhatsApp checkout.",
      ar: "منصة مؤسسية ومتجر إلكتروني ثنائي اللغة لشركة تصنيع زي موحد، مع كتالوج مصنّف حسب القطاع وإتمام الطلب عبر واتساب.",
    },
    stackReadout: "REACT • VITE • BILINGUAL UI • TECHNICAL SEO",
    tags: ["React", "Vite", "SEO"],
    image: `${import.meta.env.BASE_URL}assets/work/negm-tex.webp`,
    sourceUrl: "https://github.com",
  },
  {
    id: "px-store",
    index: "02",
    categoryLabel: { en: "NEXT-GEN GAMING STORE", ar: "متجر ألعاب رقمي" },
    title: { en: "PX STORE", ar: "PX STORE" },
    titleIsLatinInAr: true,
    description: {
      en: "High-contrast digital storefront for PlayStation titles, accessories, and gift cards engineered with smooth 3D motion transitions and instant filtering.",
      ar: "متجر ألعاب لأجهزة PlayStation والإكسسوارات وبطاقات الهدايا، بواجهة داكنة عالية التباين وحركة ثلاثية الأبعاد سلسة.",
    },
    stackReadout: "NEXT.JS • TYPESCRIPT • 3D MOTION • TAILWIND CSS",
    tags: ["Next.js", "TypeScript", "Tailwind"],
    image: `${import.meta.env.BASE_URL}assets/work/px-store.webp`,
    sourceUrl: "https://github.com",
  },
  {
    id: "educomp",
    index: "03",
    categoryLabel: { en: "COMPETITION WEB PLATFORM", ar: "منصة مسابقات تفاعلية" },
    title: { en: "EDUCOMP", ar: "EDUCOMP" },
    titleIsLatinInAr: true,
    description: {
      en: "Full-stack student competition portal orchestrating multi-step registration, team discovery workflows, and live leaderboard standings.",
      ar: "بوابة مسابقات طلابية متكاملة تشمل التسجيل، استعراض الفرق، ولوحة متصدرين تفاعلية لحظية.",
    },
    stackReadout: "REACT • NODE.JS • LIVE LEADERBOARD • TAILWIND CSS",
    tags: ["React", "Node.js", "Tailwind"],
    image: `${import.meta.env.BASE_URL}assets/work/educomp.webp`,
    sourceUrl: "https://github.com",
  },
  {
    id: "maison",
    index: "04",
    categoryLabel: { en: "QUIET-LUXURY E-COMMERCE", ar: "تجارة أزياء فاخرة" },
    title: { en: "MAISON", ar: "MAISON" },
    titleIsLatinInAr: true,
    description: {
      en: "Minimalist luxury fashion storefront built around editorial typography, disciplined grid proportions, and zero-clutter responsive browsing.",
      ar: "متجر أزياء فاخر بتصميم هادئ يعتمد على دقة الشبكة الهندسية وتجربة تصفح متجاوبة وسريعة.",
    },
    stackReadout: "REACT • FLUID LAYOUT • MOTION UI • TAILWIND CSS",
    tags: ["React", "Tailwind"],
    image: `${import.meta.env.BASE_URL}assets/work/maison.webp`,
    sourceUrl: "https://github.com",
  },
];

export const TECH_MARQUEE = [
  "REACT",
  "NEXT.JS",
  "TYPESCRIPT",
  "THREE.JS",
  "GSAP",
  "TAILWIND CSS",
  "NODE.JS",
  "SUPABASE",
  "PHP",
  "FIGMA",
] as const;

export const COPY = {
  en: {
    nav: {
      links: [
        { label: "WORK", href: "#work" },
        { label: "ABOUT", href: "#about" },
        { label: "CONTACT", href: "#contact" },
      ],
      hireMe: "HIRE ME",
      switchLang: "AR",
      switchAria: "Switch language to Arabic",
    },
    hero: {
      subHeadline: "Car-loving developer",
      scanLabel: "SCAN // BIOMETRICS",
      moveHint: "[ MOVE CURSOR TO SCAN ]",
      shellLabel: "SHELL: 3K_CARBON",
      idLabel: "ID: ANAS_AHMED",
      visorLocked: "VISOR: LOCKED",
      visorBypassed: "VISOR: BYPASSED",
      statusActive: "STATUS: ACTIVE",
      pillReveal: "[ HOLD / CLICK TO REVEAL ]",
      pillLock: "[ CLICK TO LOCK VISOR ]",
      scrollToDrift: "SCROLL TO DRIFT ↓",
    },
    drift: {
      tag: "02 // THE MACHINE",
      heading: "Designed like a supercar. Engineered like a race engine.",
      railLabel: "Scroll to start the drift",
      playIntro: "Play intro",
      playDriftMobile: "Play drift",
      ridePrefix: "01 / THE RIDE",
      rideModel: " — Mercedes-AMG GT Black Series",
      rideMobileModel: " — AMG GT",
      handoff: "03 // Selected work",
    },
    work: {
      label: "03 // SELECTED WORK",
      heading: "Selected builds. Engineered for speed.",
      subLabel: "CURATED TELEMETRY // 01 — 04",
      viewBuildCursor: "VIEW BUILD ↗",
      liveDemo: "LIVE DEMO ↗",
      sourceLink: "SOURCE ↗",
      moreGithub: "VIEW FULL ARCHIVE ON GITHUB ↗",
      modalClose: "CLOSE",
      modalInquire: "INQUIRE ABOUT SIMILAR BUILD ↗",
    },
    underHood: {
      tag: "04 // UNDER THE HOOD",
      heading: "Designed like a supercar. Engineered like a race engine.",
      bio: "I'm Anas Ahmed, a Creative Front-End Developer from Alexandria, Egypt turning ambitious visual direction into tactile, zero-latency web architecture with 60fps motion precision and clean, scalable code.",
      downloadResume: "DOWNLOAD RESUME ↗",
      portraitAlt: "Anas Ahmed in an AMG motorsport suit holding his carbon-fiber racing helmet",
      specs: [
        {
          code: "01",
          label: "FOCUS",
          value: "Interactive 3D & Motion",
          note: "WebGL shaders, scroll-scrubbed timelines & tactile micro-physics",
        },
        {
          code: "02",
          label: "STACK",
          value: "React / Next.js / Three.js / GSAP",
          note: "Type-safe component systems built for production scale",
        },
        {
          code: "03",
          label: "PRECISION",
          value: "60FPS Smooth Architecture",
          note: "GPU-composited transforms, zero layout thrash & fast LCP",
        },
        {
          code: "04",
          label: "LOCATION",
          value: "Alexandria, EG",
          note: "Collaborating worldwide across UTC+2 & remote teams",
        },
      ],
    },
    contact: {
      label: "05 // PIT RADIO",
      availability: "AVAILABLE FOR FREELANCE & ROLES",
      heading: "Let's build something fast.",
      rows: [
        {
          tag: "DIRECT EMAIL",
          value: "anaslking150@gmail.com",
          href: "mailto:anaslking150@gmail.com",
          external: false,
        },
        {
          tag: "GITHUB",
          value: "github.com // anas-ahmed",
          href: "https://github.com",
          external: true,
        },
        {
          tag: "LINKEDIN",
          value: "linkedin.com // anas-ahmed-hasan",
          href: "https://www.linkedin.com",
          external: true,
        },
        {
          tag: "BASE: ALEXANDRIA, EG",
          value: "+20 128 483 8592 // UTC+2",
          href: "tel:+201284838592",
          external: false,
        },
      ],
      form: {
        name: "01 / NAME",
        namePlaceholder: "Your name or team",
        email: "02 / EMAIL",
        emailPlaceholder: "you@company.com",
        brief: "03 / PROJECT BRIEF",
        briefPlaceholder: "Timeline, scope, and what we're building...",
        submit: "TRANSMIT MESSAGE →",
        sentNotice:
          "Transmission ready in your mail client — or write directly to anaslking150@gmail.com.",
      },
    },
    footer: {
      copyright: "© 2026 ANAS AHMED // ENGINEERED IN ALEXANDRIA",
      telemetryPrefix: "ALEXANDRIA, EG //",
      backToGrid: "BACK TO GRID ↑",
    },
  },
  ar: {
    nav: {
      links: [
        { label: "الأعمال", href: "#work" },
        { label: "عني", href: "#about" },
        { label: "تواصل", href: "#contact" },
      ],
      hireMe: "كلّمني",
      switchLang: "EN",
      switchAria: "Switch language to English",
    },
    hero: {
      subHeadline: "مطوّر محب للسيارات",
      scanLabel: "SCAN // BIOMETRICS",
      moveHint: "[ مرّر الماوس لتكشف الوجه ]",
      shellLabel: "SHELL: 3K_CARBON",
      idLabel: "أهلًا، أنا أنس",
      visorLocked: "VISOR: LOCKED",
      visorBypassed: "VISOR: BYPASSED",
      statusActive: "STATUS: ACTIVE",
      pillReveal: "[ اضغط مطوّلًا / انقر للكشف ]",
      pillLock: "[ انقر لإغلاق القناع ]",
      scrollToDrift: "مرّر للدريفت ↓",
    },
    drift: {
      tag: "02 // المحرّك",
      heading: "مصمّم كسيارة خارقة. ومهندَس كمحرّك سباق.",
      railLabel: "مرّر لبدء الدريفت",
      playIntro: "شغّل المقدمة",
      playDriftMobile: "شغّل المقدمة",
      ridePrefix: "01 / الرحلة",
      rideModel: " — Mercedes-AMG GT Black Series",
      rideMobileModel: " — AMG GT",
      handoff: "03 // الأعمال المختارة",
    },
    work: {
      label: "03 // الأعمال المختارة",
      heading: "مشاريع مختارة. مهندسة للسرعة.",
      subLabel: "أبرز الأعمال // 01 — 04",
      viewBuildCursor: "استعرض المشروع ↖",
      liveDemo: "معاينة مباشرة ↖",
      sourceLink: "الكود ↖",
      moreGithub: "استعرض الأرشيف الكامل على GitHub ↖",
      modalClose: "إغلاق",
      modalInquire: "اطلب مشروعًا مشابهًا ↖",
    },
    underHood: {
      tag: "04 // تحت الغطاء",
      heading: "مصمّم كسيارة خارقة. ومهندَس كمحرّك سباق.",
      bio: "أنا أنس أحمد، مطوّر واجهات أمامية إبداعي من الإسكندرية، مصر. أحوّل الرؤى البصرية الجريئة إلى تجارب ويب تفاعلية فائقة السلاسة بسرعة 60FPS وبنية كود نظيفة وقابلة للتوسع.",
      downloadResume: "تحميل السيرة الذاتية ↖",
      portraitAlt: "أنس أحمد ببدلة سباق AMG يحمل خوذته الكربونية",
      specs: [
        {
          code: "01",
          label: "التركيز",
          value: "واجهات تفاعلية وحركة 3D",
          note: "تأثيرات WebGL، تحريك مرتبط بالتمرير وتفاعلات دقيقة",
        },
        {
          code: "02",
          label: "التقنيات",
          value: "React / Next.js / Three.js / GSAP",
          note: "معمارية مكونات حديثة ومهيأة للإنتاج",
        },
        {
          code: "03",
          label: "الدقة",
          value: "بنية سلسة بسرعة 60FPS",
          note: "تسريع رسومي عبر GPU وأداء فوري على جميع الشاشات",
        },
        {
          code: "04",
          label: "الموقع",
          value: "الإسكندرية، مصر",
          note: "متاح للعمل عن بُعد مع الشركات والفرق عالميًا",
        },
      ],
    },
    contact: {
      label: "05 // راديو الحلبة",
      availability: "متاح للمشاريع الحرة والوظائف",
      heading: "خلّينا نبني حاجة سريعة.",
      rows: [
        {
          tag: "البريد المباشر",
          value: "anaslking150@gmail.com",
          href: "mailto:anaslking150@gmail.com",
          external: false,
        },
        {
          tag: "GITHUB",
          value: "github.com // anas-ahmed",
          href: "https://github.com",
          external: true,
        },
        {
          tag: "LINKEDIN",
          value: "linkedin.com // anas-ahmed-hasan",
          href: "https://www.linkedin.com",
          external: true,
        },
        {
          tag: "المقر: الإسكندرية، مصر",
          value: "+20 128 483 8592 // UTC+2",
          href: "tel:+201284838592",
          external: false,
        },
      ],
      form: {
        name: "01 / الاسم",
        namePlaceholder: "اسمك أو اسم الشركة",
        email: "02 / البريد الإلكتروني",
        emailPlaceholder: "you@company.com",
        brief: "03 / تفاصيل المشروع",
        briefPlaceholder: "النطاق، المدة، وتفاصيل ما سنبنيه معًا...",
        submit: "إرسال الرسالة ←",
        sentNotice: "تم تجهيز رسالتك للإرسال — أو تواصل مباشرة عبر anaslking150@gmail.com.",
      },
    },
    footer: {
      copyright: "© 2026 أنس أحمد // هُندس في الإسكندرية",
      telemetryPrefix: "ALEXANDRIA, EG //",
      backToGrid: "العودة للأعلى ↑",
    },
  },
} as const;

type LanguageContextValue = {
  lang: Lang;
  isRTL: boolean;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (typeof COPY)[Lang];
};

const DEFAULT_CONTEXT: LanguageContextValue = {
  lang: "en",
  isRTL: false,
  setLang: () => {},
  toggleLang: () => {},
  t: COPY.en,
};

const LanguageContext = createContext<LanguageContextValue>(DEFAULT_CONTEXT);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");
  const isRTL = lang === "ar";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
  }, [lang, isRTL]);

  const toggleLang = () => setLang((prev) => (prev === "en" ? "ar" : "en"));

  return (
    <LanguageContext.Provider value={{ lang, isRTL, setLang, toggleLang, t: COPY[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
