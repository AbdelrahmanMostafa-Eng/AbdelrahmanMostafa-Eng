// Retakes the project screenshots on the website after a new release.
//   node shots.mjs --check   exits 0 when they are already up to date
//   node shots.mjs [--all]   needs the packages "playwright" and "sharp"
import { readFile, writeFile, mkdir } from "node:fs/promises"
import { createRequire } from "node:module"

const root = new URL("../../", import.meta.url)
const folder = new URL("public/shots/", root)
const record = new URL("versions.json", folder)
const sites = {
  pharaohs: { url: "https://pharaohs-agents.vercel.app" },
  diarist: { url: "https://diarist-agents.vercel.app" },
  fieldshift: { url: "https://fieldshift-theta.vercel.app" },
  lureradar: { url: "https://lureradar.vercel.app", top: 34 },
}

const all = process.argv.includes("--all")
const { releases } = JSON.parse(await readFile(new URL("public/data/github.json", root), "utf8"))
const taken = JSON.parse(await readFile(record, "utf8").catch(() => "{}"))
const newest = (repo) => releases?.find((r) => r.repo === repo)?.tag
const due = Object.keys(sites).filter((name) => all || (newest(name) && newest(name) !== taken[name]))

if (process.argv.includes("--check") || !due.length) process.exit(due.length ? 1 : 0)

// Packages are looked up from the folder the script is started in.
const require = createRequire(`${process.cwd()}/`)
const { chromium } = require("playwright")
const sharp = require("sharp")
const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] })
await mkdir(folder, { recursive: true })

for (const name of due) {
  const { url, top = 0 } = sites[name]
  const tag = newest(name)
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 + top }, colorScheme: "dark" })
    await page.goto(url, { waitUntil: "load", timeout: 45_000 })
    await page.waitForTimeout(6_000)
    // The site can lag behind its release; the next run tries again.
    const text = await page.textContent("body")
    if (tag && !text.includes(tag.replace(/^v/, ""))) throw new Error(`the site does not show ${tag} yet`)
    const shot = await page.screenshot({ clip: { x: 0, y: top, width: 1440, height: 900 } })
    await sharp(shot)
      .resize(1280)
      .webp({ quality: 78 })
      .toFile(new URL(`${name}.webp`, folder).pathname)
    taken[name] = tag ?? null
    await page.close()
  } catch (error) {
    console.log(`::warning::${name}: ${error.message}`)
  }
}

await browser.close()
await writeFile(record, `${JSON.stringify(taken, null, 2)}\n`)
