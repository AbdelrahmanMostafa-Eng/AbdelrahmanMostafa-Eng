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
 * the place that is kept free for it there. While it rests it is fastened to a
 * [data-rail], so the browser itself scrolls it together with everything else.
 */
export function Swarm({ repos }: { repos: string[] }) {
  const first = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = first.current?.parentElement
    if (!section) return
    const slots = [...section.querySelectorAll<HTMLElement>("[data-slot]")]
    const rails = [...section.querySelectorAll<HTMLElement>("[data-rail]")]
    const box = document.createElement("div")
    const canvas = document.createElement("canvas")
    box.className = "swarm"
    box.append(canvas)
    rails[0].append(box)
    const forms = [shapes.pyramid, ...repos.map((repo) => logos[repo]())]
    const sand = createSand(canvas, forms, small() ? 2400 : 5200, small() ? 3000 : 6600)
    if (!sand) return () => box.remove()
    const still = calm()

    let clock = 0
    const eased = { x: 0, y: 0 }
    // How far it has come: 0 is the first place, 1 the second, and so on.
    let way = -1
    let rush = 0

    const { stop } = run(
      box,
      sand,
      (passed, pointer) => {
        clock += passed
        const places = slots.map((slot) => slot.getBoundingClientRect())
        const middle = (i: number) => places[i].top + places[i].height / 2
        // A project is reached when its place has come up to two thirds of the screen. Where the panels
        // slide over each other, the sand leaves before the next one would cover it.
        let goal = 0
        for (let i = 1; i < places.length; i++) {
          const covers = i > 1 && rails[i].offsetHeight > 0
          const leave = covers ? places[i - 1].bottom + middle(i) - rails[i].getBoundingClientRect().top : 0
          const start = Math.max(innerHeight * 1.16, leave)
          const near = clamp((start - middle(i)) / (start - innerHeight * 0.68))
          if (near > 0) goal = i - 1 + near
        }
        if (still) goal = Math.round(goal)
        // Only the change from one place to the next is softened, and a jump of the page is not.
        const before = way
        const jump = still || way < 0 || Math.abs(goal - way) > 1.2
        way = jump || Math.abs(goal - way) < 0.0005 ? goal : way + (goal - way) * (1 - Math.exp(-passed * 0.02))
        rush += ((jump || !passed ? 0 : Math.abs(way - before) / passed) - rush) * 0.12

        const from = Math.floor(way)
        const to = Math.min(from + 1, places.length - 1)
        const t = smooth(way - from)
        const mix = (a: number, b: number) => a + (b - a) * t
        const rail = rails[t > 0 ? to : from]
        if (box.parentElement !== rail) rail.append(box)
        const base = rail.getBoundingClientRect()
        const x = mix(places[from].left + places[from].width / 2, places[to].left + places[to].width / 2) - base.left
        const y = mix(middle(from), middle(to)) - base.top
        const size = mix(
          Math.min(places[from].height * 1.4, places[from].width),
          Math.min(places[to].height * 1.4, places[to].width),
        )
        box.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) translate(-50%, -50%) scale(${(size / box.offsetWidth).toFixed(4)})`
        // Where there is no room for it, it is not there, and on its way it is only dust, so the words stay readable.
        box.style.opacity = (clamp((size - 150) / 50) * (1 - 0.55 * Math.sin(Math.PI * t))).toFixed(3)

        const follow = 1 - Math.exp(-passed * 0.006)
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
          burst: still ? 0 : Math.sin(Math.PI * t) * 0.34 + Math.min(0.16, rush * 22),
          clock,
        }
      },
      { seen: section, still, grain: 1.25, sharp: 1.5 },
    )
    return () => {
      stop()
      box.remove()
    }
  }, [repos])

  return <div ref={first} className="rail" data-rail aria-hidden="true" />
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
