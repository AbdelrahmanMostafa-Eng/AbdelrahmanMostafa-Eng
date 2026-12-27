"use client"

import { useSyncExternalStore } from "react"
import snapshot from "@/public/data/github.json"
import { GITHUB_USER, hidden, site } from "./site"

export type Repo = {
  name: string
  url: string
  description: string | null
  homepage: string | null
  language: string | null
  stars: number
  forks: number
  pushedAt: string
}
export type Release = { repo: string; tag: string; url: string; publishedAt: string; notes?: string[] }
/** A pull request or an issue. */
export type Thread = {
  kind: string
  repo: string
  number: number
  title: string
  url: string
  state: string
  at: string
}
export type Calendar = {
  from: string
  total: number
  counts: number[]
  levels: string
  currentStreak: number
  longestStreak: number
  activeDays: number
  kinds?: Record<"commits" | "pulls" | "issues" | "reviews" | "repositories" | "private", number>
}
export type Live = {
  generatedAt: string
  profile: {
    name: string | null
    bio: string | null
    location: string | null
    avatar: string
    followers: number
    publicRepos: number
    createdAt: string
  }
  socials: { provider: string; url: string }[]
  repos: Repo[]
  releases: Release[]
  languages: { name: string; share: number; colour: string }[]
  contributions: Calendar
  threads?: Thread[] | null
}

// Four layers, each fresher than the last:
//  1. the data file bundled at build time, so the page is complete at once;
//  2. the same file on the branch "live", which a workflow replaces every few minutes;
//  3. GitHub's API, for repositories, releases, pull requests and issues from the last minutes;
//  4. api/live.ts on Vercel, for contributions and new releases from the last half minute.
let state = snapshot as Live
const listeners = new Set<() => void>()
const MINUTE = 60_000

/** When each part was true. The layers answer in any order, and the newest answer stays. */
const since: Partial<Record<keyof Live, number>> = {}
const BUNDLED = Date.parse(snapshot.generatedAt)
/** How far the clock of this computer is behind, as far as the answers show it. */
let behind = Math.max(0, BUNDLED - Date.now())

function update(patch: Partial<Live>, at: number) {
  behind = Math.max(behind, at - Date.now())
  const next = { ...state }
  let changed = false
  for (const key of Object.keys(patch) as (keyof Live)[]) {
    if (patch[key] == null || at < (since[key] ?? BUNDLED)) continue
    since[key] = at
    // A part that is still the same keeps its identity, so nothing is drawn again for it.
    if (JSON.stringify(patch[key]) === JSON.stringify(state[key])) continue
    Object.assign(next, { [key]: patch[key] })
    changed = true
  }
  // The page says when it was last checked, in minutes. That alone is worth an update once a minute.
  const checked = Date.parse(state.generatedAt)
  if (at > checked) next.generatedAt = new Date(at).toISOString()
  if (!changed && at - checked < MINUTE) return
  state = next
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useLive() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => snapshot as Live,
  )
}

const RAW = `https://raw.githubusercontent.com/${GITHUB_USER}/${GITHUB_USER}/live/github.json`
const API = "https://api.github.com"
/** GitHub Pages, which serves the site from a folder, cannot run api/live.ts and asks Vercel for it. */
const NOW = `${process.env.NEXT_PUBLIC_BASE_PATH ? site.url : ""}/api/live/`

/** How often the page looks for news. */
export const FRESH = 30_000

const used = new Map<string, number>()
const tried = new Map<string, number>()

/**
 * Hands over the answer from an address when there is a new one, and asks again once the last answer is older than
 * `fresh`, also when it was refused. Answers are kept in the browser, so all pages and tabs share them.
 */
async function ask<T>(url: string, fresh: number, use: (data: T, at: number) => void) {
  const key = `live:${url}`
  let last = tried.get(url) ?? 0
  try {
    const kept: { at: number; data: T } | null = JSON.parse(localStorage.getItem(key) ?? "null")
    if (kept) {
      last = Math.max(last, kept.at)
      if (kept.at > (used.get(url) ?? BUNDLED - behind)) {
        used.set(url, kept.at)
        use(kept.data, kept.at + behind)
      }
    }
  } catch {
    // Storage is blocked or holds something else; fetch instead.
  }
  const now = Date.now()
  // Timers are never exact, so an answer may be asked for a moment early.
  if (now >= last && now - last < fresh - 2000) return
  tried.set(url, now)
  try {
    const response = await fetch(url, { cache: "no-cache" })
    if (!response.ok) return
    const data = (await response.json()) as T
    used.set(url, now)
    use(data, now + behind)
    localStorage.setItem(key, JSON.stringify({ at: now, data }))
  } catch {
    // Offline, or the answer cannot be kept. What is on the page stays.
  }
}

type ApiUser = {
  name: string | null
  bio: string | null
  location: string | null
  avatar_url: string
  followers: number
  public_repos: number
  created_at: string
}
type ApiRepo = {
  name: string
  html_url: string
  description: string | null
  homepage: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  pushed_at: string
  fork: boolean
  archived: boolean
}
type ApiRelease = { tag_name: string; html_url: string; published_at: string }
type ApiThreads = {
  items: {
    number: number
    title: string
    html_url: string
    repository_url: string
    state: string
    created_at: string
    pull_request?: { merged_at: string | null }
  }[]
}
type Newest = { at: string; calendar: Omit<Calendar, "kinds">; latest: Record<string, string> }

