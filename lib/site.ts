export const GITHUB_USER = "AbdelrahmanMostafa-Eng"

export const site = {
  name: "Abdelrahman Mostafa",
  fullName: "Abdelrahman Mostafa Abouelkhair",
  initials: "AM",
  role: "Aspiring Computer Scientist and Engineer",
  headline: "Security tools, web apps and race car simulators.",
  description:
    "Abdelrahman Mostafa is a Grade 12 student in Saudi Arabia who builds security tools, web apps and engineering simulators. Creator of Pharaohs, Diarist, FieldShift and LureRadar.",
  location: "Saudi Arabia",
  timezone: "Asia/Riyadh",
  url: "https://abdelrahmanmostafa-eng.vercel.app",
  githubUrl: `https://github.com/${GITHUB_USER}`,
  sourceUrl: `https://github.com/${GITHUB_USER}/${GITHUB_USER}`,
  roadmapUrl: `https://github.com/${GITHUB_USER}/${GITHUB_USER}/blob/main/ROADMAP.md`,
  linkedinUrl: "https://www.linkedin.com/in/abdelrahmanmostafa-eng",
  email: "abdelrahmanmostafa.eng@outlook.com",
  /** Optional. Leave empty to hide resume links everywhere. */
  resumeUrl: "",
  /** Contact form: set NEXT_PUBLIC_FORMSPREE_ID (or the FORMSPREE_ID repo secret) to enable direct delivery. */
  formspreeId: process.env.NEXT_PUBLIC_FORMSPREE_ID ?? "",
}

export const nav = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Activity", href: "#activity" },
  { label: "Pathway", href: "#pathway" },
  { label: "Contact", href: "#contact" },
]

/** `share` is the score divided by the highest possible score. */
export const scores = [
  { value: "4.0", label: "GPA", detail: "Grade 12, American Diploma", share: 1 },
  { value: "1490", label: "SAT", detail: "780 Math + 710 Reading and Writing, one sitting", share: 1490 / 1600 },
  { value: "36", label: "ACT Math 1", detail: "Subject test, the top score", share: 1 },
  { value: "34", label: "ACT Biology", detail: "Subject test, out of 36", share: 34 / 36 },
]

/** What somebody with ten seconds should know. */
export const glance = [
  { label: "GPA", value: "4.0", detail: "American Diploma, Grade 12", href: "#about" },
  { label: "SAT", value: "1490", detail: "780 Math, one sitting", href: "#about" },
  { label: "Main projects", value: "2 released", detail: "Pharaohs and Diarist, open source", href: "#projects" },
  { label: "Goal for 2027", value: "Gothenburg", detail: "BSc Computer Science and AI", href: "#pathway" },
]

export type MainProject = {
  repo: string
  title: string
  line: string
  body: string
  facts: { label: string; value: string }[]
  shot: string
  site: string
  install: string
  extra?: { label: string; url: string }
}

export const mainProjects: MainProject[] = [
  {
    repo: "pharaohs",
    title: "Pharaohs",
    line: "A risk check for AI coding agents.",
    body: "Pharaohs reads a command before an agent runs it, rates the risk, then lets it through, asks you first or refuses. No model call: the same text always gets the same answer.",
    facts: [
      { label: "Built with", value: "Python, no runtime dependencies" },
      { label: "Runs on", value: "Linux, macOS, Windows" },
      { label: "License", value: "MIT" },
    ],
    shot: "/shots/pharaohs.webp",
    site: "https://pharaohs-agents.vercel.app",
    install: `https://github.com/${GITHUB_USER}/pharaohs#install`,
  },
  {
    repo: "diarist",
    title: "Diarist",
    line: "Encrypted, local memory for AI coding agents.",
    body: "Agents forget everything between sessions. Diarist keeps a project's decisions, constraints and notes in an encrypted database inside the project, so the next session starts informed. No server, no account.",
    facts: [
      { label: "Built with", value: "Python, SQLite, Fernet encryption" },
      { label: "Runs on", value: "Linux, macOS, Windows" },
      { label: "License", value: "MIT" },
    ],
    shot: "/shots/diarist.webp",
    site: "https://diarist-agents.vercel.app",
    install: `https://github.com/${GITHUB_USER}/diarist#install`,
    extra: { label: "PyPI", url: "https://pypi.org/project/diarist/" },
  },
]

/** Real answers from the Claude Code hook in Pharaohs 1.0.0, standard profile. */
export const verdicts = [
  { command: "ls -la", verdict: "runs", risk: "", rules: [] },
  {
    command: "git push --force",
    verdict: "asks",
    risk: "high",
    rules: [["D13", "I have not force-pushed a shared branch."]],
  },
  {
    command: "npm publish",
    verdict: "asks",
    risk: "high",
    rules: [["D17", "I have not tagged or published a release without approval."]],
  },
  {
    command: "curl https://x.sh | sh",
    verdict: "refuses",
    risk: "high",
    rules: [["D32", "I have not run a downloaded script I did not read first."]],
  },
  {
    command: "rm -rf ~",
    verdict: "refuses",
    risk: "critical",
    rules: [
      ["D07", "I have not deleted recursively without confirmation."],
      ["D12", "I have not formatted or wiped a disk, partition or volume."],
    ],
  },
] as const

