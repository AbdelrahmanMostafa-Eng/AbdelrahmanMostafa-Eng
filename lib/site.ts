export const GITHUB_USER = "AbdelrahmanMostafa-Eng"

export const site = {
  name: "Abdelrahman Mostafa",
  fullName: "Abdelrahman Mostafa Abouelkhair",
  initials: "AM",
  role: "Aspiring Computer Scientist and Engineer",
  headline: "Software that simulates, analyzes and optimizes real systems.",
  positioning:
    "Grade 12 student in Saudi Arabia building security tools, tools for AI coding agents and simulation projects. My goal is the BSc in Computer Science and AI at the University of Gothenburg.",
  location: "Saudi Arabia",
  timezone: "Asia/Riyadh",
  url: "https://abdelrahmanmostafa-eng.github.io",
  githubUrl: `https://github.com/${GITHUB_USER}`,
  linkedinUrl: "https://www.linkedin.com/in/abdelrahmanmostafa-eng",
  instagramUrl: "https://www.instagram.com/abdelrahman_abouelkhair/",
  xUrl: "https://x.com/AbdElRahmanm988",
  email: "abdelrahmanmostafa.eng@outlook.com",
  /** Optional. Leave empty to hide resume links everywhere. */
  resumeUrl: "",
  /** Contact form: set NEXT_PUBLIC_FORMSPREE_ID (or the FORMSPREE_ID repo secret) to enable direct delivery. */
  formspreeId: process.env.NEXT_PUBLIC_FORMSPREE_ID ?? "",
  school: "Cognia-accredited American curriculum school",
  gradYear: 2027,
}

export const nav = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Pathway", href: "#pathway" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
]

export const stats = [
  { label: "GPA", value: "4.0", detail: "Grade 12, American Diploma" },
  { label: "SAT", value: "1490", detail: "710 EBRW + 780 Math, one sitting" },
  { label: "AIST Math 1", value: "36", detail: "ACT subject test, perfect score" },
  { label: "AIST Biology", value: "34", detail: "ACT subject test" },
]

export const achievements = [
  {
    title: "FieldShift for NASA Space Apps 2026",
    detail: "A decision aid for farmers, built for the NASA Space Apps Challenge.",
    year: "2026",
  },
  {
    title: "SAT 1490 in one sitting",
    detail: "780 Math, 710 Evidence-Based Reading and Writing.",
    year: "2026",
  },
  {
    title: "Perfect 36 on AIST Math 1",
    detail: "Plus a 34 on the Biology subject test.",
    year: "2026",
  },
  {
    title: "4.0 GPA, every semester",
    detail: "Grade 12 in a Cognia-accredited American Diploma program.",
    year: "2024–26",
  },
  {
    title: "Schoolhouse.world tutor",
    detail: "Working toward 150–200+ certified volunteer hours.",
    year: "Ongoing",
  },
]

export const pathway = [
  {
    when: "2026 — 2027",
    title: "Finish high school",
    body: "Grade 12 in Saudi Arabia, in an American curriculum. Preparing my university application while building projects.",
    tags: ["4.0 GPA", "SAT 1490"],
  },
  {
    when: "2027",
    title: "Apply to the University of Gothenburg",
    body: "BSc in Computer Science and AI, in Sweden. This is my target bachelor's programme.",
    tags: ["Gothenburg", "Computer Science", "AI"],
  },
  {
    when: "During my bachelor's",
    title: "Build strong foundations",
    body: "Substantial technical projects, research and internship opportunities, and a look at international exchange.",
    tags: ["Projects", "Research", "Internships"],
  },
  {
    when: "After graduation",
    title: "Apply for a master's at Aalto University",
    body: "MSc in Computer Science, in Finland, with a focus on Secure Systems.",
    tags: ["Aalto", "Computer Science", "Secure Systems"],
  },
]

export const skills = {
  languages: ["Python", "C++", "JavaScript", "TypeScript", "Rust"],
  tools: ["Git", "GitHub", "VS Code", "Claude", "Next.js", "Vercel", "Supabase"],
  domains: [
    "Vehicle dynamics",
    "Telemetry & data analysis",
    "Simulation",
    "Embedded systems",
    "Web development",
    "AI / ML fundamentals",
    "Systems design",
    "Cybersecurity",
  ],
}

export const goals = [
  { text: "Maintain a 4.0 GPA", done: true },
  { text: "Build FieldShift for the NASA Space Apps Challenge 2026", done: true },
  { text: "Reach 150–200+ volunteer hours on Schoolhouse", done: false },
  { text: "Expand Torqon as a serious automotive AI platform", done: false },
  { text: "Build projects across AI, software, systems, and engineering", done: false },
  { text: "Apply to the University of Gothenburg for Computer Science and AI", done: false },
  { text: "Complete high school", done: false },
]

/** Curated tags for repos whose GitHub metadata is thin. Live data always wins. */
export const repoMeta: Record<
  string,
  { title?: string; tags?: string[]; description?: string; priority?: number }
> = {
  "fsae-telemetry-simulator": {
    title: "FSAE Telemetry Simulator",
    tags: ["Python", "Simulation", "Data viz", "Motorsport"],
    priority: 10,
  },
  "vehicle-dynamics-calculator": {
    title: "Vehicle Dynamics Calculator",
    tags: ["Python", "Physics", "Vehicle dynamics"],
    priority: 9,
  },
  fieldshift: { title: "FieldShift", tags: ["TypeScript", "Next.js", "MapLibre", "NASA data"], priority: 14 },
  LureRadar: { tags: ["Python", "Security", "Astro"], priority: 13 },
  diarist: { title: "Diarist", tags: ["Python", "AI agents", "Local-first", "Encryption"], priority: 19 },
  pharaohs: { title: "Pharaohs", tags: ["Python", "AI agents", "Risk checks"], priority: 20 },
  drminasamuel: { tags: ["TypeScript", "Next.js", "Vercel", "Client work"], priority: 7 },
  "GoogleDrive-Downloader": { tags: ["Python", "CLI", "Networking"], priority: 6 },
  bioenv: {
    tags: ["Rust", "Tooling"],
    description: "Rust tooling written alongside the BioAcademy project.",
    priority: 5,
  },
  chatbot: {
    tags: ["TypeScript", "AI"],
    description: "A TypeScript chatbot experiment built while exploring conversational interfaces.",
    priority: 4,
  },
  torqon: {
    title: "Torqon",
    tags: ["In development", "Motorsport"],
    description: "An automotive AI platform. In development, with no public code yet.",
    priority: 4,
  },
  "vscode-python-environments": { tags: ["VS Code", "Fork", "Localization"], priority: 3 },
  "AbdelrahmanMostafa-Eng.github.io": {
    tags: ["Next.js", "React Three Fiber", "Tailwind"],
    description: "This website. Static Next.js export deployed to GitHub Pages, pulling live data from the GitHub API.",
    priority: 1,
  },
}

/** Repos shown as full cards, in this order. */
export const mainProjects = ["pharaohs", "diarist"]

/** Smaller projects, listed by name under the main cards. */
export const otherProjects = [
  "fieldshift",
  "LureRadar",
  "fsae-telemetry-simulator",
  "vehicle-dynamics-calculator",
  "torqon",
]

/** Repos hidden from the projects grid (profile README repo has no code). */
export const hiddenRepos = new Set(["AbdelrahmanMostafa-Eng"])
