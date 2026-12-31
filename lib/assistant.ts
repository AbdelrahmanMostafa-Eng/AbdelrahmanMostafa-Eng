import { ago, lastThing, latestRelease, type Live } from "./live"
import { achievements, agents, certificates, disciplines, goals, learning, mainProjects, moreProjects, site, titleOf, toolkit } from "./site"

/** `live` marks an answer whose numbers come from GitHub. */
export type Answer = { text: string; links?: { label: string; href: string }[]; live?: boolean }

/** Used by the questions section and by the assistant. */
export const faq = [
  {
    q: "Are you open to internships?",
    a: "Yes. I am open to internships, collaborations and open-source work. I am still in Grade 12, so tell me the dates and the place, or whether it is remote.",
  },
  {
    q: "Are you already at a university?",
    a: "No. I am finishing high school in Saudi Arabia. The University of Gothenburg is my first goal and Aalto University comes after it. I have not been admitted to either.",
  },
  {
    q: "What does Pharaohs do that a prompt cannot?",
    a: "It checks the command itself, before it runs, with fixed rules instead of another model. The same command always gets the same answer. It does not catch everything, and its README says so.",
  },
  {
    q: "Where does Diarist keep my project's memory?",
    a: "In an encrypted database inside your project folder. There is no server and no account, and nothing leaves your machine.",
  },
  {
    q: "Do you use AI to write code?",
    a: `Yes, I work with ${agents
      .slice(0, -1)
      .map((a) => (a.id === "copilot" ? "GitHub Copilot" : a.name))
      .join(", ")} and ${agents.at(-1)?.name}. Pharaohs and Diarist are built for exactly that way of working.`,
  },
  {
    q: "How does this site stay up to date?",
    a: "While a page is open, it checks GitHub for new contributions and releases every half minute, and for pushes, pull requests and issues every two minutes. A GitHub workflow collects the rest, such as languages.",
  },
]

const projects = { label: "Projects", href: "#projects" }
const contact = { label: "Contact form", href: "#contact" }

/** Says what one of the smaller projects is, in the words of the projects section. */
function project(repo: string) {
  const found = moreProjects.find((item) => item.repo === repo)
  if (!found) return { text: "", links: [projects] }
  return {
    text: `${found.title}: ${found.line[0].toLowerCase()}${found.line.slice(1)}. ${found.body}`,
    links: [
      ...(found.site ? [{ label: `Open ${found.title}`, href: found.site }] : []),
      { label: "More about it", href: `#${repo.toLowerCase()}` },
    ],
  }
}

/** What I do in one of the fields from the skills section, and where to see it. */
function field(title: string) {
  const found = disciplines.find((item) => item.title === title)
  return {
    text: found
      ? `${found.title}: ${found.body[0].toLowerCase()}${found.body.slice(1)} You can see it in ${list(found.seen.map((name) => name.replace(/^Th/, "th")))}.`
      : "",
    links: [{ label: "Skills", href: "#skills" }, projects],
  }
}

