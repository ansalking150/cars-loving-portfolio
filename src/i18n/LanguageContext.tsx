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
  liveUrl: string;
  sourceUrl: string;
};

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: "px-store",
    index: "01",
    categoryLabel: { en: "NEXT-GEN GAMING STORE", ar: "متجر ألعاب رقمي" },
    title: { en: "PX STORE", ar: "PX STORE" },
    titleIsLatinInAr: true,
    description: {
      en: "High-contrast bilingual digital storefront for PlayStation titles, bundles, and accessories featuring interactive 3D controller showcase and instant deal filtering.",
      ar: "متجر ألعاب ثنائي اللغة لأجهزة PlayStation والباقات والإكسسوارات، بواجهة داكنة عالية التباين وعرض ثلاثي الأبعاد تفاعلي وتصفية فورية للعروض.",
    },
    stackReadout: "NEXT.JS • TYPESCRIPT • 3D MOTION • TAILWIND CSS",
    tags: ["Next.js", "TypeScript", "Tailwind"],
    image: `${import.meta.env.BASE_URL}assets/work/px-store-real.jpg`,
    liveUrl: "https://www.1pxstore.com/ar",
    sourceUrl: "https://github.com/ansalking150",
  },
  {
    id: "globaltex",
    index: "02",
    categoryLabel: { en: "INTERACTIVE TEXTILE SHOWCASE", ar: "منصة نسيج تفاعلية" },
    title: { en: "GLOBALTEX", ar: "GLOBALTEX" },
    titleIsLatinInAr: true,
    description: {
      en: "Luxury textile engineering platform featuring a bespoke golden-thread motion intro, multi-sector fabric catalog, and bilingual Arabic/English editorial experience.",
      ar: "منصة هندسة أقمشة فاخرة تتميز بمقدمة حركية مخصصة للخيط الذهبي، وكتالوج قطاعات متعددة، وتجربة ثنائية اللغة عربية وإنجليزية.",
    },
    stackReadout: "REACT • MOTION UI • BILINGUAL UI • TAILWIND CSS",
    tags: ["React", "Motion", "Bilingual"],
    image: `${import.meta.env.BASE_URL}assets/work/globaltex.jpg`,
    liveUrl: "https://www.global1tex.com/",
    sourceUrl: "https://github.com/ansalking150",
  },
  {
    id: "hegazy-tex-group",
    index: "03",
    categoryLabel: { en: "CORPORATE & B2B COMMERCE", ar: "مؤسسي وتجارة عالمية" },
    title: { en: "HEGAZY TEX GROUP", ar: "مجموعة حجازي تكس" },
    titleIsLatinInAr: false,
    description: {
      en: "Bilingual corporate and B2B manufacturing platform for industrial uniforms and global textile trade, with categorized product lines, capabilities, and quote workflows.",
      ar: "منصة مؤسسية وتجارة B2B ثنائية اللغة لتصنيع الزي الموحد والتجارة العالمية، مع كتالوج منتجات مصنّف وعرض للقدرات وطلبات التسعير.",
    },
    stackReadout: "REACT • VITE • BILINGUAL UI • TECHNICAL SEO",
    tags: ["React", "Vite", "SEO"],
    image: `${import.meta.env.BASE_URL}assets/work/hegazy-tex.jpg`,
    liveUrl: "https://www.hegazytexgroup.com/",
    sourceUrl: "https://github.com/ansalking150",
  },
  {
    id: "appexy",
    index: "04",
    categoryLabel: { en: "SAAS & APP LANDING PAGE", ar: "صفحة هبوط لتطبيق SaaS" },
    title: { en: "APPEXY", ar: "APPEXY" },
    titleIsLatinInAr: true,
    description: {
      en: "Responsive SaaS and mobile app showcase engineered with Tailwind CSS, featuring clean product mockups, feature breakdowns, testimonials, and pricing tiers.",
      ar: "صفحة هبوط متجاوبة لتطبيق ويب وجوال مبنية بـ Tailwind CSS، تضم معاينات التطبيق، المزايا، آراء العملاء، وباقات التسعير.",
    },
    stackReadout: "HTML5 • TAILWIND CSS • RESPONSIVE UI",
    tags: ["Tailwind", "Responsive", "UI"],
    image: `${import.meta.env.BASE_URL}assets/work/appexy.jpg`,
    liveUrl: "https://ansalking150.github.io/tailwind-project-APPEXY/",
    sourceUrl: "https://github.com/ansalking150/tailwind-project-APPEXY",
  },
  {
    id: "zonatime",
    index: "05",
    categoryLabel: { en: "LUXURY WATCHES E-COMMERCE", ar: "متجر ساعات فاخرة" },
    title: { en: "ZONATIME", ar: "ZONATIME" },
    titleIsLatinInAr: true,
    description: {
      en: "Dark-luxury timepiece storefront built around editorial typography, interactive watch gallery switching, and disciplined responsive grid proportions.",
      ar: "متجر ساعات فاخرة بتصميم داكن يعتمد على التايبوجرافي التحريري، ومعرض تفاعلي لتبديل الساعات، وتجربة تصفح متجاوبة.",
    },
    stackReadout: "REACT • MOTION UI • TAILWIND CSS • VERCEL",
    tags: ["React", "Tailwind", "E-Commerce"],
    image: `${import.meta.env.BASE_URL}assets/work/zonatime.jpg`,
    liveUrl: "https://watches-store-wave.vercel.app/",
    sourceUrl: "https://github.com/ansalking150",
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
      pillTapReveal: "[ TAP TO REVEAL ]",
      pillTapHide: "[ TAP TO HIDE ]",
      scrollToDrift: "SCROLL TO DRIFT ↓",
    },
    drift: {
      tag: "02 // THE MACHINE",
      heading: "Pure aerodynamics. Zero compromise.",
      railLabel: "Scroll to start the drift",
      playIntro: "Play intro",
      playDriftMobile: "Play drift",
      playingMobile: "Playing",
      replayDriftMobile: "Replay drift",
      ridePrefix: "02 / THE RIDE",
      rideModel: " — Mercedes-AMG GT Black Series",
      rideMobileModel: " — AMG GT",
      handoff: "03 // Selected work",
    },
    work: {
      label: "03 // SELECTED WORK",
      heading: "Selected builds. Engineered for speed.",
      subLabel: "CURATED TELEMETRY // 01 — 05",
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
      pillTapReveal: "[ اضغط للكشف ]",
      pillTapHide: "[ اضغط للإخفاء ]",
      scrollToDrift: "مرّر للدريفت ↓",
    },
    drift: {
      tag: "02 // المحرّك",
      heading: "ديناميكية هوائية خالصة. بلا تنازلات.",
      railLabel: "مرّر لبدء الدريفت",
      playIntro: "شغّل المقدمة",
      playDriftMobile: "شغّل الدريفت",
      playingMobile: "جاري التشغيل",
      replayDriftMobile: "إعادة الدريفت",
      ridePrefix: "02 / السيارة",
      rideModel: " — Mercedes-AMG GT Black Series",
      rideMobileModel: " — AMG GT",
      handoff: "03 // الأعمال المختارة",
    },
    work: {
      label: "03 // الأعمال المختارة",
      heading: "مشاريع مختارة. مهندسة للسرعة.",
      subLabel: "أبرز الأعمال // 01 — 05",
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
