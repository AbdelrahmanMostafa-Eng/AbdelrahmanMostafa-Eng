import { createHash } from "node:crypto"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import type { NextConfig } from "next"

// Browsers keep pictures and icons for a day or longer. Each file therefore gets a stamp made from its content,
// which lib/asset.ts puts into its address: a file that changes has a new address and shows at once.
const stamps: Record<string, string> = {}
for (const folder of ["", "icons", "images", "logos", "shots"])
  for (const name of readdirSync(join("public", folder))) {
    const file = join("public", folder, name)
    if (/\.(svg|png|webp|ico)$/.test(name) && statSync(file).isFile())
      stamps[`/${folder && `${folder}/`}${name}`] = createHash("sha256")
        .update(readFileSync(file))
        .digest("hex")
        .slice(0, 8)
  }

// A fully static export. The live numbers are fetched in the browser, so the
// site stays current without a rebuild. GitHub Pages serves it from a folder,
// which is what NEXT_PUBLIC_BASE_PATH is for.
const nextConfig: NextConfig = {
  output: "export",
  env: { FILE_STAMPS: JSON.stringify(stamps) },
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  agentRules: false,
  devIndicators: false,
}

export default nextConfig
