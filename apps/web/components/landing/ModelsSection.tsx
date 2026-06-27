import { AVAILABLE_MODELS } from "@/lib/models";

import type { LandingCopy } from "@/lib/i18n/landing";



interface ModelsSectionProps {

  copy: LandingCopy["models"];

}



export function ModelsSection({ copy }: ModelsSectionProps) {

  return (

    <section id="models" className="site-section">

      <div className="site-container">

        <div className="site-section-header">

          <h2>{copy.heading}</h2>

          <p>{copy.subheading}</p>

        </div>

        <div className="site-models-grid">

          {AVAILABLE_MODELS.slice(0, 8).map((m) => (

            <div key={m.id} className="site-model-card">

              <div className="site-model-top">

                <span className="site-model-name">{m.name}</span>

                <span className="site-model-provider">{m.provider}</span>

              </div>

              <p>{m.description}</p>

            </div>

          ))}

        </div>

      </div>

    </section>

  );

}

