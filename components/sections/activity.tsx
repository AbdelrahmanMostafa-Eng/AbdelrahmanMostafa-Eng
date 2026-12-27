"use client"

import { useMemo, useState, type PointerEvent } from "react"
import { day, useLive, type Calendar } from "@/lib/live"
import { site, titleOf } from "@/lib/site"
import { Ago, Fact } from "../live"
import { Label, vars } from "../ui"

const STEP = 15
const SIZE = 12
const TOP = 22
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const DAY = 86_400_000

/** One square a day and one column a week. Five paths in total, however long the year. */
function Heatmap({ calendar, weeks }: { calendar: Calendar; weeks?: number }) {
  const [spot, setSpot] = useState<number | null>(null)
  const start = Date.parse(calendar.from)

  const { paths, months, columns, skip, offset } = useMemo(() => {
    const offset = new Date(start).getUTCDay()
    const all = Math.ceil((offset + calendar.levels.length) / 7)
    const columns = Math.min(weeks ?? all, all)
    const skip = all - columns
    const paths = ["", "", "", "", ""]
    const months: { x: number; name: string }[] = []
    for (let i = 0; i < calendar.levels.length; i++) {
      const column = Math.floor((offset + i) / 7) - skip
      if (column < 0) continue
      const x = column * STEP
      const y = TOP + ((offset + i) % 7) * STEP
      paths[Number(calendar.levels[i])] += `M${x} ${y}h${SIZE}v${SIZE}h-${SIZE}z`
      const date = new Date(start + i * DAY)
      if (date.getUTCDate() === 1 && column < columns - 1) months.push({ x, name: MONTHS[date.getUTCMonth()] })
    }
    return { paths, months, columns, skip, offset }
  }, [calendar, weeks, start])

  const width = columns * STEP - (STEP - SIZE)
  const height = TOP + 7 * STEP - (STEP - SIZE)

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const scale = width / box.width
    const column = Math.floor(((event.clientX - box.left) * scale) / STEP)
    const row = Math.floor(((event.clientY - box.top) * scale - TOP) / STEP)
    const index = (column + skip) * 7 + row - offset
    setSpot(row >= 0 && row < 7 && index >= 0 && index < calendar.counts.length ? index : null)
  }

  const x = spot === null ? 0 : (Math.floor((offset + spot) / 7) - skip) * STEP
  const y = spot === null ? 0 : TOP + ((offset + spot) % 7) * STEP

  return (
    <div className="plot">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${calendar.total} contributions in the last year, on ${calendar.activeDays} days`}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setSpot(null)}
      >
        {months.map((month) => (
          <text key={month.x} x={month.x} y="11">
            {month.name}
          </text>
        ))}
        <g className="days">
          {paths.map((path, level) => (
            <path key={level} data-l={level} d={path} />
          ))}
        </g>
        {spot !== null && <rect x={x - 0.75} y={y - 0.75} width={SIZE + 1.5} height={SIZE + 1.5} />}
      </svg>
      {spot !== null && (
        <div
          className="tip mono"
          style={{
            left: `${((x + SIZE / 2) / width) * 100}%`,
            top: `${(y / height) * 100}%`,
            translate: `${x / width < 0.15 ? "-12%" : x / width > 0.85 ? "-88%" : "-50%"} calc(-100% - 8px)`,
          }}
        >
          <strong>{calendar.counts[spot]}</strong> on {day(new Date(start + spot * DAY).toISOString())}
        </div>
      )}
    </div>
  )
}

/** The busiest day and month, worked out from the same numbers as the squares. */
function records({ from, counts }: Calendar) {
  const start = Date.parse(from)
  const best = counts.indexOf(Math.max(...counts))
  const months = new Map<string, number>()
  counts.forEach((count, i) => {
    const date = new Date(start + i * DAY)
    const name = `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
    months.set(name, (months.get(name) ?? 0) + count)
  })
  const [month, inMonth] = [...months].reduce((a, b) => (b[1] > a[1] ? b : a))
  return [
    { name: "Busiest day", when: day(new Date(start + best * DAY).toISOString()), count: counts[best] },
    { name: "Busiest month", when: month, count: inMonth },
  ]
}

