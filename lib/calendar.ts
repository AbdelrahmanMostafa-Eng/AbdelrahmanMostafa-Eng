import snapshot from "../public/data/github.json" with { type: "json" }

// Runs on Vercel, for the two addresses in api/. Reads the calendar that GitHub shows on my profile, for which
// no key is needed, so a contribution is on the website and in the README within a minute of GitHub counting it.

const USER = "AbdelrahmanMostafa-Eng"
const SITE = "https://github.com"
/** Projects whose newest release is looked up as well. */
const RELEASES = ["pharaohs", "diarist"]
/** GitHub is asked at most once in this time, however many people are looking. */
const FRESH = 20_000

export type Days = {
  from: string
  total: number
  counts: number[]
  levels: string
  currentStreak: number
  longestStreak: number
  activeDays: number
}
export type Newest = { at: string; calendar: Days; latest: Record<string, string> }

export function streaks(counts: number[]) {
  let longestStreak = 0
  let run = 0
  for (const count of counts) {
    run = count ? run + 1 : 0
    longestStreak = Math.max(longestStreak, run)
  }
  // A day that has only just started does not end a streak.
  const past = counts.at(-1) === 0 ? counts.slice(0, -1) : counts
  const currentStreak = past.length - 1 - past.lastIndexOf(0)
  return { currentStreak, longestStreak, activeDays: counts.filter(Boolean).length }
}

/** Null when the page is not what it used to be: no number is better than a wrong one. */
export function readCalendar(html: string): Days | null {
  const number = (text: string) => (text === "No" ? 0 : Number(text.replaceAll(",", "")))
  const said = new Map(
    [...html.matchAll(/<tool-tip[^>]*\sfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions?\b/g)].map((m) => [m[1], m[2]]),
  )
  const days = [...html.matchAll(/<td[^>]*\sdata-date=[^>]*>/g)]
    .map(([cell]) => {
      const value = (name: string) => cell.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? ""
      return { date: value("data-date"), level: value("data-level"), count: number(said.get(value("id")) ?? "?") }
    })
    .sort((a, b) => a.date.localeCompare(b.date))
  const total = number(html.match(/<h2[^>]*>\s*([\d,]+)\s+contributions?\s+in the last year/)?.[1] ?? "?")
  const counts = days.map((day) => day.count)
  const whole =
    days.length > 360 &&
    days.length < 375 &&
    days.every((day) => /^\d{4}-\d\d-\d\d$/.test(day.date) && /^[0-4]$/.test(day.level)) &&
    counts.reduce((a, b) => a + b, 0) === total
  return whole ? { from: days[0].date, total, counts, levels: days.map((d) => d.level).join(""), ...streaks(counts) } : null
}

const ask = (path: string, redirect: RequestRedirect = "follow") =>
  fetch(`${SITE}/${path}`, {
    redirect,
    headers: { "User-Agent": "portfolio-numbers", "Accept-Language": "en" },
    signal: AbortSignal.timeout(6000),
  })

/** GitHub sends "releases/latest" on to the release itself, and that address ends with its version. */
async function latestRelease(repo: string) {
  try {
    const target = (await ask(`${USER}/${repo}/releases/latest`, "manual")).headers.get("location")
    return target?.match(/\/releases\/tag\/([^/?#]+)$/)?.[1]
  } catch {
    return undefined
  }
}

let highest: { at: number; calendar: Days } | null = null

/**
 * The servers of GitHub do not all count at the same moment: right after 701, one of them may still say 700.
 * A lower number therefore has to last five minutes before it is believed.
 */
function steady(calendar: Days) {
  const now = Date.now()
  const older =
    highest &&
    highest.calendar.from === calendar.from &&
    highest.calendar.total > calendar.total &&
    now - highest.at < 300_000
  if (!older) highest = { at: now, calendar }
  return highest!.calendar
}

async function look(): Promise<Newest> {
  const [page, ...tags] = await Promise.all([ask(`users/${USER}/contributions`), ...RELEASES.map(latestRelease)])
  const calendar = page.ok ? readCalendar(await page.text()) : null
  if (!calendar) throw new Error(`GitHub answered ${page.status} without a calendar`)
  const latest = Object.fromEntries(RELEASES.flatMap((repo, i) => (tags[i] ? [[repo, decodeURIComponent(tags[i])]] : [])))
  return { at: new Date().toISOString(), calendar: steady(calendar), latest }
}

let asked = 0
let answer: Promise<Newest | null> = Promise.resolve(null)

/** The newest numbers. When GitHub does not answer: the last ones it gave, or null when there are none. */
export function newest() {
  if (Date.now() - asked > FRESH) {
    asked = Date.now()
    const before = answer
    answer = look().catch((error) => {
      console.error(error)
      return before
    })
  }
  return answer
}

/** For the README, which must always get a picture: the numbers from the last deployment when all else fails. */
export const newestOrBundled = async (): Promise<Days> => (await newest())?.calendar ?? snapshot.contributions

// --- Pictures for the README --------------------------------------------------

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif"
const THEMES = {
  light: { text: "#1f2328", soft: "#59636e", levels: ["#eff2f5", "#aceebb", "#4ac26b", "#2da44e", "#116329"] },
  dark: { text: "#f0f6fc", soft: "#9198a1", levels: ["#151b23", "#033a16", "#196c2e", "#2ea043", "#56d364"] },
}
export type Theme = keyof typeof THEMES
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const DAY = 86_400_000
const says = (n: number) => n.toLocaleString("en-US")

/** One square a day, one column a week, starting on a Sunday. */
export function drawCalendar({ from, levels, total }: Days, theme: Theme) {
  const [step, size, top] = [15, 12, 20]
  const start = Date.parse(from)
  const offset = new Date(start).getUTCDay()
  const width = Math.ceil((offset + levels.length) / 7) * step - (step - size)
  const height = top + 7 * step - (step - size)
  const paths = ["", "", "", "", ""]
  let months = ""
  for (let i = 0; i < levels.length; i++) {
    const x = Math.floor((offset + i) / 7) * step
    const y = top + ((offset + i) % 7) * step
    paths[Number(levels[i])] += `M${x} ${y}h${size}v${size}h-${size}z`
    const day = new Date(start + i * DAY)
    if (day.getUTCDate() === 1 && x < width - 24) months += `<text x="${x}" y="11">${MONTHS[day.getUTCMonth()]}</text>`
  }
  const { soft, levels: shades } = THEMES[theme]
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img">` +
    `<title>${says(total)} contributions in the last year</title>` +
    `<g fill="${soft}" font-size="11" font-family="${FONT}">${months}</g>` +
    paths.map((path, level) => (path ? `<path fill="${shades[level]}" d="${path}"/>` : "")).join("") +
    "</svg>"
  )
}

/** A number that looks like the bold text around it, also in the narrow cells on a phone. */
export function drawNumber(value: number, theme: Theme) {
  const text = says(value)
  const width = text.length * 10 + 4
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 20" width="${width}" height="20" role="img">` +
    `<title>${text}</title><text x="${width / 2}" y="14.5" text-anchor="middle" font-size="16" font-weight="600" ` +
    `fill="${THEMES[theme].text}" font-family="${FONT}">${text}</text></svg>`
  )
}
