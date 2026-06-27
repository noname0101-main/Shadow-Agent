import Link from "next/link";

import type { LandingCopy } from "@/lib/i18n/landing";



interface CtaBannerProps {

  copy: LandingCopy["cta"];

}



export function CtaBanner({ copy }: CtaBannerProps) {

  return (

    <section className="site-cta">

      <div className="site-container site-cta-inner">

        <h2>{copy.heading}</h2>

        <p>{copy.subheading}</p>

        <div className="site-cta-actions">

          <Link href="/chat" className="site-btn site-btn-primary site-btn-lg">

            {copy.launchChat}

          </Link>

        </div>

        <p className="site-cta-hint">

          {copy.cliHint} <code>pnpm shadow-agent</code>

        </p>

      </div>

    </section>

  );

}

