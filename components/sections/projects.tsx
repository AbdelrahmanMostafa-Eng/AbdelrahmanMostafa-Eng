import { Fragment } from "react"
import { asset } from "@/lib/asset"
import { GITHUB_USER, mainProjects, moreProjects } from "@/lib/site"
import { MemoryDemo, VerdictDemo } from "../demo"
import { Pushed, Stars, Version } from "../live"
import { Swarm } from "../sand"
import { Label, Mega, Pill } from "../ui"

const demos: Record<string, { title: string; demo: React.ReactNode }> = {
  pharaohs: { title: "Try it: pick a command", demo: <VerdictDemo /> },
  diarist: { title: "Try it: pick a step", demo: <MemoryDemo /> },
}

const repos = mainProjects.map((project) => project.repo)

export function Projects() {
  return (
    <section id="projects" className="ink" data-tone="ink" data-nav="#projects">
      <Swarm repos={repos} />
      <div className="opening">
        <Mega w={4.595} lead={0.047} fade>
          Projects
        </Mega>
        <div className="g4 fold">
          <div className="pad">
            <Label n="02">Main projects</Label>
          </div>
          <h2 className="h2 c2" data-r>
            <span className="lit">Released and</span> <span className="acc">open source</span>
          </h2>
          {/* The sand starts here and settles again in the space each project keeps for it. */}
          <div className="slot" data-slot aria-hidden="true" />
        </div>
      </div>

      {mainProjects.map((project, i) => (
        <Fragment key={project.repo}>
          {/* The panel sticks, so links aim at a point that stays where it is. */}
          <div id={project.repo} className="anchor" />
          <div className="rail" data-rail aria-hidden="true" />
          <article className="panel" aria-labelledby={`${project.repo}-title`}>
            <div className="g4 fold">
              <div className="left c2 pad">
                <p className="mono mut">
                  Project [0{i + 1}] <span className="acc">/</span> <Version repo={project.repo} />
                </p>
                <h3 id={`${project.repo}-title`} className="name">
                  <span className="lit">{project.title}</span>
                </h3>
                <p className="lead">{project.line}</p>
                <p className="mut body">{project.body}</p>
                <div className="actions">
                  <Pill href={asset(`/${project.repo}/`)} full>
                    How it works
                  </Pill>
                  <Pill href={project.site}>Visit the site</Pill>
                  <Pill href={`https://github.com/${GITHUB_USER}/${project.repo}`}>Source</Pill>
                  <Pill href={project.install}>Install</Pill>
                  {project.extra && <Pill href={project.extra.url}>{project.extra.label}</Pill>}
                </div>
                <div className="slot" data-slot aria-hidden="true" />
                <dl className="rows mono facts">
                  {project.facts.map((fact) => (
                    <div key={fact.label}>
                      <dt className="mut">{fact.label}</dt>
                      <dd>{fact.value}</dd>
                    </div>
                  ))}
                  <div>
                    <dt className="mut">On GitHub</dt>
                    <dd>
                      <Stars repo={project.repo} />, updated <Pushed repo={project.repo} />
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="right c2">
                <a className="frame" data-shot={project.repo} href={asset(`/${project.repo}/`)}>
                  <span className="bar mono mut">
                    Inside {project.title} <span aria-hidden="true">→</span>
                  </span>
                  <img
                    src={asset(project.shot)}
                    width={1280}
                    height={800}
                    alt={`Home page of ${project.title}`}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <h4 className="mono mut try">{demos[project.repo].title}</h4>
                {demos[project.repo].demo}
              </div>
            </div>
          </article>
        </Fragment>
      ))}
    </section>
  )
}

export function MoreProjects() {
  return (
    <section className="sec bone lines" data-tone="bone" data-nav="#projects">
      <div className="g4 fold">
        <div className="pad">
          <Label n="03">One more project</Label>
        </div>
        <h2 className="h2 c3" data-r>
          <span className="lit">Data</span> <span className="acc">for farmers</span>
        </h2>
      </div>

      <div className="acc-list table gap">
        <div className="g4 mono mut heads" aria-hidden="true">
          <span>[ID]</span>
          <span>[Project]</span>
          <span className="c2">[What it is]</span>
        </div>
        {moreProjects.map((project, i) => (
          <details key={project.repo} id={project.repo.toLowerCase()} name="more" open={i === 0}>
            <summary>
              <span className="mono mut">[0{i + 3}]</span>
              <h3 className="h3">{project.title}</h3>
              <span className="c2">{project.line}</span>
              <span className="plus" aria-hidden="true" />
            </summary>
            <div className="inside g4 fold">
              <div className="from2 pad">
                <ul className="chips">
                  {project.stack.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
                <p className="mono mut para">
                  Updated <Pushed repo={project.repo} />
                </p>
              </div>
              <div className="c2">
                <p className="lead">{project.body}</p>
                <div className="actions para">
                  {project.site && (
                    <Pill href={project.site} full>
                      Visit the site
                    </Pill>
                  )}
                  <Pill href={`https://github.com/${GITHUB_USER}/${project.repo}`}>GitHub</Pill>
                </div>
                {project.shot && (
                  <a className="frame para" href={project.site} target="_blank" rel="noreferrer">
                    <img
                      src={asset(project.shot)}
                      width={1280}
                      height={800}
                      alt={`Home page of ${project.title}`}
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                )}
              </div>
            </div>
          </details>
        ))}
      </div>
    </section>
  )
}
