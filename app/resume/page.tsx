import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Shell } from "@/components/shell"
import { Pill } from "@/components/ui"
import { asset } from "@/lib/asset"
import { activities, contact, education, more, plans, skills, summary, work } from "@/lib/resume"
import { site } from "@/lib/site"

const description = `The résumé of ${site.name} on one page: education, projects, skills and activities.`

export const metadata: Metadata = {
  title: "Résumé",
  description,
  alternates: { canonical: "/resume/" },
  openGraph: {
    type: "profile",
    url: "/resume/",
    title: `Résumé | ${site.name}`,
    description,
    siteName: site.name,
    images: [{ url: "/images/share.png", width: 1200, height: 630, alt: `${site.name}. ${site.headline}` }],
  },
}

function Part({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mono">{name}</h2>
      <div>{children}</div>
    </section>
  )
}

const Entry = ({ title, body, when }: { title: string; body: string; when: string }) => (
  <div className="entry">
    <h3>{title}</h3>
    <span className="mono">{when}</span>
    <p>{body}</p>
  </div>
)

export default function Resume() {
  return (
    <Shell>
      <section className="cover ink lines" data-tone="ink">
        <p className="mono mut crumb">
          <a className="link" href={asset("/")}>
            Start page
          </a>
          <span className="acc" aria-hidden="true">
            /
          </span>
          One page, A4
        </p>
        <div className="g4 fold title">
          <h1 className="c3 smaller">Résumé</h1>
          <div className="actions">
            <Pill href={asset(site.resumePdf)} full>
              Open the PDF
            </Pill>
          </div>
        </div>

        <article className="paper" aria-label={`Résumé of ${site.fullName}`}>
          <header>
            <div>
              <p className="name">{site.fullName}</p>
              <p>{summary}</p>
            </div>
            <ul className="mono">
              <li>{site.location}</li>
              {contact.map((link) => (
                <li key={link.url}>
                  <a href={link.url}>{link.label}</a>
                </li>
              ))}
            </ul>
          </header>

          <Part name="Education">
            <div className="entry">
              <h3>{education.title}</h3>
              <span className="mono">{education.when}</span>
              <p>{education.place}</p>
            </div>
            <dl>
              {education.lines.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Part>

          <Part name="Main projects">
            {work.map((project) => (
              <div key={project.title} className="entry">
                <h3>
                  {project.title}
                  <span>{project.line}</span>
                </h3>
                <a className="mono" href={project.link.url}>
                  {project.link.label}
                </a>
                <p>{project.made}</p>
                <ul>
                  {project.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            ))}
          </Part>

          <Part name="More projects">
            <dl>
              {more.map((project) => (
                <div key={project.title}>
                  <dt>
                    <a href={project.url}>{project.title}</a>
                  </dt>
                  <dd>
                    {project.line}. <span>{project.made}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Part>

          <Part name="Skills">
            <dl>
              {skills.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Part>

          <Part name="Activities">
            {activities.map((item) => (
              <Entry key={item.title} {...item} />
            ))}
          </Part>

          <Part name="Plans">
            {plans.map((item) => (
              <Entry key={item.title} {...item} />
            ))}
          </Part>
        </article>
      </section>
    </Shell>
  )
}
