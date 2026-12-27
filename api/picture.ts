import { drawCalendar, drawNumber, newestOrBundled } from "../lib/calendar.js"

const NUMBERS = {
  total: "total",
  active: "activeDays",
  streak: "currentStreak",
  longest: "longestStreak",
} as const

/** The calendar and the numbers beside it, drawn for the README: ?of=calendar&theme=dark */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const of = searchParams.get("of") ?? "calendar"
  const theme = searchParams.get("theme") === "dark" ? "dark" : "light"
  if (of !== "calendar" && !Object.hasOwn(NUMBERS, of)) return new Response("Not found", { status: 404 })
  const days = await newestOrBundled()
  const picture =
    of === "calendar" ? drawCalendar(days, theme) : drawNumber(days[NUMBERS[of as keyof typeof NUMBERS]], theme)
  return new Response(picture, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      // GitHub keeps pictures of a README unless it is told to ask again every time.
      "Cache-Control": "no-cache",
      "Vercel-CDN-Cache-Control": "max-age=20",
    },
  })
}
