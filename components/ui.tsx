import { useId, type CSSProperties, type ReactNode } from "react"
import { asset } from "@/lib/asset"

/** Sets CSS custom properties, such as the order of a staggered item. */
export const vars = (values: Record<string, string | number>) => values as CSSProperties

// The logo of this site: a cut stone with six sides, in which the facets in the light are an A. Every facet goes
// from one ink to another, from its first corner to its third; the inks are in globals.css. The same drawing is in
// public/mark.svg and the icons beside it.
const facets = [
  // The stone around the letter
  { d: "M25.5 0L0 14.7L11.47 24.37Z", from: "g-dim", to: "g-deep", x1: 25.5, y1: 0, x2: 11.47, y2: 24.37 },
  { d: "M0 14.7L0 44.3L11.47 24.37Z", from: "g-deep", to: "g-night", x1: 0, y1: 14.7, x2: 11.47, y2: 24.37 },
  { d: "M25.5 0L51 14.7L39.52 24.37Z", from: "g-deep", to: "g-night", x1: 25.5, y1: 0, x2: 39.52, y2: 24.37 },
  { d: "M51 14.7L51 44.3L39.52 24.37Z", from: "g-dim", to: "g-deep", x1: 51, y1: 14.7, x2: 39.52, y2: 24.37 },
  { d: "M11.73 51.06L25.5 34.5L25.5 59Z", from: "g-night", to: "g-deep", x1: 11.73, y1: 51.06, x2: 25.5, y2: 59 },
  { d: "M25.5 34.5L39.27 51.06L25.5 59Z", from: "g-deep", to: "g-dim", x1: 25.5, y1: 34.5, x2: 25.5, y2: 59 },
  // The letter
  { d: "M25.5 0L11.47 24.37L25.5 19.5Z", from: "g-pale", to: "g-soft", x1: 25.5, y1: 0, x2: 25.5, y2: 19.5 },
  { d: "M11.47 24.37L25.5 34.5L25.5 19.5Z", from: "g-lit", to: "g-leaf", x1: 11.47, y1: 24.37, x2: 25.5, y2: 19.5 },
  { d: "M11.47 24.37L0 44.3L11.73 51.06Z", from: "g-soft", to: "g-lit", x1: 11.47, y1: 24.37, x2: 11.73, y2: 51.06 },
  { d: "M11.47 24.37L11.73 51.06L25.5 34.5Z", from: "g-lit", to: "g-leaf", x1: 11.47, y1: 24.37, x2: 25.5, y2: 34.5 },
  { d: "M25.5 0L25.5 19.5L39.52 24.37Z", from: "g-soft", to: "g-lit", x1: 25.5, y1: 0, x2: 39.52, y2: 24.37 },
  { d: "M25.5 19.5L25.5 34.5L39.52 24.37Z", from: "g-leaf", to: "g-moss", x1: 25.5, y1: 19.5, x2: 39.52, y2: 24.37 },
  { d: "M39.52 24.37L39.27 51.06L51 44.3Z", from: "g-lit", to: "g-leaf", x1: 39.52, y1: 24.37, x2: 51, y2: 44.3 },
  {
    d: "M39.52 24.37L25.5 34.5L39.27 51.06Z",
    from: "g-moss",
    to: "g-fern",
    x1: 39.52,
    y1: 24.37,
    x2: 39.27,
    y2: 51.06,
  },
]

export function Mark() {
  const id = useId()
  const ink = (name: string) => ({ stopColor: `var(--${name})` })
  return (
    <svg className="mark" viewBox="0 0 51 59" aria-hidden="true">
      {facets.map(({ d, from, to, ...way }, i) => (
        <g key={d}>
          <linearGradient id={id + i} gradientUnits="userSpaceOnUse" {...way}>
            <stop style={ink(from)} />
            <stop offset="1" style={ink(to)} />
          </linearGradient>
          <path d={d} fill={`url(#${id + i})`} stroke={`url(#${id + i})`} />
        </g>
      ))}
    </svg>
  )
}

/** A logo or symbol from the one shared sprite, in the current text colour. */
export function Icon({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" focusable="false">
      <use href={asset(`/icons/tech.svg#${id}`)} />
    </svg>
  )
}

/** A small arrow made of squares. */
export function Pixels() {
  return (
    <svg className="px" viewBox="0 0 5 7" aria-hidden="true" shapeRendering="crispEdges">
      <path d="M0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM3 3h1v1H3zM2 4h1v1H2zM1 5h1v1H1zM0 6h1v1H0z" />
    </svg>
  )
}

/** [01]ABOUT_ */
export function Label({ n, children }: { n: string; children: ReactNode }) {
  return (
    <p className="mono label" data-r>
      <i>[{n}]</i>
      {children}
    </p>
  )
}

const external = (href: string) => (/^https?:/.test(href) ? { target: "_blank", rel: "noreferrer" } : {})

/** Hatched button; the accent colour wipes across it. */
export function Button({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} className="btn" {...external(href)}>
      <span>{children}</span>
      <Pixels />
    </a>
  )
}

/** Rounded button; its words roll over. */
export function Pill({ href, full, children }: { href: string; full?: boolean; children: string }) {
  return (
    <a href={href} className={full ? "pill full" : "pill"} {...external(href)}>
      <span className="roll" data-t={children}>
        <span>{children}</span>
      </span>
    </a>
  )
}

/** A word that fills the page from edge to edge. `w` is its width in ems, `lead` the space before its first letter. */
export function Mega({ children, w, lead = 0, fade }: { children: string; w: number; lead?: number; fade?: boolean }) {
  return (
    <div className="fit" aria-hidden="true">
      <span className={fade ? "mega fade" : "mega"} data-word={children} style={vars({ "--w": w, "--lead": lead })}>
        {children}
      </span>
    </div>
  )
}
