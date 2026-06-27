"use client";

import { useEffect, useState } from "react";
import { SiteNav } from "@/components/landing/SiteNav";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { ModelsSection } from "@/components/landing/ModelsSection";
import { UseCases } from "@/components/landing/UseCases";
import { CtaBanner } from "@/components/landing/CtaBanner";
import { SiteFooter } from "@/components/landing/SiteFooter";
import {
  getLandingCopy,
  type LandingLocale,
} from "@/lib/i18n/landing";

const STORAGE_KEY = "shadow-agent-locale";

export function LandingPage() {
  const [locale, setLocale] = useState<LandingLocale>("en");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "da") {
      setLocale(stored);
    }
  }, []);

  const handleLocaleChange = (next: LandingLocale) => {
    setLocale(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.lang = next;
  };

  const copy = getLandingCopy(locale);

  return (
    <div className="site-page">
      <SiteNav
        copy={copy.nav}
        locale={locale}
        onLocaleChange={handleLocaleChange}
      />
      <main>
        <Hero copy={copy.hero} />
        <Features copy={copy.features} />
        <HowItWorks copy={copy.howItWorks} />
        <ModelsSection copy={copy.models} />
        <UseCases copy={copy.useCases} />
        <CtaBanner copy={copy.cta} />
      </main>
      <SiteFooter copy={copy.footer} />
    </div>
  );
}
