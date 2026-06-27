import type { LandingCopy } from "@/lib/i18n/landing";



interface UseCasesProps {

  copy: LandingCopy["useCases"];

}



export function UseCases({ copy }: UseCasesProps) {

  return (

    <section id="use-cases" className="site-section site-section-alt">

      <div className="site-container">

        <div className="site-section-header">

          <h2>{copy.heading}</h2>

          <p>{copy.subheading}</p>

        </div>

        <div className="site-usecases-grid">

          {copy.items.map((u) => (

            <div key={u.title} className="site-usecase-card">

              <h3>{u.title}</h3>

              <p>{u.examples}</p>

            </div>

          ))}

        </div>

      </div>

    </section>

  );

}

