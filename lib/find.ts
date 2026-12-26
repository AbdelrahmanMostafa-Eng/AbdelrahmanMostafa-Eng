import { faq } from "./assistant"
import type { Live } from "./live"
import {
  agents,
  certificates,
  disciplines,
  GITHUB_USER,
  mainProjects,
  moreProjects,
  site,
  titleOf,
  toolkit,
} from "./site"

/** One line of the search. It leads somewhere, asks the assistant or does something on the spot. */
export type Found = {
  label: string
  hint: string
  /** Other words it can be found by. */
  words?: string
  href?: string
  ask?: string
  act?: "theme" | "copy"
}

const names = (items: { name: string }[]) => items.map((item) => item.name).join(" ")

/** Everything that can be found, the most useful first. */
export function index(live: Live, networks: { name: string; url: string }[]): Found[] {
  return [
    ...mainProjects.map((project) => ({
      label: project.title,
      hint: "Project page",
      href: `/${project.repo}/`,
      words: `${project.line} ${project.body} how it works limits security cybersecurity python`,
    })),
    { label: "Main projects", hint: "Section", href: "#projects", words: "pharaohs diarist demo work portfolio" },
    ...moreProjects.map((project) => ({
      label: project.title,
      hint: "Project",
      href: `#${project.repo.toLowerCase()}`,
      words: `${project.line} ${project.body} ${project.stack.join(" ")}`,
    })),
    {
      label: "Résumé",
      hint: "Page and PDF",
      href: "/resume/",
      words: "resume cv curriculum vitae download print education skills",
    },
    { label: "About me", hint: "Section", href: "#about", words: "who bio student grade school gpa sat act scores" },
    {
      label: "Skills",
      hint: "Section",
      href: "#skills",
      words: `toolkit stack ${names(toolkit)} ${names(agents)} ${disciplines.map((item) => item.title).join(" ")}`,
    },
    {
      label: "Activity on GitHub",
      hint: "Section",
      href: "#activity",
      words: "contributions commits pull requests issues reviews streak pushes languages",
    },
    { label: "What's new", hint: "Section", href: "#news", words: "news releases changelog versions latest" },
    {
      label: "Achievements",
      hint: "Section",
      href: "#achievements",
      words: `awards nasa space apps schoolhouse sat ${certificates.map((item) => `certificate ${item.title} ${item.by}`).join(" ")}`,
    },
    {
      label: "Pathway",
      hint: "Section",
      href: "#pathway",
      words: "plans goals university gothenburg sweden aalto finland bachelor master future",
    },
    { label: "Questions", hint: "Section", href: "#questions", words: "faq answers" },
    { label: "Contact", hint: "Section", href: "#contact", words: "message form email write hire internship" },
    ...live.releases.slice(0, 5).map((release) => ({
      label: `${titleOf(release.repo)} ${release.tag}`,
      hint: "Release notes",
      href: release.url,
      words: "version changelog",
    })),
    ...mainProjects.flatMap((project) => [
      { label: `${project.title} website`, hint: "Link", href: project.site, words: "docs install" },
      {
        label: `${project.title} source code`,
        hint: "Link",
        href: `https://github.com/${GITHUB_USER}/${project.repo}`,
        words: "github repository",
      },
    ]),
    ...networks.map((network) => ({ label: network.name, hint: "Link", href: network.url, words: "social profile" })),
    { label: "Roadmap", hint: "Link", href: site.roadmapUrl, words: "plans goals" },
    { label: "Source of this site", hint: "Link", href: site.sourceUrl, words: "github code website" },
    { label: "Switch between light and dark", hint: "Action", act: "theme", words: "theme mode colour color" },
    { label: "Copy my email address", hint: "Action", act: "copy", words: "mail contact" },
    ...faq.map((item) => ({ label: item.q, hint: "Question", ask: item.q, words: item.a })),
  ]
}

const simple = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "")

/** How well an entry fits, or 0. Every word has to appear; the start of the name counts most. */
function fit(entry: Found, words: string[]) {
  const label = simple(entry.label)
  const other = simple(`${entry.hint} ${entry.words ?? ""}`)
  let sum = 0
  for (const word of words) {
    if (label.startsWith(word)) sum += 8
    else if (label.includes(` ${word}`)) sum += 5
    else if (other.startsWith(word) || other.includes(` ${word}`)) sum += 2
    else if (word.length > 2 && label.includes(word)) sum += 1
    else return 0
  }
  return sum
}

export function find(entries: Found[], query: string, most = 8): Found[] {
  const asked = query.trim()
  const words = simple(asked).split(/\s+/).filter(Boolean)
  if (!words.length) return entries.slice(0, most)
  const found = entries
    .map((entry) => ({ entry, score: fit(entry, words) }))
    .filter(({ score }) => score)
    .sort((a, b) => b.score - a.score)
    .slice(0, most - 1)
    .map(({ entry }) => entry)
  // Whatever is typed can also be asked.
  return [...found, { label: `Ask: ${asked}`, hint: "Chat", ask: asked }]
}