/** What the contributions were comes from the file alone, so it is kept apart from the calendar. */
let kinds = { at: BUNDLED, of: (snapshot as Live).contributions.kinds }

const newRelease = (repo: string, fresh: number) =>
  ask<ApiRelease>(`${API}/repos/${GITHUB_USER}/${repo}/releases/latest`, fresh, (latest, at) => {
    if (state.releases.some((old) => old.repo === repo && old.tag === latest.tag_name)) return
    const release = { repo, tag: latest.tag_name, url: latest.html_url, publishedAt: latest.published_at }
    update({ releases: [release, ...state.releases].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)) }, at)
  })

const found: Record<"pr" | "issue", Thread[] | null> = { pr: null, issue: null }

/** The newest ones that I opened. GitHub counts searches apart from the 60 requests below. */
const newThreads = (kind: "pr" | "issue", most: number) =>
  ask<ApiThreads>(
    `${API}/search/issues?q=author:${GITHUB_USER}+is:public+is:${kind}+-repo:${GITHUB_USER}/${GITHUB_USER}&sort=created&order=desc&per_page=10`,
    2 * MINUTE,
    ({ items }, at) => {
      found[kind] = items
        .map((item) => ({
          kind,
          repo: item.repository_url.split("/").at(-1)!,
          number: item.number,
          title: item.title,
          url: item.html_url,
          state: item.pull_request?.merged_at ? "merged" : item.state,
          at: item.created_at,
        }))
        .filter((thread) => !hidden.includes(thread.repo))
        .slice(0, most)
      const { pr, issue } = found
      if (pr && issue) update({ threads: [...pr, ...issue] }, at)
    },
  )

let asked = 0

/**
 * Safe to call at any time. GitHub allows 60 anonymous requests an hour from one address: the repositories every two
 * minutes, and the profile and two releases every ten, are 48.
 */
export async function refresh() {
  if (Date.now() - asked < FRESH / 2) return
  asked = Date.now()

  await Promise.all([
    ask<Newest>(NOW, FRESH / 2, ({ at, calendar, latest }) => {
      update({ contributions: { ...calendar, kinds: kinds.of } }, Date.parse(at))
      for (const [repo, tag] of Object.entries(latest))
        if (!state.releases.some((old) => old.repo === repo && old.tag === tag)) void newRelease(repo, MINUTE)
    }),
    ask<Live>(RAW, 2 * MINUTE, (file) => {
      const at = Date.parse(file.generatedAt)
      if (!file.contributions || !(at > BUNDLED)) return
      if (at > kinds.at) kinds = { at, of: file.contributions.kinds }
      const { generatedAt: _, ...parts } = file
      update(parts, at)
      // The calendar may be newer than the file. It then only gets the kinds.
      update({ contributions: { ...state.contributions, kinds: kinds.of } }, since.contributions ?? at)
    }),
    ask<ApiRepo[]>(`${API}/users/${GITHUB_USER}/repos?sort=pushed&per_page=100`, 2 * MINUTE, (repos, at) =>
      update(
        {
          repos: repos
            // The site's own repository is left out: its automatic updates are not news.
            .filter((r) => !r.fork && !r.archived && r.name !== GITHUB_USER && !hidden.includes(r.name))
            .map((r) => ({
              name: r.name,
              url: r.html_url,
              description: r.description,
              homepage: r.homepage || null,
              language: r.language,
              stars: r.stargazers_count,
              forks: r.forks_count,
              pushedAt: r.pushed_at,
            })),
        },
        at,
      ),
    ),
    ask<ApiUser>(`${API}/users/${GITHUB_USER}`, 10 * MINUTE, (user, at) =>
      update(
        {
          profile: {
            name: user.name,
            bio: user.bio,
            location: user.location,
            avatar: user.avatar_url,
            followers: user.followers,
            publicRepos: user.public_repos,
            createdAt: user.created_at,
          },
        },
        at,
      ),
    ),
    newRelease("pharaohs", 10 * MINUTE),
    newRelease("diarist", 10 * MINUTE),
    newThreads("pr", 3),
    newThreads("issue", 2),
  ])
}

export const latestRelease = (live: Live, repo: string) => live.releases.find((r) => r.repo === repo)
export const repoOf = (live: Live, name: string) => live.repos.find((r) => r.name === name)
export const lastPush = (live: Live) =>
  live.repos.reduce<Repo | undefined>((a, b) => (!a || b.pushedAt > a.pushedAt ? b : a), undefined)

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** Always in UTC, so the server and every visitor print the same day. */
export function day(iso: string) {
  const d = new Date(iso)
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`
}

export function ago(iso: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60_000))
  if (minutes < 60) return minutes < 2 ? "just now" : `${minutes} minutes ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return days === 1 ? "yesterday" : `${days} days ago`
  const months = Math.floor(days / 30)
  if (months < 12) return months === 1 ? "1 month ago" : `${months} months ago`
  return months < 24 ? "1 year ago" : `${Math.floor(months / 12)} years ago`
}