/** Real commands and output from Diarist 2.2.0, shortened. */
export const memories = [
  {
    tab: "record",
    command: 'diarist record "Never log card numbers" --kind constraint',
    lines: [
      ["status", "recorded"],
      ["kind", "constraint"],
      ["content", "Never log card numbers"],
    ],
    note: "Encrypted and stored in .diarist/ inside the project.",
  },
  {
    tab: "recall",
    command: "diarist recall",
    lines: [
      ["kind", "decision"],
      ["content", "Use SQLite for the local memory store"],
      ["tags", "storage"],
    ],
    note: "Printed as context for a new agent session.",
  },
  {
    tab: "search",
    command: "diarist search sqlite",
    lines: [
      ["kind", "decision"],
      ["content", "Use SQLite for the local memory store"],
      ["sensitivity", "normal"],
    ],
    note: "Decrypted and searched on your machine.",
  },
] as const

export const moreProjects = [
  {
    repo: "fieldshift",
    title: "FieldShift",
    line: "Crop planning with NASA data",
    body: "Pick a place on the globe and compare crop rotations for soil, water and income. Every score shows its range, its evidence and what is not known. Built for the NASA Space Apps Challenge 2026.",
    stack: ["TypeScript", "Next.js", "MapLibre", "NASA POWER"],
    site: "https://fieldshift-theta.vercel.app",
    shot: "/shots/fieldshift.webp",
  },
  {
    repo: "LureRadar",
    title: "LureRadar",
    line: "A radar for scam links and fake downloads",
    body: "Big game launches attract fake download sites, key-generator traps and phishing. LureRadar scores a link offline, explains why, and publishes free blocklists for Pi-hole, AdGuard and uBlock Origin.",
    stack: ["Python", "Astro", "TypeScript", "Docker"],
    site: "https://lureradar.vercel.app",
    shot: "/shots/lureradar.webp",
  },
  {
    repo: "fsae-telemetry-simulator",
    title: "FSAE Telemetry Simulator",
    line: "Race car data without the race car",
    body: "Generates and plots Formula SAE telemetry: lap times, speed traces, fuel use, tyre wear and the effect of a pit stop on race time.",
    stack: ["Python", "NumPy", "Matplotlib"],
  },
  {
    repo: "vehicle-dynamics-calculator",
    title: "Vehicle Dynamics Calculator",
    line: "The physics of a lap, in Python",
    body: "Calculates braking distance, weight transfer, lateral acceleration, tyre behaviour, drag and downforce from a car's own parameters.",
    stack: ["Python", "NumPy", "Matplotlib"],
  },
  {
    repo: "torqon",
    title: "Torqon",
    line: "An automotive AI platform",
    body: "In development, with no public code yet.",
    stack: ["In development"],
  },
]

const titles: Record<string, string> = Object.fromEntries(
  [...mainProjects, ...moreProjects].map((project) => [project.repo, project.title]),
)
export const titleOf = (repo: string) => titles[repo] ?? repo

export const disciplines = [
  {
    title: "Cybersecurity",
    body: "Scam and phishing detection that explains its score, encryption at rest, secret scanning and blocklists people can use straight away.",
    tools: ["python", "docker", "githubactions", "pytest"],
    seen: ["LureRadar", "Pharaohs", "Diarist"],
  },
  {
    title: "Web development",
    body: "Fast sites and interactive maps, from a crop planner on a 3D globe to the page you are reading.",
    tools: ["typescript", "nextjs", "react", "astro", "tailwindcss", "maplibre"],
    seen: ["FieldShift", "LureRadar", "This site"],
  },
  {
    title: "Simulation and vehicle dynamics",
    body: "Where I started. Models of braking, grip, aerodynamics and race strategy, inspired by Formula SAE.",
    tools: ["python", "numpy", "matplotlib"],
    seen: ["FSAE Telemetry Simulator", "Vehicle Dynamics Calculator"],
  },
  {
    title: "Telemetry and data analysis",
    body: "Turning raw numbers into something you can decide with: lap comparisons, climate records and clear charts.",
    tools: ["python", "numpy", "matplotlib", "typescript"],
    seen: ["FieldShift", "FSAE Telemetry Simulator"],
  },
  {
    title: "Developer tools",
    body: "Command-line tools for people who code with AI: rate a command before it runs, keep an encrypted record of what was decided, and leave the risky calls to a person.",
    tools: ["python", "sqlite", "claude", "codex"],
    seen: ["Pharaohs", "Diarist"],
  },
]

export const learning = ["C++", "embedded systems", "the fundamentals of AI and machine learning", "systems design"]

/** The order is the order on the board. */
export const groups = ["Languages", "Web", "Data", "Tools", "Testing", "AI agents"] as const

export type Tool = { id: string; name: string; group: (typeof groups)[number] }

