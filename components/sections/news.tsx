"use client"

import { day, useLive, type Release } from "@/lib/live"
import { titleOf } from "@/lib/site"
import { Label, Pill } from "../ui"

/** Releases as rows that open: what each one brought, in the words of its own notes. */
export function Releases({ releases, name }: { releases: Release[]; name: string }) {
  return (
    <div className="acc-list table gap">
      <div className="g4 mono mut heads" aria-hidden="true">
        <span>[Date]</span>
        <span>[Release]</span>
        <span className="c2">[What it brought]</span>
      </div>
      {releases.map((release, i) => {
        const [first, ...others] = release.notes ?? []
        return (
          <details key={release.url} name={name} open={i === 0}>
            <summary>
              <span className="mono mut">{day(release.publishedAt)}</span>
              <h3 className="h3">
                {titleOf(release.repo)} <span className="ver">{release.tag}</span>
              </h3>
              <span className="c2 first">{first ?? (release.notes ? "See the full release notes" : "Just released")}</span>
              <span className="plus" aria-hidden="true" />
            </summary>
            <div className="inside g4 fold">
              <div className="from3 c2">
                {others.length > 0 && (
                  <ul className="points">
                    {others.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                )}
                <div className="actions para">
                  <Pill href={release.url}>Full release notes</Pill>
                </div>
              </div>
            </div>
          </details>
        )
      })}
    </div>
  )
}

/** The releases of one project. */
export function ReleasesOf({ repo }: { repo: string }) {
  const releases = useLive().releases.filter((release) => release.repo === repo)
  return <Releases releases={releases} name={`releases-${repo}`} />
}

export function News() {
  const { releases } = useLive()
  return (
    <section id="news" className="sec bone lines after" data-tone="bone" data-nav="#activity">
      <div className="g4 fold">
        <div className="pad">
          <Label n="06">What&apos;s new</Label>
        </div>
        <h2 className="h2 c3" data-r>
          <span className="lit">Latest</span> <span className="acc">releases</span>
        </h2>
      </div>
      <Releases releases={releases.slice(0, 5)} name="news" />
    </section>
  )
}
