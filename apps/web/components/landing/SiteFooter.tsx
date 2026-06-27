import Link from "next/link";

import { ShadowLogo } from "@/components/ShadowLogo";

import type { LandingCopy } from "@/lib/i18n/landing";



interface SiteFooterProps {

  copy: LandingCopy["footer"];

}



export function SiteFooter({ copy }: SiteFooterProps) {

  return (

    <footer className="site-footer">

      <div className="site-container site-footer-inner">

        <div className="site-footer-brand">

          <Link href="/" className="site-logo">

            <ShadowLogo size={30} className="site-logo-mark" />

            <span>Shadow Agent</span>

          </Link>

          <p>{copy.tagline}</p>

        </div>

        <div className="site-footer-links">

          <div>

            <h4>{copy.product}</h4>

            <Link href="/chat">{copy.chat}</Link>

            <a href="#features">{copy.features}</a>

            <a href="#models">{copy.models}</a>

          </div>

          <div>

            <h4>{copy.build}</h4>

            <a href="#use-cases">{copy.useCases}</a>

            <a href="#how-it-works">{copy.howItWorks}</a>

          </div>

        </div>

      </div>

      <div className="site-footer-bottom">

        <div className="site-container">

          <span>© {new Date().getFullYear()} Shadow Agent</span>

          <span>{copy.disclaimer}</span>

        </div>

      </div>

    </footer>

  );

}

