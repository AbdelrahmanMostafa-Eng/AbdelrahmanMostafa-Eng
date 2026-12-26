"use client"

import { asset } from "@/lib/asset"
import { mainProjects, moreProjects, nav, site } from "@/lib/site"
import { Clock, Pushed, useNetworks } from "./live"
import { YearLine } from "./year-line"

export function Footer({ home = true }: { home?: boolean }) {
  const networks = useNetworks()
  const link = (hash: string) => (home ? hash : asset(`/${hash}`))
  const columns = [
    {
      name: home ? "On this page" : "On the start page",
      links: nav.map((item) => ({ name: item.label, url: link(item.href) })),
    },
    {
      name: "Projects",
      links: [
        ...mainProjects.map((project) => ({ name: project.title, url: asset(`/${project.repo}/`) })),
        ...moreProjects.slice(0, 2).map((project) => ({ name: project.title, url: project.site ?? site.githubUrl })),
        { name: "This site's source", url: site.sourceUrl },
      ],
    },
    {
      name: "Elsewhere",
      links: [...networks, { name: "Email", url: `mailto:${site.email}` }, { name: "Résumé", url: asset("/resume/") }],
    },
  ]
  return (
    <footer className="foot ink lines" data-tone="ink">
      <div className="g4 half">
        <div className="sign pad">
          <span className="mark" aria-hidden="true">
            {site.initials}
          </span>
          <p className="h3">{site.name}</p>
          <p className="mut">Security tools, web apps and race car simulators.</p>
        </div>
        {columns.map((column) => (
          <nav key={column.name} aria-label={column.name}>
            <p className="mono mut head">{column.name}</p>
            <ul>
              {column.links.map(({ name, url }) => (
                <li key={name}>
                  <a
                    className="link off"
                    href={url}
                    {...(url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <YearLine />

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
    </footer>
  )
}
