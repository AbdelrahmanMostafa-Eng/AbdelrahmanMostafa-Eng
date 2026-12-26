import { useId, type CSSProperties, type ReactNode } from "react"
import { asset } from "@/lib/asset"

/** Sets CSS custom properties, such as the order of a staggered item. */
export const vars = (values: Record<string, string | number>) => values as CSSProperties

// The logo of this site: an A and an M, woven into each other. The A lies in front and in the light, and the
// first stroke of the M runs below it. Every stroke goes from one ink to another; see .mark in globals.css.
// The same drawing is in public/mark.svg and the icons beside it, there on a square.
const strokes = [
  { d: "M16 0L26 0L10 42L0 42Z", from: "lit", to: "front", x1: 16, y1: 0, x2: 0, y2: 42 },
  { d: "M16 0L26 0L42 42L32 42Z", from: "front", to: "front-low", x1: 16, y1: 0, x2: 32, y2: 42 },
  { d: "M32 0L42 0L35.28 17.63L30.28 4.5Z", from: "back", to: "under", x1: 42, y1: 0, x2: 32.28, y2: 20.63 },
  { d: "M27.72 37.5L26 42L16 42L22.72 24.37Z", from: "under", to: "front-low", x1: 27.72, y1: 31.5, x2: 18, y2: 42 },
  { d: "M32 0L42 0L58 42L48 42Z", from: "back", to: "back-low", x1: 32, y1: 0, x2: 48, y2: 42 },
]

export function Mark() {
  const id = useId()
  const ink = (name: string) => ({ stopColor: `var(--${name})` })
  return (
    <svg className="mark" viewBox="0 0 58 42" aria-hidden="true">
      {strokes.map(({ d, from, to, ...way }, i) => (
        <g key={d}>
          <linearGradient id={id + i} gradientUnits="userSpaceOnUse" {...way}>
            <stop style={ink(from)} />
            <stop offset="1" style={ink(to)} />
          </linearGradient>
          <path d={d} fill={`url(#${id + i})`} />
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
      <span className={fade ? "mega fade" : "mega"} style={vars({ "--w": w, "--lead": lead })}>
        {children}
      </span>
    </div>
  )
}
