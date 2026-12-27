import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { MemoryDemo, VerdictDemo } from "@/components/demo"
import { Pushed, Stars, Version } from "@/components/live"
import { Emblem } from "@/components/sand"
import { ReleasesOf } from "@/components/sections/news"
import { Shell } from "@/components/shell"
import { Label, Pill, vars } from "@/components/ui"
import { asset, stamped } from "@/lib/asset"
import { pages } from "@/lib/pages"
import { GITHUB_USER, mainProjects, site } from "@/lib/site"

type Props = { params: Promise<{ project: string }> }

export const dynamicParams = false
export const generateStaticParams = () => mainProjects.map(({ repo }) => ({ project: repo }))

const demos: Record<string, React.ReactNode> = { pharaohs: <VerdictDemo />, diarist: <MemoryDemo /> }
const host = (url: string) => url.replace("https://", "")

async function load({ params }: Props) {
  const { project: repo } = await params
  const at = mainProjects.findIndex((project) => project.repo === repo)
  if (at < 0) notFound()
  return { project: mainProjects[at], next: mainProjects[(at + 1) % mainProjects.length], page: pages[repo] }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { project } = await load(props)
  const title = `${project.title}: ${project.line.replace(/\.$/, "")}`
  const images = [{ url: stamped(`/images/share-${project.repo}.png`), width: 1200, height: 630, alt: title }]
  return {
    title,
    description: project.body,
    alternates: { canonical: `/${project.repo}/` },
    openGraph: {
      type: "article",
      url: `/${project.repo}/`,
      title,
      description: project.body,
      siteName: site.name,
      images,
    },
    twitter: { card: "summary_large_image", title, description: project.body, images },
  }
}

