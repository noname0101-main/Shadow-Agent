import type { LandingCopy } from "@/lib/i18n/landing";



const STEP_NUMS = ["01", "02", "03"] as const;



interface HowItWorksProps {

  copy: LandingCopy["howItWorks"];

}



export function HowItWorks({ copy }: HowItWorksProps) {

  return (

    <section id="how-it-works" className="site-section site-section-alt">

      <div className="site-container">

        <div className="site-section-header">

          <h2>{copy.heading}</h2>

          <p>{copy.subheading}</p>

        </div>

        <div className="site-steps">

          {copy.steps.map((s, index) => (

            <div key={STEP_NUMS[index]} className="site-step">

              <span className="site-step-num">{STEP_NUMS[index]}</span>

              <h3>{s.title}</h3>

              <p>{s.desc}</p>

            </div>

          ))}

        </div>

      </div>

    </section>

  );

}

