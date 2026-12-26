import type { CSSProperties, ReactNode } from "react"
import { asset } from "@/lib/asset"

/** Sets CSS custom properties, such as the order of a staggered item. */
export const vars = (values: Record<string, string | number>) => values as CSSProperties

/**
 * The logo of this site: a pyramid that is an A, with a doorway that makes an M of its foot.
 * The same drawing is in public/mark.svg and the icons beside it, there on a square.
 */
export function Mark() {
  return (
    <svg className="mark" viewBox="4 5 24 21" aria-hidden="true">
      <path d="M16 5 28 26H22V18L16 24 10 18V26H4Z" />
      <path className="shade" d="M16 5 28 26H22V18L16 24Z" />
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
