"use client"

import { useSyncExternalStore } from "react"
import snapshot from "@/public/data/github.json"
import { GITHUB_USER, hidden } from "./site"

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

// Three layers, each fresher than the last:
//  1. the data file bundled at build time, so the page is complete at once;
//  2. the same file on the branch "live", which a workflow replaces every few minutes;
//  3. GitHub's API, for repositories and releases from the last few minutes.
let state = snapshot as Live
const listeners = new Set<() => void>()

function update(patch: Partial<Live>) {
  state = { ...state, ...patch }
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

/** GitHub allows 60 anonymous requests an hour. Four every five minutes stay below that. */
export const FRESH = 300_000

async function get<T>(url: string): Promise<T | null> {
  const key = `live:${url}`
  let kept: { at: number; data: T } | null = null
  try {
    kept = JSON.parse(localStorage.getItem(key) ?? "null")
    if (kept && Date.now() - kept.at < FRESH) return kept.data
  } catch {
    // Storage is blocked or holds something else; fetch instead.
  }
  try {
    const response = await fetch(url, { cache: "no-cache" })
    if (!response.ok) return kept?.data ?? null
    const data = (await response.json()) as T
    try {
      localStorage.setItem(key, JSON.stringify({ at: Date.now(), data }))
    } catch {
      // Not being able to keep the answer is fine.
    }
    return data
  } catch {
    return kept?.data ?? null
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

let asked = 0

/** Safe to call at any time: it asks GitHub at most once every five minutes, also when GitHub refuses. */
export async function refresh() {
  if (Date.now() - asked < FRESH) return
  asked = Date.now()

  const file = await get<Live>(RAW)
  if (file?.contributions && file.generatedAt > state.generatedAt) update(file)

  const [user, repos, ...releases] = await Promise.all([
    get<ApiUser>(`${API}/users/${GITHUB_USER}`),
    get<ApiRepo[]>(`${API}/users/${GITHUB_USER}/repos?sort=pushed&per_page=100`),
    ...["pharaohs", "diarist"].map(async (repo) => {
      const latest = await get<ApiRelease>(`${API}/repos/${GITHUB_USER}/${repo}/releases/latest`)
      return latest && { repo, tag: latest.tag_name, url: latest.html_url, publishedAt: latest.published_at }
    }),
  ])

  const patch: Partial<Live> = {}
  if (user)
    patch.profile = {
      name: user.name,
      bio: user.bio,
      location: user.location,
      avatar: user.avatar_url,
      followers: user.followers,
      publicRepos: user.public_repos,
      createdAt: user.created_at,
    }
  if (Array.isArray(repos))
    patch.repos = repos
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
      }))
  const fresh = releases.filter(
    (r): r is Release => !!r && !state.releases.some((old) => old.repo === r.repo && old.tag === r.tag),
  )
  if (fresh.length)
    patch.releases = [...fresh, ...state.releases].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  update(patch)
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