const list = (items: string[]) =>
  items.length < 2 ? items.join() : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`
const studies = `${learning.slice(0, -1).join(", ")}, and ${learning.at(-1)}`

/** The tool a question is about. GitHub is left out: it is where everything is, not only a tool. */
function toolIn(asked: string) {
  const words = ` ${asked.toLowerCase().replace(/[?!,;:]|\.(?=\s|$)/g, " ")} `
  return toolkit.find((tool) => tool.id !== "github" && words.includes(` ${tool.name.toLowerCase()} `))
}

type Intent = { patterns: RegExp[]; answer: (live: Live) => Answer }

const skills: Intent = {
  patterns: [/skills?|stack|languages?|tech|tools?|python|typescript|rust|c\+\+|learning/i],
  answer: () => ({
    text: `Mostly Python and TypeScript, with ${list(toolkit.slice(5, 9).map((tool) => tool.name))} for the web. I am now learning ${studies}.`,
    links: [{ label: "Toolkit", href: "#skills" }],
  }),
}

function aboutTool(name: string, { languages }: Live): Answer {
  const share = languages.find((language) => language.name === name)?.share
  return {
    text: learning.includes(name)
      ? `I am learning ${name} now. Most of my code is in Python and TypeScript.`
      : `Yes, ${name} is in my toolkit.${share ? ` It is ${share}% of the code in Pharaohs, Diarist and FieldShift.` : " Most of my code is in Python and TypeScript."}`,
    links: [{ label: "Toolkit", href: "#skills" }],
    live: !!share,
  }
}

const intents: Intent[] = [
  {
    patterns: [/^(hi|hello|hey|salam|yo|good (morning|evening|afternoon))\b/i],
    answer: () => ({ text: "Hello! Ask me about my projects, my results, my plans or how to reach me." }),
  },
  {
    patterns: [/install|download (it|phara|diar)/i],
    answer: () => ({
      text: `${list(mainProjects.map((item) => item.title))} run on Linux, macOS and Windows. The install steps are in the README of each one.`,
      links: mainProjects.map((item) => ({ label: `Install ${item.title}`, href: item.install })),
    }),
  },
  {
    patterns: [/phara?oh?s?|pharoah/i],
    answer: (live) => ({
      text: `Pharaohs is a risk check for AI coding agents. It rates a command before it runs, then lets it through, asks you first or refuses. The latest release is ${latestRelease(live, "pharaohs")?.tag ?? "on GitHub"}.`,
      live: true,
      links: [
        { label: "How it works", href: "/pharaohs/" },
        { label: "Pharaohs site", href: "https://pharaohs-agents.vercel.app" },
        { label: "Try the demo", href: "#pharaohs" },
      ],
    }),
  },
  {
    patterns: [/diarist/i],
    answer: (live) => ({
      text: `Diarist gives AI coding agents an encrypted memory that stays inside the project. The latest release is ${latestRelease(live, "diarist")?.tag ?? "on GitHub"}, and it is on PyPI.`,
      live: true,
      links: [
        { label: "How it works", href: "/diarist/" },
        { label: "Diarist site", href: "https://diarist-agents.vercel.app" },
        { label: "Try the demo", href: "#diarist" },
      ],
    }),
  },
  { patterns: [/field ?shift|\bcrops?\b|\bfarm/i], answer: () => project("fieldshift") },
  {
    patterns: [/nasa|space apps|hackathon/i],
    answer: () => ({
      text: "I took part in the NASA Space Apps Challenge 2026 and built FieldShift for it, a decision aid for farmers that uses NASA data.",
      links: [...project("fieldshift").links, { label: "Certificate", href: "#certificates" }],
    }),
  },
  {
    patterns: [
      /certif|credential|credly|cisco|hugging ?face|dubai|prompters|galactic/i,
      /^(?!.*(universit|gothenburg|aalto|bachelor|master)).*\bcourses?\b/i,
    ],
    answer: () => ({
      text: `I have ${certificates.length} certificates. ${certificates
        .map((item) => `${item.title}, from ${item.by}: ${item.note.charAt(0).toLowerCase()}${item.note.slice(1)}`)
        .join(" ")}`,
      links: [{ label: "Certificates", href: "#certificates" }],
    }),
  },
  {
    patterns: [/(this|the) (site|website|page|portfolio)/i, /how.*(built|made|updated?|up to date)/i, /source code/i],
    answer: () => ({
      text: `${faq[5].a} It is a static Next.js site, and the sand at the top is plain WebGL.`,
      links: [{ label: "Source", href: site.sourceUrl }],
    }),
  },
  {
    patterns: [/latest|recent|newest|last (push|commit|update|activity|active|seen)|release/i],
    answer: (live) => {
      const last = lastThing(live)
      const release = live.releases[0]
      return {
        text: `${last ? `The last thing on my GitHub is ${titleOf(last.repo)}${last.what && ` ${last.what}`}: ${last.did.replace("PR", "pull request").toLowerCase()} ${ago(last.at)}. ` : ""}${release ? `The newest release is ${titleOf(release.repo)} ${release.tag}, ${ago(release.publishedAt)}.` : ""}`,
        live: true,
        links: [
          ...(last ? [{ label: `Open ${titleOf(last.repo)} ${last.what}`.trim(), href: last.url }] : []),
          { label: "Activity", href: "#activity" },
        ],
      }
    },
  },
  {
    patterns: [/contribution|streak|commits?\b|\bactive\b|pull requests?|\bprs?\b|\bissues?\b/i],
    answer: ({ contributions: c }) => ({
      text: `${c.total.toLocaleString("en-US")} contributions in the last year, on ${c.activeDays} days. ${
        c.kinds
          ? `They include ${c.kinds.commits} commits, ${c.kinds.pulls} pull requests and ${c.kinds.issues} issues. `
          : ""
      }The current streak is ${c.currentStreak} days and the longest is ${c.longestStreak}.`,
      live: true,
      links: [{ label: "Activity", href: "#activity" }],
    }),
  },
  {
    patterns: [/intern|hire|job|collab|available|open to/i],
    answer: () => ({ text: faq[0].a, links: [contact, { label: "LinkedIn", href: site.linkedinUrl }] }),
  },
  {
    patterns: [/contact|reach|e-?mail|message|get in touch|talk/i],
    answer: () => ({
      text: `Write to ${site.email}, use the form on this page, or find me on LinkedIn.`,
      links: [contact, { label: "Email", href: `mailto:${site.email}` }, { label: "LinkedIn", href: site.linkedinUrl }],
    }),
  },
  {
    patterns: [/resume|\bcv\b|curriculum vitae/i],
    answer: () =>
      site.resumeUrl
        ? { text: "Here is my latest resume.", links: [{ label: "Open the resume", href: site.resumeUrl }] }
        : {
            text: "There is no resume to download yet. LinkedIn has the short version, and this page has the long one.",
            links: [{ label: "LinkedIn", href: site.linkedinUrl }],
          },
  },
  {
    patterns: [
      /^(are|do|have|did) you (?!.*\b(plan|want|hope|going|apply)).*(universit|college|gothenburg|aalto|enrolled|admitted|accepted)/i,
    ],
    answer: () => ({ text: faq[1].a, links: [{ label: "Pathway", href: "#pathway" }] }),
  },
  {
    patterns: [
      /gothenburg|sweden|aalto|finland|universit|bachelor|master|pathway|roadmap|\bplans?\b|future|after (high )?school|admitted|\bappl(y|ying|ied)\b/i,
    ],
    answer: () => ({
      text: "First, the BSc in Computer Science and AI at the University of Gothenburg, applying for 2027. After that, the MSc in Computer Science at Aalto University, with a focus on Secure Systems. I have not been admitted to either yet.",
      links: [
        { label: "Pathway", href: "#pathway" },
        { label: "Roadmap", href: site.roadmapUrl },
      ],
    }),
  },
  {
    patterns: [/\b(ai|agents?|claude|copilot|codex|cursor|manus|v0|antigravity)\b/i],
    answer: () => ({ text: faq[4].a.replace(/^Yes, /, ""), links: [{ label: "Toolkit", href: "#skills" }] }),
  },
  {
    patterns: [/goals?/i],
    answer: () => ({
      text: `${goals.filter((goal) => goal.done).length} of my ${goals.length} goals for 2026–27 are done. Next: ${goals
        .filter((goal) => !goal.done)
        .slice(0, 2)
        .map((goal) => goal.text.toLowerCase().replace("university of gothenburg", "University of Gothenburg"))
        .join(", then ")}.`,
      links: [{ label: "Goals", href: "#pathway" }],
    }),
  },
  {
    patterns: [/school|grade|gpa|\bsat\b|\bact\b|scores?|academic|stud(y|ies)|results?/i],
    answer: () => ({
      text: "Grade 12 in an American curriculum, with a 4.0 GPA. SAT 1490 in one sitting (780 Math, 710 Reading and Writing). ACT subject tests: 36 in Math 1 and 34 in Biology.",
      links: [{ label: "Results", href: "#about" }],
    }),
  },
  {
    patterns: [/achiev|award/i],
    answer: () => ({
      text: `${achievements.flatMap((group) => group.items.map((item) => item.title)).join(". ")}.`,
      links: [{ label: "Achievements", href: "#achievements" }],
    }),
  },
  {
    patterns: [/projects?|repos?|portfolio|what.*(build|made?|working on)/i],
    answer: ({ profile }) => ({
      text: `My main projects are Pharaohs, a risk check for AI coding agents, and Diarist, their encrypted memory. I also built FieldShift, a crop planner on NASA data. In total I have ${profile.publicRepos} public repositories.`,
      live: true,
      links: [projects, { label: "GitHub", href: site.githubUrl }],
    }),
  },
  { patterns: [/secur|cyber|hack/i], answer: () => field("Cybersecurity") },
  { patterns: [/web ?(dev|apps?|sites?)|front-?end/i], answer: () => field("Web development") },
  { patterns: [/data analysis|charts?\b/i], answer: () => field("Data analysis") },
  {
    patterns: [/learn/i],
    answer: () => ({
      text: `I am now learning ${studies}.`,
      links: [{ label: "Skills", href: "#skills" }],
    }),
  },
  skills,
  {
    patterns: [/where|location|country|saudi|time ?zone/i],
    answer: ({ profile }) => ({ text: `${profile.location ?? site.location}, three hours ahead of UTC.` }),
  },
  {
    patterns: [/who (are|is)|about (you|abdelrahman)|introduce|\bbio\b|yourself/i],
    answer: ({ profile }) => ({
      text: `I'm ${site.fullName}, a Grade 12 student in ${profile.location ?? site.location}. I build security tools, web apps and developer tools. My GitHub bio says "${profile.bio?.trim() ?? "Js don't be average."}"`,
      links: [{ label: "About", href: "#about" }],
    }),
  },
  {
    patterns: [/linked ?in|instagram|git ?hub|socials?\b|follow/i],
    answer: ({ socials }) => {
      const names: Record<string, string> = { linkedin: "LinkedIn", instagram: "Instagram" }
      const links = [
        { label: "GitHub", href: site.githubUrl },
        ...socials.flatMap(({ provider, url }) => (names[provider] ? [{ label: names[provider], href: url }] : [])),
      ]
      return { text: `You can find me on ${list(links.map((link) => link.label))}.`, links }
    },
  },
  {
    patterns: [/thank|thx|cheers/i],
    answer: () => ({ text: "You're welcome.", links: [contact] }),
  },
  {
    patterns: [/^(bye|goodbye|see you|good night)\b/i],
    answer: () => ({ text: "Goodbye, and thanks for the visit.", links: [contact] }),
  },
]

const questions = [
  "Who are you?",
  "What do you build?",
  "What's your latest release?",
  "Are you open to internships?",
  "What are your plans?",
  "How active are you on GitHub?",
  "What is FieldShift?",
  "What are you learning?",
  "Which AI tools do you use?",
  "How do I reach you?",
]

/** The next questions to offer, without the ones that have been asked. */
export function suggest(asked: (string | undefined)[]) {
  const left = questions.filter((question) => !asked.includes(question))
  return (left.length ? left : questions).slice(0, 3)
}

export function answer(question: string, live: Live): Answer {
  const asked = question.trim()
  const known = faq.find((item) => item.q === asked)
  if (known) return { text: known.a }
  if (/[\u0600-\u06ff]/.test(asked)) {
    return { text: "Hello! I can only answer in English here, but you can write to me.", links: [contact] }
  }
  const intent = intents.find((item) => item.patterns.some((pattern) => pattern.test(asked)))
  const tool = toolIn(asked)
  if (tool && (!intent || intent === skills)) return aboutTool(tool.name, live)
  return (
    intent?.answer(live) ?? {
      text: "I don't have an answer for that one. I know about my projects, skills, results, plans and how to reach me. For anything else, send me a message.",
      links: [projects, contact],
    }
  )
}
