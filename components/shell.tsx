import type { ComponentProps } from "react"
import { Assistant } from "./assistant"
import { Finder } from "./finder"
import { Footer } from "./footer"
import { Header } from "./header"
import { LiveSync } from "./live"
import { Reveals } from "./motion"

/** What every page has around its content. */
export function Shell({ home = false, ...main }: { home?: boolean } & ComponentProps<"main">) {
  return (
    <>
      <Header home={home} />
      <main id="main" {...main} />
      <Footer home={home} />
      <Assistant />
      <Finder />
      <LiveSync />
      <Reveals />
    </>
  )
}
