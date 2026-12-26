"use client"

import { useMemo, useState, type PointerEvent } from "react"
import { day, useLive } from "@/lib/live"

const DAY = 86_400_000
const HEIGHT = 100

/** One upright line for each day of the last year. The more contributions, the taller. */
export function YearLine() {
  const { contributions } = useLive()
  const { counts, from } = contributions
  const [spot, setSpot] = useState<number | null>(null)

  const { none, some, heights } = useMemo(() => {
    // Square roots keep one very busy day from flattening all the others.
    const top = Math.sqrt(Math.max(1, ...counts))
    const heights = counts.map((count) => (count ? 12 + (Math.sqrt(count) / top) * (HEIGHT - 12) : 5))
    const lines = (wanted: boolean) =>
      heights
        .map((height, i) => (counts[i] > 0 === wanted ? `M${i + 0.5} ${HEIGHT}v${-height.toFixed(1)}` : ""))
        .join("")
    return { none: lines(false), some: lines(true), heights }
  }, [counts])

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(((event.clientX - box.left) / box.width) * counts.length)
    setSpot(index >= 0 && index < counts.length ? index : null)
  }

  return (
    <figure className="daily">
      <svg
        viewBox={`0 0 ${counts.length} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setSpot(null)}
      >
        {/* Catches the pointer between the lines. */}
        <rect width={counts.length} height={HEIGHT} fill="transparent" />
        <path className="none" d={none} />
        <path className="some" d={some} />
        {spot !== null && <path className="spot" d={`M${spot + 0.5} ${HEIGHT}v${-heights[spot]}`} />}
      </svg>
      <figcaption className="mono">
        <span className="mut">Every day of my last year on GitHub. The taller the line, the more I contributed.</span>
        <span className="acc">
          {spot === null
            ? `${contributions.total.toLocaleString("en-US")} contributions`
            : `${counts[spot]} on ${day(new Date(Date.parse(from) + spot * DAY).toISOString())}`}
        </span>
      </figcaption>
    </figure>
  )
}
