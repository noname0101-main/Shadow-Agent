import {

  IconBrain,

  IconGlobe,

  IconLayers,

  IconPaperclip,

  IconRefresh,

  IconTools,

} from "@/components/icons/Icons";

import type { LandingCopy } from "@/lib/i18n/landing";



const FEATURE_ICONS = [

  IconTools,

  IconBrain,

  IconLayers,

  IconPaperclip,

  IconRefresh,

  IconGlobe,

] as const;



interface FeaturesProps {

  copy: LandingCopy["features"];

}



export function Features({ copy }: FeaturesProps) {

  return (

    <section id="features" className="site-section">

      <div className="site-container">

        <div className="site-section-header">

          <h2>{copy.heading}</h2>

          <p>{copy.subheading}</p>

        </div>

        <div className="site-features-grid">

          {copy.items.map((f, index) => {

            const Icon = FEATURE_ICONS[index] ?? IconTools;

            return (

              <div key={f.title} className="site-feature-card">

                <div className="site-feature-icon">

                  <Icon size={20} />

                </div>

                <h3>{f.title}</h3>

                <p>{f.desc}</p>

              </div>

            );

          })}

        </div>

      </div>

    </section>

  );

}

