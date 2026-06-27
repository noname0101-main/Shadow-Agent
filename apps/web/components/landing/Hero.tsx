import Link from "next/link";

import { IconCheck, IconGear } from "@/components/icons/Icons";

import type { LandingCopy } from "@/lib/i18n/landing";



interface HeroProps {

  copy: LandingCopy["hero"];

}



export function Hero({ copy }: HeroProps) {

  return (

    <section className="site-hero">

      <div className="site-hero-glow" aria-hidden />

      <div className="site-container site-hero-inner">

        <div className="site-badge">{copy.badge}</div>

        <h1 className="site-hero-title">

          {copy.titleLine1}

          <br />

          <span className="site-gradient-text">{copy.titleLine2}</span>

        </h1>

        <p className="site-hero-sub">{copy.subtitle}</p>

        <div className="site-hero-actions">

          <Link href="/chat" className="site-btn site-btn-primary site-btn-lg">

            {copy.startBuilding}

          </Link>

          <a href="#features" className="site-btn site-btn-outline site-btn-lg">

            {copy.seeFeatures}

          </a>

        </div>



        <div className="site-hero-demo">

          <div className="site-demo-window">

            <div className="site-demo-bar">

              <span className="site-demo-dot" />

              <span className="site-demo-dot" />

              <span className="site-demo-dot" />

              <span className="site-demo-title">{copy.demoTitle}</span>

            </div>

            <div className="site-demo-body">

              <div className="site-demo-msg site-demo-user">{copy.demoUser}</div>

              <div className="site-demo-msg site-demo-agent">

                <span className="site-demo-tool">

                  <IconGear size={12} /> create_project

                </span>

                <span className="site-demo-tool">

                  <IconGear size={12} /> write_file

                </span>

                <span className="site-demo-tool done">

                  <IconCheck size={12} /> run_command

                </span>

                <p>{copy.demoDone}</p>

              </div>

            </div>

          </div>

        </div>

      </div>

    </section>

  );

}

