import { glance, moreProjects, mainProjects, site } from "@/lib/site"
import { HeroObject } from "../hero-object"
import { Fact, LastPushed, NewestRelease, Pushed } from "../live"
import { Button, Mega, vars } from "../ui"

const headline = ["I", "build", "[security tools],", "web", "apps", "and", "simulators."]

export function Hero() {
  const strip = [
    ...mainProjects.map((p) => ({ name: p.title, line: p.line, href: `#${p.repo}` })),
    ...moreProjects.slice(0, 2).map((p) => ({ name: p.title, line: p.line, href: `#${p.repo.toLowerCase()}` })),
  ]
  return (
    <>
      <section id="top" className="hero ink lines" data-tone="ink">
        <div className="g4 front">
          <h1 className="h1">
            {headline.map((word, i) => (
              <span key={word}>
                <span className="word">
                  <span style={vars({ "--i": i })}>{word.startsWith("[") ? <b>{word}</b> : word}</span>
                </span>{" "}
              </span>
            ))}
          </h1>
          <aside className="card live" aria-label="Live from GitHub">
            <header className="mono">
              <span className="status">
                <span className="dot" aria-hidden="true" />
                Live from GitHub
              </span>
            </header>
            <div className="body">
              <p className="big">
                <Fact of="total" />
              </p>
              <p className="mono mut">contributions in the last year</p>
              <dl className="rows mono">
                <div>
                  <dt className="mut">Newest release</dt>
                  <dd>
                    <NewestRelease />
                  </dd>
                </div>
                <div>
                  <dt className="mut">Last push</dt>
                  <dd>
                    <LastPushed />
                    <span className="mut">
                      <br />
                      <Pushed />
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="mut">Public repos</dt>
                  <dd>
                    <Fact of="repos" />
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        <div className="g4 front intro-row">
          <p className="lead c2 pad">
            I&apos;m Abdelrahman Mostafa, a Grade 12 student in Saudi Arabia. I write software that spots risky commands
            and scam links, plans crops with NASA data and models how a race car behaves.
          </p>
          <div className="cta">
            <Button href="#projects">See the projects</Button>
            <Button href={site.githubUrl}>Open GitHub</Button>
          </div>
        </div>

        <HeroObject />

        <div className="front name">
          <Mega w={7.19} lead={-0.0156}>
            Abdelrahman
          </Mega>
        </div>
      </section>

      <section className="strip glance bone" aria-label="At a glance" data-tone="bone">
        <dl className="g4 half">
          {glance.map((fact) => (
            <div key={fact.label}>
              <dt className="mono mut">{fact.label}</dt>
              <dd>
                <a href={fact.href}>
                  <strong>{fact.value}</strong>
                  <span className="mono mut">{fact.detail}</span>
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </section>
      <nav className="strip bone" aria-label="Projects at a glance" data-tone="bone">
        <ul className="g4 half">
          {strip.map((item) => (
            <li key={item.name}>
              <a href={item.href}>
                <strong>{item.name}</strong>
                <span className="mono mut">{item.line}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