export default async function ProjectPage(props: Props) {
  const { project, next, page } = await load(props)
  const source = `https://github.com/${GITHUB_USER}/${project.repo}`
  const schema = {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.title,
    description: project.body,
    url: `${site.url}/${project.repo}/`,
    codeRepository: source,
    programmingLanguage: "Python",
    license: "https://opensource.org/license/mit",
    author: { "@type": "Person", name: site.fullName, url: site.url },
  }
  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <section className="cover ink lines" data-tone="ink" data-nav="#projects">
        <p className="mono mut crumb">
          <a className="link" href={asset("/#projects")}>
            Projects
          </a>
          <span className="acc" aria-hidden="true">
            /
          </span>
          <Version repo={project.repo} />
        </p>
        <div className="g4 title">
          <h1 className="c3">
            <span className="lit">{project.title}</span>
          </h1>
          <Emblem repo={project.repo} />
        </div>
        <div className="g4 fold say-what">
          <p className="lead c2 pad">{project.line}</p>
          <div className="c2">
            <p className="mut">{project.body}</p>
            <div className="actions para">
              <Pill href={project.site} full>
                Visit the site
              </Pill>
              <Pill href={source}>Source</Pill>
              <Pill href={project.install}>Install</Pill>
              {project.extra && <Pill href={project.extra.url}>{project.extra.label}</Pill>}
            </div>
          </div>
        </div>
        <div className="g4 fold stage">
          <a className="frame c3" data-shot={project.repo} href={project.site} target="_blank" rel="noreferrer">
            <span className="bar mono mut">
              {host(project.site)} <span aria-hidden="true">↗</span>
            </span>
            <img
              src={asset(project.shot)}
              width={1280}
              height={800}
              alt={`Home page of ${project.title}`}
              fetchPriority="high"
            />
          </a>
          <dl className="rows mono sheet">
            {project.facts.map((fact) => (
              <div key={fact.label}>
                <dt className="mut">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div>
              <dt className="mut">On GitHub</dt>
              <dd>
                <Stars repo={project.repo} />
              </dd>
            </div>
            <div>
              <dt className="mut">Last push</dt>
              <dd>
                <Pushed repo={project.repo} />
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="sec bone lines" data-tone="bone" data-nav="#projects">
        <div className="g4 fold">
          <div className="pad">
            <Label n="01">The problem</Label>
          </div>
          <p className="lead large c3" data-r>
            {page.problem}
          </p>
        </div>
      </section>

      <section className="sec ink lines" data-tone="ink" data-nav="#projects">
        <div className="g4 fold">
          <div className="pad">
            <Label n="02">How it works</Label>
          </div>
          <h2 className="h2 c3" data-r>
            <span className="lit">Four steps,</span> <span className="acc">every time</span>
          </h2>
        </div>
        <ol className="g4 half steps flow gap">
          {page.steps.map((step, i) => (
            <li key={step.title} className="step" style={vars({ "--d": i })} data-r>
              <p className="mono acc-t">[0{i + 1}]</p>
              <h3 className="h3">{step.title}</h3>
              <p className="mut">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="g4 fold gap-lg">
          <div className="c2 wide-pad" data-r>
            <h3 className="h3">Try it yourself</h3>
            <p className="mut para">Real answers from version {page.numbers.version}, shown in your browser.</p>
            <div className="para">{demos[project.repo]}</div>
          </div>
          <div className="c2" data-r>
            <h3 className="h3">{page.table.title}</h3>
            <p className="mut para">{page.table.body}</p>
            {/* It scrolls sideways where it does not fit, also with the keyboard. */}
            <div className="grid para" role="region" aria-label={page.table.title} tabIndex={0}>
              <table>
                <thead>
                  <tr>
                    {page.table.head.map((name) => (
                      <th key={name} scope="col" className="mono mut">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {page.table.rows.map(([name, ...cells]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      {cells.map((cell, i) => (
                        <td key={i}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mono para">
              <a className="link" href={page.table.source.url} target="_blank" rel="noreferrer">
                {page.table.source.label}
              </a>
            </p>
          </div>
        </div>
      </section>

      <section className="sec bone lines" data-tone="bone" data-nav="#projects">
        <div className="g4 fold">
          <div className="pad">
            <Label n="03">Decisions</Label>
          </div>
          <h2 className="h2 c3" data-r>
            <span className="lit">Why it is built</span> <span className="acc">this way</span>
          </h2>
        </div>
        <ul className="gap">
          {page.decisions.map((decision) => (
            <li key={decision.title} className="g4 fold why" data-r>
              <h3 className="h3 c2 pad">{decision.title}</h3>
              <p className="mut c2">{decision.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="sec loud lines" data-tone="loud" data-nav="#projects">
        <div className="g4 fold">
          <div className="pad">
            <Label n="04">Numbers</Label>
          </div>
          <h2 className="h2 c3" data-r>
            <span className="lit">Measured, not claimed</span>
          </h2>
        </div>
        <dl className="g4 half numbers gap">
          {page.numbers.items.map((item, i) => (
            <div key={item.label} data-r style={vars({ "--d": i })}>
              <dt>{item.label}</dt>
              <dd className="big">
                <span className="lit">{item.value}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mono para">
          Version {page.numbers.version}.{" "}
          <a className="link" href={page.numbers.source.url} target="_blank" rel="noreferrer">
            {page.numbers.source.label}
          </a>
        </p>
      </section>

      <section className="sec ink lines" data-tone="ink" data-nav="#projects">
        <div className="g4 fold">
          <div className="pad">
            <Label n="05">Limits</Label>
          </div>
          <div className="c3">
            <h2 className="h2" data-r>
              <span className="lit">What it</span> <span className="acc">does not do</span>
            </h2>
            <ol className="limits gap">
              {page.limits.map((limit, i) => (
                <li key={limit} className="lead" data-r>
                  <span className="mono acc-t">[0{i + 1}]</span>
                  {limit}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="sec bone lines" data-tone="bone" data-nav="#projects">
        <div className="g4 fold">
          <div className="pad">
            <Label n="06">Releases</Label>
          </div>
          <h2 className="h2 c3" data-r>
            <span className="lit">Version</span> <span className="acc">by version</span>
          </h2>
        </div>
        <ReleasesOf repo={project.repo} />
      </section>

      <a className="onward ink" data-tone="ink" data-nav="#projects" href={asset(`/${next.repo}/`)}>
        <div className="g4 fold">
          <div className="c2 pad">
            <p className="mono mut">Next project</p>
            <h2 className="name">
              <span className="lit">{next.title}</span>
            </h2>
            <p className="lead">{next.line}</p>
          </div>
          <div className="frame c2" data-shot={next.repo}>
            <img src={asset(next.shot)} width={1280} height={800} alt="" loading="lazy" decoding="async" />
          </div>
        </div>
      </a>
    </Shell>
  )
}
