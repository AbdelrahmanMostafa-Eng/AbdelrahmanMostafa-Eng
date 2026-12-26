import { asset } from "@/lib/asset"
import { mainProjects, moreProjects, nav, site } from "@/lib/site"
import { Clock, Pushed } from "./live"
import { Mega } from "./ui"

export function Footer({ home = true }: { home?: boolean }) {
  const link = (hash: string) => (home ? hash : asset(`/${hash}`))
  return (
    <footer className="foot ink lines" data-tone="ink">
      <div className="g4 half">
        <div className="c2 pad">
          <p className="mono mut">Write to me</p>
          <a className="mail" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </div>
        <nav aria-label="Footer">
          <p className="mono mut head">On this page</p>
          <ul>
            {nav.map((item) => (
              <li key={item.href}>
                <a className="link off" href={link(item.href)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Projects">
          <p className="mono mut head">Projects</p>
          <ul>
            {[...mainProjects, ...moreProjects.slice(0, 2)].map((project) => (
              <li key={project.repo}>
                <a className="link off" href={project.site} target="_blank" rel="noreferrer">
                  {project.title}
                </a>
              </li>
            ))}
            <li>
              <a className="link off" href={site.sourceUrl} target="_blank" rel="noreferrer">
                This site&apos;s source
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="g4 half mono mut legal">
        <p>© 2026 {site.name}</p>
        <p>
          {site.location} / <Clock />
        </p>
        <p>
          Last push <Pushed />
        </p>
        <p>
          <a className="link" href={home ? "#top" : asset("/")}>
            Back to the top
          </a>
        </p>
      </div>
      <div data-clear>
        <Mega w={4.37}>Mostafa</Mega>
      </div>
    </footer>
  )
}
