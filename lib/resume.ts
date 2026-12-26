import { agents, GITHUB_USER, learning, site, toolkit } from "./site"

// The résumé on one page. The page /resume/ and the PDF both show this text;
// .github/scripts/resume.mjs makes the PDF again after a change.

type Link = { label: string; url: string }

export const contact: Link[] = [
  { label: site.email, url: `mailto:${site.email}` },
  ...[site.url, site.githubUrl, site.linkedinUrl].map((url) => ({
    label: url.replace(/^https:\/\/(www\.)?/, ""),
    url,
  })),
]

export const summary =
  "Grade 12 student in Saudi Arabia who builds security tools, web apps and engineering simulators. The code of every project below is public."

export const education = {
  title: "American Diploma, Grade 12",
  place: "Cognia-accredited school, Saudi Arabia",
  when: "2026–2027",
  lines: [
    ["GPA", "4.0, every semester since 2024"],
    ["SAT", "1490 in one sitting: 780 Math, 710 Reading and Writing"],
    ["ACT subject tests", "36 in Math 1, the top score, and 34 in Biology"],
  ],
}

export const work: { title: string; line: string; made: string; link: Link; points: string[] }[] = [
  {
    title: "Pharaohs",
    line: "A risk check for AI coding agents",
    made: "Python, MIT license",
    link: { label: "pharaohs-agents.vercel.app", url: "https://pharaohs-agents.vercel.app" },
    points: [
      "Reads a command before an agent runs it, rates the risk with written rules, then lets it through, asks a person or refuses. The same text always gets the same answer.",
      "In a blind test of version 1.0.0 it stopped or asked about 76.9% of 260 destructive commands and interrupted 2.7% of 148 everyday ones. The gaps are published too.",
      "983 automated tests in version 1.0.0, and no other packages needed to run it.",
    ],
  },
  {
    title: "Diarist",
    line: "Encrypted, local memory for AI coding agents",
    made: "Python, SQLite, MIT license, on PyPI",
    link: { label: "diarist-agents.vercel.app", url: "https://diarist-agents.vercel.app" },
    points: [
      "Keeps a project's decisions and notes in an encrypted database inside the project. No server, no account.",
      "Tested on Linux, macOS and Windows with Python 3.10 to 3.14. At least 98% of the code has to be covered on each system.",
      "The tests stop a real process at every point where a crash could do harm, then check that nothing was lost.",
    ],
  },
]

const repo = (name: string) => `https://github.com/${GITHUB_USER}/${name}`

export const more: { title: string; url: string; line: string; made: string }[] = [
  {
    title: "FieldShift",
    url: "https://fieldshift-theta.vercel.app",
    line: "Compares crop rotations with NASA data",
    made: "TypeScript, Next.js, MapLibre",
  },
  {
    title: "LureRadar",
    url: "https://lureradar.vercel.app",
    line: "Scores scam links offline, with free blocklists",
    made: "Python, Astro, TypeScript, Docker",
  },
  {
    title: "FSAE Telemetry Simulator",
    url: repo("fsae-telemetry-simulator"),
    line: "Lap times, fuel use and tyre wear of a race car",
    made: "Python, NumPy, Matplotlib",
  },
  {
    title: "Vehicle Dynamics Calculator",
    url: repo("vehicle-dynamics-calculator"),
    line: "Braking, weight transfer, grip and downforce",
    made: "Python, NumPy, Matplotlib",
  },
]

const full: Record<string, string> = {
  Actions: "GitHub Actions",
  Copilot: "GitHub Copilot",
  Antigravity: "Google Antigravity",
}
const names = (items: string[]) => items.map((item) => full[item] ?? item).join(", ")

const group = (name: string, without: string[] = []) =>
  names(toolkit.filter((tool) => tool.group === name && !without.includes(tool.id)).map((tool) => tool.name))

export const skills: [string, string][] = [
  // C++ stands under "Learning": there is no public project in it yet.
  ["Languages", group("Languages", ["cplusplus"])],
  ["Web", group("Web")],
  ["Data", group("Data")],
  ["Tools", group("Tools")],
  ["Testing", group("Testing")],
  ["AI agents", names(agents.map((agent) => agent.name))],
  ["Learning", learning.join(", ").replace(/, ([^,]*)$/, " and $1")],
]

export const activities: { title: string; body: string; when: string }[] = [
  {
    title: "NASA Space Apps Challenge",
    body: "Selected participant. Built FieldShift, a decision aid for farmers.",
    when: "2026",
  },
  { title: "Schoolhouse.world", body: "Volunteer tutor, working towards 150–200+ hours.", when: "Ongoing" },
]

export const plans: { title: string; body: string; when: string }[] = [
  {
    title: "University of Gothenburg, Sweden",
    body: "Apply to the BSc in Computer Science and AI.",
    when: "2027",
  },
  {
    title: "Aalto University, Finland",
    body: "Apply to the MSc in Computer Science, with a focus on Secure Systems.",
    when: "After the BSc",
  },
]
