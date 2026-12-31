import { asset } from "@/lib/asset"
import { achievements, certificates } from "@/lib/site"
import { Label, vars } from "../ui"

export function Achievements() {
  return (
    <section id="achievements" className="sec ink lines" data-tone="ink" data-nav="#pathway">
      <div className="g4 fold">
        <div className="pad">
          <Label n="07">Achievements</Label>
        </div>
        <h2 className="h2 c3" data-r>
          <span className="lit">The record</span> <span className="acc">so far</span>
        </h2>
      </div>

      <div className="gap">
        {achievements.map((group) => (
          <div key={group.period} className="g4 fold">
            <p className="year h2">
              <i>[</i>
              <span className="lit">{group.period}</span>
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
        {certificates.length > 0 && (
          <div id="certificates" className="g4 fold">
            <h3 className="year h2">
              <i>[</i>
              <span className="lit">Certificates</span>
              <i>]</i>
            </h3>
            <ul className="c3 from2">
              {certificates.map((certificate, i) => (
                <li key={certificate.title} className="win" data-r style={vars({ "--d": i })}>
                  <h4 className="h3">{certificate.title}</h4>
                  <div className="mut">
                    <p>
                      {certificate.by}
                      {certificate.date && `, ${certificate.date}`}. {certificate.note}
                    </p>
                    <p className="proofs">
                      <a
                        className="link fg"
                        href={asset(certificate.image)}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`See the certificate: ${certificate.title}`}
                      >
                        See the certificate
                      </a>
                      {certificate.check && (
                        <a
                          className="link fg"
                          href={certificate.check.url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${certificate.check.label}: ${certificate.title}`}
                        >
                          {certificate.check.label}
                        </a>
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  )
}
