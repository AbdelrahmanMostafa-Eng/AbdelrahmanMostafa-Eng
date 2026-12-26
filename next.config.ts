import type { NextConfig } from "next"

// A fully static export. The live numbers are fetched in the browser, so the
// site stays current without a rebuild. GitHub Pages serves it from a folder,
// which is what NEXT_PUBLIC_BASE_PATH is for.
const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  agentRules: false,
  devIndicators: false,
}

export default nextConfig
