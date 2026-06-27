import Link from "next/link";

import { ShadowLogo } from "@/components/ShadowLogo";

import type { LandingCopy, LandingLocale } from "@/lib/i18n/landing";



interface SiteNavProps {

  copy: LandingCopy["nav"];

  locale: LandingLocale;

  onLocaleChange: (locale: LandingLocale) => void;

}



export function SiteNav({ copy, locale, onLocaleChange }: SiteNavProps) {

  return (

    <nav className="site-nav">

      <div className="site-nav-inner">

        <Link href="/" className="site-logo">

          <ShadowLogo size={30} className="site-logo-mark" />

          <span>Shadow Agent</span>

        </Link>



        <div className="site-nav-links">

          <a href="#features">{copy.features}</a>

          <a href="#how-it-works">{copy.howItWorks}</a>

          <a href="#models">{copy.models}</a>

          <a href="#use-cases">{copy.useCases}</a>

        </div>



        <div className="site-nav-actions">

          <div className="site-lang-switch" role="group" aria-label="Language">

            <button

              type="button"

              className={locale === "en" ? "site-lang-active" : ""}

              onClick={() => onLocaleChange("en")}

            >

              EN

            </button>

            <button

              type="button"

              className={locale === "da" ? "site-lang-active" : ""}

              onClick={() => onLocaleChange("da")}

            >

              DA

            </button>

          </div>

          <Link href="/chat" className="site-btn site-btn-ghost">

            {copy.openChat}

          </Link>

          <Link href="/chat" className="site-btn site-btn-primary">

            {copy.getStarted}

          </Link>

        </div>

      </div>

    </nav>

  );

}

