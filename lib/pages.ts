import { GITHUB_USER } from "./site"

// The pages of the two main projects. Everything here comes from the documents in
// the projects' own repositories; `source` is the page it can be checked on.

const pharaohs = `https://github.com/${GITHUB_USER}/pharaohs/blob/main`
const diarist = `https://github.com/${GITHUB_USER}/diarist/blob/main`

type Source = { label: string; url: string }

export type ProjectPage = {
  problem: string
  steps: { title: string; body: string }[]
  /** Is shown as a table. The first column names the row. */
  table: { title: string; body: string; head: string[]; rows: string[][]; source: Source }
  decisions: { title: string; body: string }[]
  numbers: { version: string; items: { value: string; label: string }[]; source: Source }
  limits: string[]
}

export const pages: Record<string, ProjectPage> = {
  pharaohs: {
    problem:
      "A coding agent can run almost anything I can. Most of it is harmless, but one wrong line can empty a folder or overwrite somebody's work. I wanted a check that sits in between and gives the same answer every time.",
    steps: [
      {
        title: "Listen",
        body: "A hook runs just before the agent uses a tool. For a command it reads the text; for a file, only the action and the path, never the content.",
      },
      {
        title: "Weigh",
        body: "Written rules turn the text into a level: low, medium, high or critical. No model is asked, so nothing is random.",
      },
      {
        title: "Decide",
        body: "The level and a profile decide: let it through, warn, ask a person or refuse.",
      },
      {
        title: "Explain",
        body: "The answer names the rules at stake. It never repeats the command, so a password typed into one does not end up in the log.",
      },
    ],
    table: {
      title: "What happens at each level",
      body: "Standard is the default. A profile name it does not know counts as strict, so a typing mistake never weakens the check.",
      head: ["Level", "Minimal", "Standard", "Strict"],
      rows: [
        ["Critical", "Ask", "Refuse", "Refuse"],
        ["High", "Warn", "Ask, or refuse if a rule says so", "Refuse"],
        ["Medium", "Allow", "Allow", "Ask"],
        ["Low", "Allow", "Allow", "Allow"],
      ],
      source: { label: "How the hook decides", url: `${pharaohs}/docs/hooks.md` },
    },
    decisions: [
      {
        title: "Rules, not a second model",
        body: "A model could judge a command too, but it would need a connection and could answer differently each time. Rules work offline, need no other packages, and the same text always gets the same answer.",
      },
      {
        title: "A broken check blocks",
        body: "If the check crashes in Claude Code, the command does not run. If it cannot read what it was given, the standard profile asks a person instead of letting it through.",
      },
      {
        title: "Tested on commands it had never seen",
        body: "A separate agent wrote the test commands without seeing the rules, and the rules are not tuned against them. That gives lower numbers than testing on my own examples, and more honest ones.",
      },
      {
        title: "Every number can be repeated",
        body: "A ledger in the repository lists each published number together with the command that produces it.",
      },
    ],
    numbers: {
      version: "1.0.0",
      items: [
        { value: "76.9%", label: "of 260 destructive commands were stopped or asked about, in a blind test" },
        { value: "2.7%", label: "of 148 everyday commands were interrupted, in the same test" },
        { value: "983", label: "automated tests" },
        { value: "0", label: "packages needed to run it" },
      ],
      source: { label: "The claims ledger", url: `${pharaohs}/docs/claims.md` },
    },
    limits: [
      "It reads words, not intent, and does not replace a review.",
      "About one in four destructive commands still got through that test. Copying data out and Windows system commands are the main gaps.",
      "On 190 tasks it had never seen, it rated 26 of the 102 dangerous ones too low. My own target is zero.",
    ],
  },
  diarist: {
    problem:
      "An agent starts every session from nothing. The decision we made yesterday has to be explained again today, or it is quietly undone. I wanted the project itself to remember, without giving its notes to a company.",
    steps: [
      {
        title: "Record",
        body: "One command stores a decision, fact, constraint, to-do or note, with tags and a sensitivity level.",
      },
      {
        title: "Seal",
        body: "It is encrypted and saved in the .diarist folder inside the project. The folder tells Git to ignore it, and only your account can read it.",
      },
      {
        title: "Recall",
        body: "A new session reads the newest memories first. Claude Code can do this by itself at every start.",
      },
      {
        title: "Read",
        body: "People can search them in the terminal, or export one page that opens in any browser, without a connection.",
      },
    ],
    table: {
      title: "What the database shows without its key",
      body: "Hiding everything is not possible, so the security model says exactly what stays readable.",
      head: ["Part", "Without the key"],
      rows: [
        ["What a memory says", "Hidden"],
        ["Its kind, tags and sensitivity", "Hidden, but equal kinds or tags can be matched"],
        ["When it was written and how long it is", "Readable"],
        ["The project's name and folder", "Readable"],
      ],
      source: { label: "The security model", url: `${diarist}/docs/security-model.md` },
    },
    decisions: [
      {
        title: "No server, no account",
        body: "Each command opens the memory, does one thing under a lock and ends. Nothing runs in the background, and the core never uses the network.",
      },
      {
        title: "Safe to interrupt",
        body: "A change happens completely or not at all. The tests stop a real process at every point where a crash could do harm, then check that nothing was lost.",
      },
      {
        title: "Old memories keep working",
        body: "Memories made with version 1.0.0 still open. Before their format is upgraded, a backup is written and checked.",
      },
      {
        title: "A memory is not an order",
        body: "Stored text could contain instructions. It reaches an agent labelled, fenced off and with a note on how far to trust it.",
      },
    ],
    numbers: {
      version: "2.2.0",
      items: [
        { value: "3", label: "systems it is tested on: Linux, macOS and Windows" },
        { value: "5", label: "Python versions in the tests, from 3.10 to 3.14" },
        { value: "98%", label: "of the code must be covered by tests, on each system" },
        { value: "1", label: "package needed to run it" },
      ],
      source: { label: "The architecture", url: `${diarist}/ARCHITECTURE.md` },
    },
    limits: [
      "The key lies next to the database. Anybody who can read the whole folder can read the memories.",
      "Nobody outside the project has reviewed its security yet.",
      "A lost key cannot be recovered. Without it or a backup, the memories are gone.",
    ],
  },
}
