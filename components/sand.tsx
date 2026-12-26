"use client"

import { useEffect, useRef } from "react"
import { createSand, run } from "@/lib/sand"
import { logos, shapes } from "@/lib/shapes"

const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const small = () => matchMedia("(max-width: 64rem)").matches

/**
 * One swarm that travels down the projects. It starts as a pyramid in the first
 * [data-slot] of the section, and becomes the logo of each project on the way to
 * the place that is kept free for it there.
 */
export function Swarm({ repos }: { repos: string[] }) {
  const holder = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = holder.current
    const canvas = box?.querySelector("canvas")
    const section = box?.parentElement
    if (!box || !canvas || !section) return
    const slots = [...section.querySelectorAll<HTMLElement>("[data-slot]")]
    const forms = [shapes.pyramid, ...repos.map((repo) => logos[repo]())]
    const sand = createSand(canvas, forms, small() ? 2400 : 5200, small() ? 3000 : 6600)
    if (!sand) return
    const still = calm()

    let clock = 0
    const eased = { x: 0, y: 0 }
    // Where the swarm is on the screen, how large it is, and how fast it falls.
    const at = { x: 0, y: 0, size: 0, fall: 0, placed: false }

    const { stop } = run(
      box,
      sand,
      (passed, pointer) => {
        clock += passed
        const places = slots.map((slot) => slot.getBoundingClientRect())
        const middle = (i: number) => places[i].top + places[i].height / 2
        // A project is reached when its place has come up to two thirds of the screen.
        let from = 0
        let way = 0
        for (let i = 1; i < places.length; i++) {
          const near = clamp((innerHeight * 1.16 - middle(i)) / (innerHeight * 0.48))
          if (near > 0) {
            from = i - 1
            way = near
          }
        }
        const to = Math.min(from + 1, places.length - 1)
        const t = still ? Math.round(way) : smooth(way)
        const mix = (a: number, b: number) => a + (b - a) * t
        const x = mix(places[from].left + places[from].width / 2, places[to].left + places[to].width / 2)
        const y = mix(middle(from), middle(to))
        const size = mix(
          Math.min(places[from].height * 1.4, places[from].width),
          Math.min(places[to].height * 1.4, places[to].width),
        )

        // It is loose sand: it trails behind the page, and never jumps unless the page does.
        const jump = !at.placed || still || Math.abs(y - at.y) > innerHeight * 1.5
        const pull = jump ? 1 : 1 - Math.exp(-passed * 0.014)
        const before = at.y
        at.x += (x - at.x) * pull
        at.y += (y - at.y) * pull
        at.size += (size - at.size) * pull
        at.fall += ((jump || !passed ? 0 : Math.abs(at.y - before) / passed) - at.fall) * 0.12
        at.placed = true

        const scale = at.size / box.offsetWidth
        box.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%) scale(${scale})`
        // Where there is no room for it, it is not there.
        box.style.opacity = `${clamp((at.size - 150) / 50) * (1 - 0.3 * Math.sin(Math.PI * t))}`

        const follow = 1 - Math.exp(-passed * 0.0037)
        eased.x += (pointer.x - eased.x) * follow
        eased.y += (pointer.y - eased.y) * follow
        // The pyramid is seen from the side, a logo almost from the front.
        const facing = from === 0 ? 1 - t : 0
        const sway = Math.sin(clock * 0.0004)
        return {
          from,
          to,
          t,
          turn: [0.66 * facing + sway * 0.42 + eased.x * 0.6, 0.1 + 0.26 * facing + eased.y * 0.3],
          burst: still ? 0 : Math.sin(Math.PI * t) * 0.34 + Math.min(0.16, at.fall * 0.05),
          clock,
        }
      },
      { seen: section, still, grain: 1.25, sharp: 1.5 },
    )
    return stop
  }, [repos])

  return (
    <div ref={holder} className="swarm" aria-hidden="true">
      <canvas />
    </div>
  )
}

/** The logo of one project, large and made of sand. It gathers when the page opens and blows away as it leaves. */
export function Emblem({ repo }: { repo: string }) {
  const holder = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = holder.current
    const canvas = box?.querySelector("canvas")
    if (!box || !canvas) return
    const sand = createSand(canvas, [logos[repo]()], small() ? 3800 : 8200, small() ? 5000 : 11000)
    if (!sand) return
    const still = calm()
    let clock = 0
    let arrival = still ? 1 : 0
    const eased = { x: 0, y: 0 }

    const { stop } = run(
      box,
      sand,
      (passed, pointer) => {
        clock += passed
        arrival = Math.min(1, arrival + passed / 1700)
        const follow = 1 - Math.exp(-passed * 0.0037)
        eased.x += (pointer.x - eased.x) * follow
        eased.y += (pointer.y - eased.y) * follow
        const gone = still ? 0 : clamp((scrollY - innerHeight * 0.25) / (innerHeight * 0.75))
        return {
          from: 0,
          to: 0,
          t: 0,
          turn: [Math.sin(clock * 0.0004) * 0.4 + eased.x * 0.7, 0.1 + eased.y * 0.35],
          burst: (1 - arrival) ** 3 * 1.2 + gone * gone * 0.8,
          clock,
          calm: arrival < 1,
        }
      },
      { still, onReady: () => box.classList.add("ready") },
    )
    return stop
  }, [repo])

  return (
    <div ref={holder} className="emblem" aria-hidden="true">
      <canvas />
    </div>
  )
}
