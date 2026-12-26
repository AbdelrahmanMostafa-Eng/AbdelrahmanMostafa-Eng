// Makes the PDF of the résumé from the page /resume/, so both always say the same.
//   node .github/scripts/resume.mjs <address of the site>   needs the package "playwright"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"

const require = createRequire(`${process.cwd()}/`)
const { chromium } = require("playwright")
const target = fileURLToPath(new URL("../../public/abdelrahman-mostafa-resume.pdf", import.meta.url))

const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto(new URL("/resume/", process.argv[2]).href)
await page.evaluate(() => document.fonts.ready)
await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true, tagged: true })
await browser.close()