/** What the contributions were, in the order from most to least. */
function Kinds({ kinds, total }: { kinds: NonNullable<Calendar["kinds"]>; total: number }) {
  const named = Object.values(kinds).reduce((sum, count) => sum + count, 0)
  const parts: [string, number][] = (
    [
      ["Commits", kinds.commits],
      ["Pull requests", kinds.pulls],
      ["Issues", kinds.issues],
      ["Reviews", kinds.reviews],
      ["Repositories", kinds.repositories],
      ["Private", kinds.private],
    ] as [string, number][]
  )
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
    // GitHub does not say what every contribution was. With these the parts add up to the total.
    .concat(total > named ? [["Other", total - named]] : [])
  return (
    <div className="kinds">
      <div className="langs" aria-hidden="true">
        {parts.map(([name, count], i) => (
          <span key={name} className="shade" style={{ flexGrow: count, ...vars({ "--i": i }) }} />
        ))}
      </div>
      <dl className="mono">
        {parts.map(([name, count], i) => (
          <div key={name}>
            <dt className="key mut">
              <i className="shade" style={vars({ "--i": i })} />
              {name}
            </dt>
            <dd>{count.toLocaleString("en-US")}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function Activity() {
  const live = useLive()
  const calendar = live.contributions
  const pushes = live.repos.slice(0, 5)

  return (
    <section id="activity" className="sec bone lines" data-tone="bone" data-nav="#activity">
      <div className="g4 fold">
        <div className="pad">
          <Label n="05">Activity</Label>
          <p className="mono mut">
            <span className="status">
              <span className="dot" aria-hidden="true" />
              Checked <Ago iso={live.generatedAt} />
            </span>
          </p>
        </div>
        <h2 className="h2 c3" data-r>
          <span className="lit">Straight</span> <span className="acc">from GitHub</span>
        </h2>
      </div>

      <div className="heat card gap" data-r>
        <header className="mono">
          <span>Contributions, last 12 months</span>
          <span className="legend mut" aria-hidden="true">
            Less
            {[0, 1, 2, 3, 4].map((level) => (
              <svg key={level} viewBox="0 0 12 12">
                <path data-l={level} d="M0 0h12v12H0z" />
              </svg>
            ))}
            More
          </span>
        </header>
        <div className="body">
          <div className="hide-s">
            <Heatmap calendar={calendar} />
          </div>
          <div className="only-s">
            <Heatmap calendar={calendar} weeks={26} />
            <p className="mono mut para">The last six months</p>
          </div>
        </div>
        <dl className="g4 half figures">
          {(
            [
              ["total", "Contributions"],
              ["active", "Active days"],
              ["streak", "Current streak, days"],
              ["longest", "Longest streak, days"],
            ] as const
          ).map(([of, name]) => (
            <div key={of}>
              <dt className="mono mut">{name}</dt>
              <dd className="big">
                <span className="lit">
                  <Fact of={of} />
                </span>
              </dd>
            </div>
          ))}
        </dl>
        {calendar.kinds && <Kinds kinds={calendar.kinds} total={calendar.total} />}
        <dl className="records mono">
          {records(calendar).map((record) => (
            <div key={record.name}>
              <dt className="mut">{record.name}</dt>
              <dd>
                {record.when}, <span className="acc-t">{record.count}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="g4 fold trio gap">
        <div className="pad" data-r>
          <h3 className="h3">Latest pushes</h3>
          <ul className="rows mono para">
            {pushes.map((repo) => (
              <li key={repo.name}>
                <a className="link" href={repo.url} target="_blank" rel="noreferrer">
                  {titleOf(repo.name)}
                </a>
                <span className="mut">
                  <Ago iso={repo.pushedAt} />
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="c2 pad" data-r>
          <h3 className="h3">Pull requests and issues</h3>
          <ul className="rows threads para">
            {live.threads?.map((thread) => (
              <li key={thread.url}>
                <a href={thread.url} target="_blank" rel="noreferrer">
                  <span className="mono mut">
                    <span>
                      {titleOf(thread.repo)} #{thread.number}
                    </span>{" "}
                    <span className={thread.state === "merged" ? "acc-t" : undefined}>
                      {thread.kind === "pr" ? "PR" : "Issue"} {thread.state === "open" ? "opened" : thread.state}{" "}
                      <Ago iso={thread.at} />
                    </span>
                  </span>
                  <span className="what">{thread.title}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div data-r>
          <h3 className="h3">Languages</h3>
          <div className="langs para" aria-hidden="true">
            {live.languages.map((language, i) => (
              <span key={language.name} className="shade" style={{ flexGrow: language.share, ...vars({ "--i": i }) }} />
            ))}
          </div>
          <ul className="rows mono para">
            {live.languages.map((language, i) => (
              <li key={language.name}>
                <span className="key">
                  <i className="shade" style={vars({ "--i": i })} />
                  {language.name}
                </span>
                <span className="mut">{language.share}%</span>
              </li>
            ))}
          </ul>
          <p className="mono mut para">Share of code in Pharaohs, Diarist and FieldShift</p>
        </div>
      </div>
      <p className="mono mut para">
        This page updates itself. Nothing here is typed in by hand.{" "}
        <a className="link" href={site.sourceUrl} target="_blank" rel="noreferrer">
          See how it works
        </a>
      </p>
    </section>
  )
}
