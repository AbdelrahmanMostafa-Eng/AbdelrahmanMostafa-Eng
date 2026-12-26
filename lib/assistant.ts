import { ago, latestRelease, lastPush, type Live } from "./live"
import { achievements, agents, goals, learning, site, toolkit } from "./site"

export type Answer = { text: string; links?: { label: string; href: string }[] }

/** Used by the questions section and by the assistant. */
export const faq = [
  {
    q: "Are you open to internships?",
    a: "Yes. I am open to internships, Formula SAE collaborations and open-source work. I am still in Grade 12, so tell me the dates and the place, or whether it is remote.",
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
    a: "A GitHub workflow collects my contributions, releases, repositories and languages every three hours. Your browser then checks GitHub once more for anything newer.",
  },
]

const projects = { label: "Projects", href: "#projects" }
const contact = { label: "Contact form", href: "#contact" }

type Intent = { patterns: RegExp[]; answer: (live: Live) => Answer }

const intents: Intent[] = [
  {
    patterns: [/^(hi|hello|hey|salam|yo|good (morning|evening|afternoon))\b/i],
    answer: () => ({ text: "Hello! Ask me about my projects, my results, my plans or how to reach me." }),
  },
  {
    patterns: [/pharaohs?/i],
    answer: (live) => ({
      text: `Pharaohs is a risk check for AI coding agents. It rates a command before it runs, then lets it through, asks you first or refuses. The latest release is ${latestRelease(live, "pharaohs")?.tag ?? "on GitHub"}.`,
      links: [
        { label: "Pharaohs site", href: "https://pharaohs-agents.vercel.app" },
        { label: "Try the demo", href: "#pharaohs" },
      ],
    }),
  },
  {
    patterns: [/diarist/i],
    answer: (live) => ({
      text: `Diarist gives AI coding agents an encrypted memory that stays inside the project. The latest release is ${latestRelease(live, "diarist")?.tag ?? "on GitHub"}, and it is on PyPI.`,
      links: [
        { label: "Diarist site", href: "https://diarist-agents.vercel.app" },
        { label: "Try the demo", href: "#diarist" },
      ],
    }),
  },
  {
    patterns: [/(this|the) (site|website|page|portfolio)/i, /how.*(built|made|updated?|up to date)/i, /source code/i],
    answer: () => ({
      text: `${faq[5].a} It is a static Next.js site, and the moving object at the top is plain WebGL.`,
      links: [{ label: "Source", href: site.sourceUrl }],
    }),
  },
  {
    patterns: [/latest|recent|newest|last (push|commit|update)|release/i],
    answer: (live) => {
      const repo = lastPush(live)
      const release = live.releases[0]
      return {
        text: `${repo ? `My last push was to ${repo.name}, ${ago(repo.pushedAt)}. ` : ""}${release ? `The newest release is ${release.repo} ${release.tag}, ${ago(release.publishedAt)}.` : ""}`,
        links: [
          ...(repo ? [{ label: `Open ${repo.name}`, href: repo.url }] : []),
          { label: "Activity", href: "#activity" },
        ],
      }
    },
  },
  {
    patterns: [/contribution|streak|commits?\b/i],
    answer: ({ contributions: c }) => ({
      text: `${c.total.toLocaleString("en-US")} contributions in the last year, on ${c.activeDays} days. The current streak is ${c.currentStreak} days and the longest is ${c.longestStreak}.`,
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
    patterns: [/\b(ai|agents?|claude|copilot|codex|cursor|manus|v0|antigravity)\b/i],
    answer: () => ({ text: faq[4].a, links: [{ label: "Toolkit", href: "#skills" }] }),
  },
  {
    patterns: [
      /gothenburg|sweden|aalto|finland|universit|bachelor|master|pathway|roadmap|\bplans?\b|future|after (high )?school|admitted/i,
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
    patterns: [/achiev|award|nasa|hackathon|volunteer|schoolhouse|tutor/i],
    answer: () => ({
      text: `${achievements.flatMap((group) => group.items.map((item) => item.title)).join(". ")}.`,
      links: [{ label: "Achievements", href: "#achievements" }],
    }),
  },
  {
    patterns: [/projects?|repos?|portfolio|what.*(build|made?|working on)/i],
    answer: ({ profile }) => ({
      text: `My main projects are Pharaohs, a risk check for AI coding agents, and Diarist, their encrypted memory. I also built FieldShift, LureRadar and two vehicle simulators. In total I have ${profile.publicRepos} public repositories.`,
      links: [projects, { label: "GitHub", href: site.githubUrl }],
    }),
  },
  {
    patterns: [/skills?|stack|languages?|tech|tools?|python|typescript|rust|c\+\+|learning/i],
    answer: () => ({
      text: `Mostly Python and TypeScript, with ${toolkit
        .slice(5, 9)
        .map((tool) => tool.name)
        .join(", ")} for the web. I am learning ${learning.slice(0, -1).join(", ")} and ${learning.at(-1)}.`,
      links: [{ label: "Toolkit", href: "#skills" }],
    }),
  },
  {
    patterns: [/where|location|country|saudi|time ?zone/i],
    answer: ({ profile }) => ({ text: `${profile.location ?? site.location}, three hours ahead of UTC.` }),
  },
  {
    patterns: [/who (are|is)|about (you|abdelrahman)|introduce|\bbio\b|yourself/i],
    answer: ({ profile }) => ({
      text: `I'm ${site.fullName}, a Grade 12 student in ${profile.location ?? site.location}. I write security tools, memory for coding agents and engineering simulators. My GitHub bio says "${profile.bio?.trim() ?? "Js don't be average."}"`,
      links: [{ label: "About", href: "#about" }],
    }),
  },
  {
    patterns: [/thank|thx|cheers/i],
    answer: () => ({ text: "You're welcome.", links: [contact] }),
  },
]

export const suggestions = [
  "Who are you?",
  "What do you build?",
  "What's your latest release?",
  "Are you open to internships?",
  "What are your plans?",
]

export function answer(question: string, live: Live): Answer {
  const asked = question.trim()
  const known = faq.find((item) => item.q === asked)
  if (known) return { text: known.a }
  const intent = intents.find((item) => item.patterns.some((pattern) => pattern.test(asked)))
  return (
    intent?.answer(live) ?? {
      text: "I don't have an answer for that one. I know about my projects, skills, results, plans and how to reach me. For anything else, send me a message.",
      links: [projects, contact],
    }
  )
}
