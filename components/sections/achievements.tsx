import { achievements } from "@/lib/site"
import { Label, vars } from "../ui"

export function Achievements() {
  return (
    <section id="achievements" className="sec ink lines" data-tone="ink" data-nav="#pathway">
      <div className="g4 fold">
        <div className="pad">
          <Label n="06">Achievements</Label>
        </div>
        <h2 className="h2 c3" data-r>
          The record <span className="acc">so far</span>
        </h2>
      </div>

      <div className="gap">
        {achievements.map((group) => (
          <div key={group.period} className="g4 fold">
            <p className="year h2">
              <i>[</i>
              {group.period}
              <i>]</i>
            </p>
            <ul className="c3 from2">
              {group.items.map((item, i) => (
                <li key={item.title} className="win" data-r style={vars({ "--d": i })}>
                  <h3 className="h3">{item.title}</h3>
                  <p className="mut">
                    {item.detail}
                    {item.link && (
                      <>
                        {" "}
                        <a className="link fg" href={item.link.url} target="_blank" rel="noreferrer">
                          {item.link.label}
                        </a>
                      </>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
