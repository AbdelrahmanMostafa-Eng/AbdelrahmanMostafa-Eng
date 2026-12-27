import { newest } from "../lib/calendar.js"

/** The newest contributions and releases, for the website. */
export async function GET() {
  const found = await newest()
  return Response.json(found ?? { error: "GitHub did not answer" }, {
    status: found ? 200 : 502,
    headers: {
      // The copy of the website on GitHub Pages asks here as well.
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-cache",
      ...(found && { "Vercel-CDN-Cache-Control": "max-age=20" }),
    },
  })
}
