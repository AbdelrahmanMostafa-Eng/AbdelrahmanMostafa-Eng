import { asset } from "@/lib/asset"
import { scores, site } from "@/lib/site"
import { Fact } from "../live"
import { Label, Pill, vars } from "../ui"

const statement =
  "I started with race cars: calculators and simulators that show what a Formula SAE car does on track. Since then I have built a crop planner on NASA data, a radar for scam links, and security tools for developers. All of their code is public."

const BARS = 14

export function About() {
  return (
    <section id="about" className="sec bone lines" data-tone="bone" data-nav="#about">
      <div className="g4 fold">
        <div className="pad">
          <h2 className="sr">About</h2>
          <Label n="01">About</Label>
        </div>
        <p className="h2 say c3" style={{ textTransform: "none" }}>
          {statement.split(" ").map((word, i) => (
            <span key={i} style={vars({ "--i": i })}>
              {word}{" "}
            </span>
          ))}
        </p>
      </div>

      <div className="g4 fold gap-lg">
        <div className="pad" data-r="up">
          <img
            className="photo"
            src={asset("/images/profile.webp")}
            width={460}
            height={460}
            alt="Folds of sand and blue water, the picture on my GitHub profile"
            decoding="async"
            fetchPriority="low"
          />
        </div>
        <div className="c2 pad words" data-r>
          <p className="lead">
            I study in an American curriculum at a Cognia-accredited school, and my GPA has stayed at 4.0. Next I want
            to study Computer Science and AI at the University of Gothenburg, and I plan to apply for 2027.
          </p>
          <p className="para mut">
            I publish my projects with their source code, so you can check anything you read here. I have been on GitHub
            since <Fact of="since" />.
          </p>
          <div className="actions para">
            <Pill href="#contact" full>
              Work with me
            </Pill>
            <Pill href={asset("/resume/")}>Résumé</Pill>
            <Pill href={site.linkedinUrl}>LinkedIn</Pill>
          </div>
        </div>
        <figure className="quote" data-r style={vars({ "--d": 1 })}>
          <blockquote className="lead">
            <Fact of="bio" />
          </blockquote>
          <figcaption className="mono mut para">My GitHub bio, read live</figcaption>
        </figure>
      </div>

      <div className="gap-lg">
        <h3 className="mono mut">Scores</h3>
        <dl className="g4 half scores">
          {scores.map((score, i) => {
            const full = Math.round(score.share * BARS)
            return (
              <div key={score.label} className="score" style={vars({ "--i": i })} data-r>
                <dt className="mono">{score.label}</dt>
                <dd>
                  <span className="big">{score.value}</span>
                  <span className="note mut">{score.detail}</span>
                  <span className="bars" aria-hidden="true">
                    {Array.from({ length: BARS }, (_, bar) => {
                      const place = BARS - bar
                      return (
                        <i
                          key={bar}
                          className={place === full ? "t" : place < full ? "f" : undefined}
                          style={vars({ "--b": place })}
                        />
                      )
                    })}
                  </span>
                </dd>
              </div>
            )
          })}
        </dl>
        <p className="mono mut">Each column is filled to the share of the top possible score.</p>
      </div>
    </section>
  )
}
