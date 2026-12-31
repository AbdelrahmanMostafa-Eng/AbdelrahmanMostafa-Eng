"use client"

import { useEffect, useState } from "react"
import { ago, day, FRESH, lastThing, latestRelease, refresh, repoOf, useLive } from "@/lib/live"
import { site, titleOf } from "@/lib/site"

/** Starts the live updates once the page has settled, and repeats them while somebody is looking. */
export function LiveSync() {
  useEffect(() => {
    const look = () => document.visibilityState === "visible" && void refresh()
    const again = setInterval(look, FRESH)
    document.addEventListener("visibilitychange", look)
    return () => {
      clearInterval(again)
      document.removeEventListener("visibilitychange", look)
    }
  }, [])

  useEffect(() => {
    const start = () => void refresh()
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(start, { timeout: 500 })
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(start, 1200)
    return () => clearTimeout(id)
  }, [])
  return null
}

/** The date in the page source, "3 days ago" once it runs in the browser. */
export function Ago({ iso }: { iso: string }) {
  const [text, setText] = useState("")
  // Counted again after every live update, so it stays true on a page that is left open.
  const live = useLive()
  useEffect(() => setText(ago(iso)), [iso, live])
  return (
    <time dateTime={iso} title={day(iso)}>
      {text || day(iso)}
    </time>
  )
}

export function Clock() {
  const [time, setTime] = useState("--:--:--")
  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", { timeStyle: "medium", timeZone: site.timezone })
    const tick = () => setTime(format.format(new Date()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="tabular">{time}</span>
}

export function Fact({
  of,
}: {
  of: "total" | "repos" | "followers" | "streak" | "longest" | "active" | "bio" | "since"
}) {
  const { contributions, profile } = useLive()
  switch (of) {
    case "total":
      return contributions.total.toLocaleString("en-US")
    case "repos":
      return profile.publicRepos
    case "followers":
      return profile.followers
    case "streak":
      return contributions.currentStreak
    case "longest":
      return contributions.longestStreak
    case "active":
      return contributions.activeDays
    case "bio":
      return profile.bio?.trim() || "Js don't be average."
    case "since":
      return new Date(profile.createdAt).getUTCFullYear()
  }
}

export function Version({ repo }: { repo: string }) {
  const release = latestRelease(useLive(), repo)
  if (!release) return "Not released yet"
  return (
    <a href={release.url} target="_blank" rel="noreferrer" className="link">
      {release.tag}
      <span className="mut"> · {day(release.publishedAt)}</span>
    </a>
  )
}

export function Pushed({ repo }: { repo: string }) {
  const found = repoOf(useLive(), repo)
  return found ? <Ago iso={found.pushedAt} /> : null
}

export function Stars({ repo }: { repo: string }) {
  const found = repoOf(useLive(), repo)
  return found
    ? `${found.stars} ${found.stars === 1 ? "star" : "stars"}, ${found.forks} ${found.forks === 1 ? "fork" : "forks"}`
    : null
}

export function NewestRelease() {
  const release = useLive().releases[0]
  if (!release) return null
  return (
    <a href={release.url} target="_blank" rel="noreferrer" className="link">
      {titleOf(release.repo)} {release.tag}
    </a>
  )
}

/** What happened last on my GitHub, and when. */
export function LastThing() {
  const thing = lastThing(useLive())
  if (!thing) return null
  return (
    <>
      <a href={thing.url} target="_blank" rel="noreferrer" className="link">
        {`${titleOf(thing.repo)} ${thing.what}`.trim()}
      </a>
      <span className="mut">
        <br />
        {thing.did} <Ago iso={thing.at} />
      </span>
    </>
  )
}

export function LastActive() {
  const thing = lastThing(useLive())
  return thing ? <Ago iso={thing.at} /> : null
}

/** From the data, so the page in the source and the page in the browser agree on New Year's Eve. */
export function Year() {
  return new Date(useLive().generatedAt).toLocaleDateString("en-GB", { year: "numeric", timeZone: site.timezone })
}

const known: Record<string, { id: string; name: string }> = {
  linkedin: { id: "linkedin", name: "LinkedIn" },
  instagram: { id: "instagram", name: "Instagram" },
}

/** GitHub, and the social accounts listed on my GitHub profile. */
export function useNetworks() {
  const { socials } = useLive()
  return [
    { id: "github", name: "GitHub", url: site.githubUrl },
    ...socials.flatMap(({ provider, url }) => (known[provider] ? [{ ...known[provider], url }] : [])),
  ]
}
