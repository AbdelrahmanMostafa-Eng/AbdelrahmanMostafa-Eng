"use client"

import { useEffect, useRef, useState } from "react"
import { createSand, run } from "@/lib/sand"
import { shapes as solid } from "@/lib/shapes"

// The object of the opening: sand that turns from one project into the next by itself.

const shapes = ["Pharaohs", "Diarist", "FieldShift", "Torqon"]
/** How far each shape is turned away from the reader. */
const TURN = [0.66, 0.28, 0.5, -0.62]
const HOLD = 6500
const MORPH = 1400
const ARRIVE = 1900

export function HeroObject() {
  const holder = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [shape, setShape] = useState(0)
  /** Turns the points into one shape. */
  const show = useRef<(index: number) => void>(() => {})

  useEffect(() => {
    const box = holder.current
    const canvas = box?.querySelector("canvas")
    if (!box || !canvas) return
    const small = matchMedia("(max-width: 64rem)").matches
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const forms = [solid.pyramid(), solid.book(), solid.globe(), solid.wheel()]
    const sand = createSand(canvas, forms, small ? 24000 : 60000, 0.05)
    if (!sand) return

    // The light on the name below moves with the sand, in steps too small to see.
    const name = sand.card ? box.closest(".hero")?.querySelector<HTMLElement>(".name .mega") : null
    let sway = 0

    const eased = { x: 0, y: 0 }
    let clock = 0
    // From one shape to the next: how long the first has been held, and how far the change is.
    let from = 0
    let to = 0
    let held = 0
    let change = 0
    let wanted: number | null = null
    // The points gather into the first shape when the page opens.
    let arrival = still ? 1 : 0

    const advance = (passed: number) => {
      clock += passed
      arrival = Math.min(1, arrival + passed / ARRIVE)
      if (from !== to) {
        change += passed / MORPH
        if (change < 1) return
        from = to
        change = 0
        held = Math.min(held, 0)
      }
      held += passed
      const next = wanted ?? (held > HOLD ? (from + 1) % shapes.length : from)
      wanted = null
      if (next !== from) setShape((to = next))
      else if (held > HOLD) held = 0
    }

    const { redraw, stop } = run(
      box,
      sand,
      (passed, pointer) => {
        if (!still) advance(passed)
        const follow = 1 - Math.exp(-passed * 0.0037)
        eased.x += (pointer.x - eased.x) * follow
        eased.y += (pointer.y - eased.y) * follow
        if (name && Math.abs(eased.x * 24 - sway) > 0.8) {
          sway = eased.x * 24
          name.style.setProperty("--sway", sway.toFixed(1))
        }
        const t = change * change * (3 - 2 * change)
        return {
          from,
          to,
          t,
          turn: [
            TURN[from] * (1 - t) + TURN[to] * t + Math.sin(clock * 0.00028) * 0.34 + eased.x * 0.5,
            0.36 + eased.y * 0.25,
          ],
          burst: Math.sin(Math.PI * t) * 0.3 + (1 - arrival) ** 3 * 1.1,
          clock,
          calm: arrival < 1,
        }
      },
      { still, grain: small ? 1.1 : 0.7, sharp: 2, onReady: () => setReady(true) },
    )

    show.current = (index) => {
      // A picked shape stays twice as long as the others.
      held = -HOLD
      wanted = index
      setShape(index)
      if (!still) return
      from = to = index
      redraw()
    }
    return stop
  }, [])

  return (
    <>
      <div ref={holder} className={ready ? "object ready" : "object"} aria-hidden="true">
        <canvas />
      </div>
      <div className="shapes front mono" role="group" aria-label="Shape of the points">
        {shapes.map((name, i) => (
          <button key={name} type="button" aria-pressed={i === shape} onClick={() => show.current(i)}>
            <i>[0{i + 1}]</i> {name}
          </button>
        ))}
      </div>
    </>
  )
}
