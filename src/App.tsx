import { useEffect, useState } from "react";
import { UnderTheHood } from "./about/UnderTheHood";
import { HelmetHero } from "./hero/HelmetHero";
import { HeroDesktop } from "./hero/HeroDesktop";
import { HeroMobile } from "./hero/HeroMobile";
import { Navbar } from "./hero/Navbar";
import { LanguageProvider } from "./i18n/LanguageContext";
import { ContactFooter } from "./sections/ContactFooter";
import { SelectedWork } from "./sections/SelectedWork";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 900px)").matches : true,
  );
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return isDesktop;
}

export default function App() {
  const isDesktop = useIsDesktop();

  return (
    <LanguageProvider>
      <main id="top" className="bg-bg text-ink">
        <Navbar />
        <HelmetHero />
        {isDesktop ? <HeroDesktop /> : <HeroMobile />}
        <SelectedWork />
        <UnderTheHood />
        <ContactFooter />
      </main>
    </LanguageProvider>
  );
}
