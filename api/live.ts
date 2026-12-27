// A first look at what Vercel can read from GitHub. Replaced before this is merged.
const USER = "AbdelrahmanMostafa-Eng"

async function look(path: string) {
  const start = Date.now()
  try {
    const response = await fetch(`https://github.com/${path}`, { signal: AbortSignal.timeout(8000) })
    const text = await response.text()
    return {
      path,
      status: response.status,
      ms: Date.now() - start,
      size: text.length,
      cache: response.headers.get("cache-control"),
      age: response.headers.get("age"),
      text,
    }
  } catch (error) {
    return { path, error: String(error), text: "" }
  }
}

export async function GET() {
  const found = await Promise.all([
    look(`users/${USER}/contributions`),
    look(`${USER}.atom`),
    look(`${USER}/pharaohs/releases.atom`),
    look(`${USER}/${USER}/raw/live/github.json`),
  ])
  const html = found[0].text
  return Response.json(
    {
      node: process.version,
      region: process.env.VERCEL_REGION,
      looks: found.map(({ text, ...rest }) => ({ ...rest, start: text.slice(0, 900) })),
      heading: html.match(/<h2[^>]*>[\s\S]*?<\/h2>/)?.[0],
      cells: html.match(/<td[^>]*data-date[\s\S]*?<\/td>/g)?.slice(-4),
      tips: html.match(/<tool-tip[\s\S]*?<\/tool-tip>/g)?.slice(-6),
      count: html.match(/data-date=/g)?.length,
    },
    { headers: { "Cache-Control": "no-store" } },
  )
}
