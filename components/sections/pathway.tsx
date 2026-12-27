import { asset } from "@/lib/asset"
import { goals, pathway, site } from "@/lib/site"
import { Label, Pill, vars } from "../ui"

export function Pathway() {
  const done = goals.filter((goal) => goal.done).length
  return (
    <section id="pathway" className="sec bone lines" data-tone="bone" data-nav="#pathway">
      <div className="g4 fold">
        <div className="pad">
          <Label n="08">Pathway</Label>
        </div>
        <div className="c3">
          <h2 className="h2" data-r>
            <span className="lit">Saudi Arabia, Sweden,</span> <span className="acc">Finland</span>
          </h2>
          <p className="lead para" data-r>
            This is the plan. I have not applied to or been admitted by either university yet.
          </p>
        </div>
      </div>

      <div className="gap">
        <div className="ruler" aria-hidden="true" />
        <ol className="g4 half steps">
          {pathway.map((step, i) => (
            <li key={step.title} className={i === 0 ? "step now" : "step"} style={vars({ "--i": i, "--d": i })} data-r>
              <p className="mono">
                {step.when}
                {i === 0 && <span className="acc-t"> / Now</span>}
              </p>
              <div className="push">
                <h3 className="h3">{step.title}</h3>
                {step.logo && (
                  <img src={asset(step.logo.src)} alt={step.logo.alt} width={44} height={44} loading="lazy" />
                )}
              </div>
              <p className="mut">{step.body}</p>
              {step.url && (
                <a className="mono link start" href={step.url} target="_blank" rel="noreferrer">
                  About the programme
                </a>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="g4 fold gap-lg">
        <div className="pad">
          <h3 className="h3" data-r>
            Goals for 2026–27
          </h3>
          <p className="big para" data-r>
            <span className="lit">{done}</span>
            <span className="mut">/{goals.length}</span>
          </p>
          <div className="para">
            <Pill href={site.roadmapUrl}>Read the roadmap</Pill>
          </div>
        </div>
        <div className="c3" data-r>
          <div className="seg" aria-hidden="true">
            {goals.map((goal) => (
              <i key={goal.text} className={goal.done ? "f" : undefined} />
            ))}
          </div>
          <ul className="todo para">
            {goals.map((goal) => (
              <li key={goal.text} className={goal.done ? "done" : undefined}>
                <span className="box" aria-hidden="true" />
                <span>{goal.text}</span>
                <span className="mono mut state">{goal.done ? "Done" : "Open"}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