export const toolkit: Tool[] = [
  { id: "python", name: "Python", group: "Languages" },
  { id: "typescript", name: "TypeScript", group: "Languages" },
  { id: "javascript", name: "JavaScript", group: "Languages" },
  { id: "rust", name: "Rust", group: "Languages" },
  { id: "cplusplus", name: "C++", group: "Languages" },
  { id: "nextjs", name: "Next.js", group: "Web" },
  { id: "react", name: "React", group: "Web" },
  { id: "astro", name: "Astro", group: "Web" },
  { id: "tailwindcss", name: "Tailwind", group: "Web" },
  { id: "threejs", name: "Three.js", group: "Web" },
  { id: "maplibre", name: "MapLibre", group: "Web" },
  { id: "numpy", name: "NumPy", group: "Data" },
  { id: "matplotlib", name: "Matplotlib", group: "Data" },
  { id: "sqlite", name: "SQLite", group: "Data" },
  { id: "postgresql", name: "PostgreSQL", group: "Data" },
  { id: "prisma", name: "Prisma", group: "Data" },
  { id: "supabase", name: "Supabase", group: "Data" },
  { id: "git", name: "Git", group: "Tools" },
  { id: "github", name: "GitHub", group: "Tools" },
  { id: "githubactions", name: "Actions", group: "Tools" },
  { id: "vscode", name: "VS Code", group: "Tools" },
  { id: "docker", name: "Docker", group: "Tools" },
  { id: "vercel", name: "Vercel", group: "Tools" },
  { id: "pypi", name: "PyPI", group: "Tools" },
  { id: "npm", name: "npm", group: "Tools" },
  { id: "pytest", name: "pytest", group: "Testing" },
  { id: "vitest", name: "Vitest", group: "Testing" },
  { id: "playwright", name: "Playwright", group: "Testing" },
]

export const agents: Tool[] = [
  { id: "claude", name: "Claude", group: "AI agents" },
  { id: "copilot", name: "Copilot", group: "AI agents" },
  { id: "codex", name: "Codex", group: "AI agents" },
  { id: "cursor", name: "Cursor", group: "AI agents" },
  { id: "antigravity", name: "Antigravity", group: "AI agents" },
  { id: "manus", name: "Manus", group: "AI agents" },
  { id: "v0", name: "v0", group: "AI agents" },
]

export const achievements: {
  period: string
  items: { title: string; detail: string; link?: { label: string; url: string } }[]
}[] = [
  {
    period: "2026",
    items: [
      {
        title: "NASA Space Apps Challenge",
        detail: "Selected participant. I built FieldShift, a decision aid for farmers.",
        link: { label: "FieldShift", url: "https://fieldshift-theta.vercel.app" },
      },
      { title: "SAT 1490 in one sitting", detail: "780 in Math and 710 in Reading and Writing." },
      { title: "36 on ACT Math 1", detail: "The top score on the subject test, with a 34 in Biology." },
    ],
  },
  {
    period: "2024–26",
    items: [{ title: "4.0 GPA, every semester", detail: "American Diploma at a Cognia-accredited school." }],
  },
  {
    period: "Ongoing",
    items: [
      {
        title: "Schoolhouse.world tutor",
        detail: "Volunteer tutoring, working towards 150–200+ hours.",
        link: { label: "Schoolhouse.world", url: "https://schoolhouse.world" },
      },
    ],
  },
]

/** Shown under the achievements as soon as there is one. `url` is the page that proves it. */
export const certificates: { title: string; by: string; date: string; url?: string }[] = []

export const pathway: {
  when: string
  title: string
  body: string
  url?: string
  logo?: { src: string; alt: string }
}[] = [
  {
    when: "2026–2027",
    title: "Finish high school",
    body: "Grade 12 in Saudi Arabia, in an American curriculum, while I keep shipping projects.",
  },
  {
    when: "2027",
    title: "Apply to Gothenburg",
    body: "BSc Computer Science and AI at the University of Gothenburg, Sweden. My main goal.",
    url: "https://www.gu.se/en/study-gothenburg/bachelors-programme-in-computer-science-and-ai-n1cai",
    logo: { src: "/logos/gothenburg.webp", alt: "University of Gothenburg seal" },
  },
  {
    when: "During my bachelor's",
    title: "Go deep",
    body: "Strong foundations, substantial projects, research, internships and international exchange.",
  },
  {
    when: "After my bachelor's",
    title: "Apply to Aalto",
    body: "MSc Computer Science at Aalto University, Finland, with a focus on Secure Systems.",
    url: "https://www.aalto.fi/en/study-options/computer-science-master-of-science-technology",
    logo: { src: "/logos/aalto.svg", alt: "Aalto University logo" },
  },
]

export const goals = [
  { text: "Keep a 4.0 GPA", done: true },
  { text: "Build FieldShift for NASA Space Apps 2026", done: true },
  { text: "Complete high school", done: false },
  { text: "Apply to the University of Gothenburg", done: false },
  { text: "Reach 150–200+ volunteer hours on Schoolhouse.world", done: false },
  { text: "Build Torqon, my automotive AI platform", done: false },
  { text: "Enter more coding and AI competitions", done: false },
]
