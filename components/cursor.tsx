"use client"

import { useEffect, useRef } from "react"
import { grainPaths, knot } from "@/lib/knot"

// A small creature made of sand lives around the pointer. The bright core is the
// browser's own cursor (see globals.css), so aiming never lags; the grains are
// drawn here and only follow. They are a knot that keeps untying itself, run as
// two opposite currents around whatever can be clicked, line up under a field,
// become a gyroscope over the sand and burst on a click. Only for a mouse, and
// it falls asleep, together with this code, when the mouse rests. Whoever asked
// their computer for less motion gets the same sand, but it never moves by itself:
// it stays fastened to the pointer.
//
// The grains are the opposite of whatever is below them, to the pixel: lime on
// black, black on lime, also halfway over an edge or a letter. For that they are
// printed three times, each time blended with the page in another way (see
// .cursor in globals.css): what is not quite light gets darker, then lime and
// black change places, and what is left of blue goes.
//
// Around a box the grains belong to the box. When it moves they move with it, all
// at once, and as long as it scrolls with the page so do the drawings, which the
// browser does by itself. Only their way to another box takes time. They also end
// where the box ends: whatever covers it covers them too.
const INKS = ["#404040", "#c9ff1f", "#ffff28"]

const GRAINS = 150
const KNOT = 23
const SLEEPY = 5000
const TAU = Math.PI * 2

const clickable = "a, button, summary, label"
const typing = "input, textarea"

type Form =
  | { kind: "knot" }
  | { kind: "gyro"; radius: number }
  | { kind: "field"; box: DOMRect; of: Element }
  | { kind: "current"; box: DOMRect; of: Element; round: number }

/** Whether an element scrolls with the page, or stays where it is on the screen. */
function scrolls(element: Element | null) {
  for (let e = element; e; e = e.parentElement) {
    const { position, top } = getComputedStyle(e)
    if (position === "fixed") return false
    if (position === "sticky" && Math.abs(e.getBoundingClientRect().top - parseFloat(top)) < 1) return false
  }
  return true
}

/** What can hide a part of an element: the lists that it scrolls in, and the panel that slides over its own. */
function covers(element: Element) {
  const lists: Element[] = []
  for (let e = element.parentElement; e && e !== document.body; e = e.parentElement) {
    if (getComputedStyle(e).overflowY !== "visible") lists.push(e)
  }
  let next = element.closest(".panel")?.nextElementSibling
  while (next && !next.matches(".panel")) next = next.nextElementSibling
  return { lists, next }
}

/** The place `s` pixels along the edge of a rounded box, starting at the top left. */
function edge(s: number, left: number, top: number, w: number, h: number, r: number): [number, number] {
  const arc = (r * Math.PI) / 2
  const sides = [w - 2 * r, h - 2 * r, w - 2 * r, h - 2 * r]
  // For each side: where it starts, which way it runs, and the middle of the corner after it.
  const from = [
    [left + r, top, 1, 0, left + w - r, top + r],
    [left + w, top + r, 0, 1, left + w - r, top + h - r],
    [left + w - r, top + h, -1, 0, left + r, top + h - r],
    [left, top + h - r, 0, -1, left + r, top + r],
  ]
  for (let i = 0; i < 4; i++) {
    const [x, y, dx, dy, cx, cy] = from[i]
    if (s < sides[i]) return [x + dx * s, y + dy * s]
    s -= sides[i]
    if (s < arc) {
      const a = (i - 1) * (Math.PI / 2) + s / r
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
    }
    s -= arc
  }
  return [left + r, top]
}

export function Cursor() {
  const holder = useRef<(HTMLCanvasElement | null)[]>([])

  useEffect(() => {
    const layers = holder.current.flatMap((canvas) => {
      const pen = canvas?.getContext("2d")
      return canvas && pen ? { canvas, pen } : []
    })
    if (layers.length < INKS.length) return

    // Five numbers for every grain: place, speed, and how near it is to the reader.
    const grains = new Float32Array(GRAINS * 5)
    const own = Array.from({ length: GRAINS }, (_, i) => (i * 0.618034) % 1)
    const mouse = { x: 0, y: 0, down: false, here: false }
    const less = matchMedia("(prefers-reduced-motion: reduce)")
    let over: Element | null = null
    let round = 0
    // Starts where the knot is seen from its best side.
    let clock = 1800
    let pace = 1
    let strength = 0
    let moved = 0
    let last = 0
    let frame = 0
    // The drawings are only as large as the sand, and move along with it.
    let ratio = 1
    let wide = 0
    let high = 0
    let roomy = 0
    // What the grains surround, where it was in the picture before, and whether it scrolls with the page.
    let held: Element | null = null
    let was = { left: 0, top: 0, scroll: 0 }
    let along = false
    let hidden: ReturnType<typeof covers> | null = null
    // Whether the sand lies below the header and the chat, and since when it should not.
    let below = false
    let since = 0
    // The dialog they are in.
    let host: Element | null = null

    const resize = () => {
      ratio = Math.min(devicePixelRatio, 2)
      wide = high = 0
      wake()
    }

    /** Prints the grains, which lie between these edges. */
    const print = (paths: ReturnType<typeof grainPaths>, edges: number[], time: number) => {
      // Fastened to the page, the drawing can be scrolled before the next one is made, so it goes on a little
      // outside the screen.
      const spare = along ? 128 : 0
      const down = along ? scrollY : 0
      let left = Math.max(edges[0] - 3, 0)
      let top = Math.max(edges[1] - 3, -spare) + down
      const w = Math.ceil(Math.max(Math.min(edges[2] + 4, innerWidth) - left, 1) / 64) * 64
      const h = Math.ceil(Math.max(Math.min(edges[3] + 4, innerHeight + spare) + down - top, 1) / 64) * 64
      if (w > wide - 192 && h > high - 192) roomy = time
      const fits = w <= wide && h <= high && time - roomy < 600
      if (!fits) {
        const grow = w > wide || h > high
        wide = grow ? Math.max(w, wide) : w
        high = grow ? Math.max(h, high) : h
        roomy = time
      }
      // Not over the end of the page, which would make it longer, and to whole pixels of the screen, or everything
      // would be blurred.
      left = Math.floor(Math.min(left, innerWidth - wide) * ratio) / ratio
      top = Math.floor((along ? Math.min(top, document.body.offsetHeight - 1 - high) : top) * ratio) / ratio
      layers.forEach(({ canvas, pen }, i) => {
        if (fits) {
          pen.setTransform(1, 0, 0, 1, 0, 0)
          pen.clearRect(0, 0, canvas.width, canvas.height)
        } else {
          canvas.width = wide * ratio
          canvas.height = high * ratio
          canvas.style.width = `${wide}px`
          canvas.style.height = `${high}px`
        }
        canvas.style.position = along ? "absolute" : ""
        canvas.style.transform = `translate(${left}px, ${top}px)`
        pen.setTransform(ratio, 0, 0, ratio, -left * ratio, (down - top) * ratio)
        paths.fill(pen, INKS[i], strength)
      })
    }

    const form = (): Form => {
      const field = over?.closest(typing)
      if (field) return { kind: "field", box: field.getBoundingClientRect(), of: field }
      const link = over?.closest(clickable)
      if (link) {
        // A row as wide as the page is circled at its plus sign.
        const target = link.matches("summary") ? (link.querySelector(".plus") ?? link) : link
        const box = target.getBoundingClientRect()
        if (box.width && box.width < innerWidth * 0.6 && box.height < innerHeight * 0.75) {
          return { kind: "current", box, of: target, round: target === link ? round : box.width }
        }
        return { kind: "knot" }
      }
      const sand = over?.closest(".hero")?.querySelector(".object")?.getBoundingClientRect()
      if (sand) {
        const away = Math.hypot(mouse.x - sand.left - sand.width / 2, mouse.y - sand.top - sand.height / 2)
        if (away < sand.width * 0.37) return { kind: "gyro", radius: sand.width * 0.082 }
      }
      return { kind: "knot" }
    }

    /** Where grain `i` wants to be: x, y and its nearness from 0 to 1. */
    const wish = (shape: Form, i: number): [number, number, number] => {
      const t = clock * 0.001
      const part = i / GRAINS
      const squeeze = mouse.down ? 0.6 : 1
      if (shape.kind === "current") {
        const { box } = shape
        // Every second grain swims against the others, a little further out.
        const outer = i % 2
        const gap = (4 + outer * 4) * squeeze + Math.sin(part * 40 + t * 1.2) * 0.9
        const w = box.width + gap * 2
        const h = box.height + gap * 2
        const r = Math.max(3, Math.min(shape.round + gap, w / 2, h / 2))
        const length = 2 * (w + h) - (8 - TAU) * r
        // The same calm pace around everything, and calmer still around something small.
        const s = part * length + (outer ? -1 : 1) * t * (5 + Math.min(length, 400) * 0.015)
        const [x, y] = edge(((s % length) + length) % length, box.left - gap, box.top - gap, w, h, r)
        return [x, y, outer ? 0.45 : 1]
      }
      if (shape.kind === "field") {
        const along = (part + t * 0.05) % 1
        // A wave under the field, highest below the pointer.
        const near = Math.exp(-(((along * shape.box.width + shape.box.left - mouse.x) / 70) ** 2))
        const wave = Math.sin(along * 60 + t * 3 + (i % 3)) * (1 + near * 7)
        return [shape.box.left + along * shape.box.width, shape.box.bottom + wave, 0.5 + near * 0.5]
      }
      let x: number
      let y: number
      let near: number
      let size: number
      if (shape.kind === "gyro") {
        // Three rings, each turning its own way.
        const ring = i % 3
        const a = part * TAU + t * (1.5 - ring * 1.1)
        const tilt = t * (0.7 + ring * 0.25) + ring * 1.1
        x = Math.cos(a)
        y = Math.sin(a) * Math.cos(tilt)
        near = Math.sin(a) * Math.sin(tilt) * 0.5 + 0.5
        const lean = ring * 1.05 + t * 0.3
        ;[x, y] = [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)]
        size = shape.radius * (1 + ring * 0.07)
      } else {
        ;[x, y, near] = knot(part, t)
        size = KNOT * (1 + 0.07 * Math.sin(t * 1.9))
      }
      return [mouse.x + x * size * squeeze, mouse.y + y * size * squeeze, near]
    }

    /** Carries the grains along with the box they surround, so that they never trail behind it. */
    const carry = (shape: Form) => {
      const now = "box" in shape ? shape : null
      const box = now?.box
      const scroll = scrollY
      if (box && now.of === held) {
        const x = box.left - was.left
        const y = box.top - was.top
        for (let k = 0; (x || y) && k < grains.length; k += 5) {
          grains[k] += x
          grains[k + 1] += y
        }
        // A panel that sticks scrolls with the page only at times.
        const rolled = scroll - was.scroll
        if (Math.abs(rolled) > 1) along = host === null && Math.abs(y + rolled) < Math.abs(y)
      } else {
        held = now?.of ?? null
        hidden = held && covers(held)
        along = host === null && !!held && scrolls(held)
      }
      if (box) was = { left: box.left, top: box.top, scroll }
    }

    /** Between which heights of the screen the box can be seen. */
    const seen = (shape: Form) => {
      let from = -Infinity
      let to = Infinity
      if (!hidden || !("box" in shape)) return [from, to]
      for (const list of hidden.lists) {
        const { top, bottom } = list.getBoundingClientRect()
        if (shape.box.top < top - 1) from = Math.max(from, top)
        if (shape.box.bottom > bottom + 1) to = Math.min(to, bottom)
      }
      if (hidden.next) to = Math.min(to, hidden.next.getBoundingClientRect().top)
      return [from, to]
    }

    /** Puts the sand around a part of the page below the header, and all other sand above everything. */
    const level = (time: number, top: number, still: boolean) => {
      const bars = ".header, .chat"
      const goal = !!held && !host && !held.closest(bars)
      if (goal || !below) since = time
      // On its way up it first comes out from under the header, or it would flash there.
      const out = top >= (document.querySelector(".header")?.getBoundingClientRect().bottom ?? 0)
      if (goal === below || !(goal || still || out || over?.closest(bars) || time - since > 500)) return
      below = goal
      for (const { canvas } of layers) canvas.toggleAttribute("data-below", below)
    }

    const loop = (time: number) => {
      const passed = Math.min(Math.max(time - last, 0), 34)
      last = time
      const dt = passed / 1000
      const still = less.matches
      const tired = still || time - moved > SLEEPY
      pace += ((tired ? 0 : 1) - pace) * (still ? 1 : 1 - Math.exp(-dt * (tired ? 1.6 : 9)))
      strength += ((mouse.here ? 1 : 0) - strength) * (still ? 1 : 1 - Math.exp(-dt * 11))
      clock += passed * pace

      const shape = form()
      carry(shape)
      const paths = grainPaths()
      const edges = [Infinity, Infinity, -Infinity, -Infinity]
      const [from, to] = seen(shape)
      let going = 0
      for (let i = 0, k = 0; i < GRAINS; i++, k += 5) {
        const [x, y, near] = wish(shape, i)
        if (still) grains.set([x, y, 0, 0, near], k)
        else {
          // Quick grains stay with the pointer, slow ones are its tail.
          const pull = held ? 130 + 190 * own[i] : 170 + 620 * own[i] * own[i]
          const slow = Math.exp(-dt * Math.sqrt(pull) * 1.55)
          grains[k + 2] = (grains[k + 2] + (x - grains[k]) * pull * dt) * slow
          grains[k + 3] = (grains[k + 3] + (y - grains[k + 1]) * pull * dt) * slow
          grains[k] += grains[k + 2] * dt
          grains[k + 1] += grains[k + 3] * dt
          grains[k + 4] += (near - grains[k + 4]) * (1 - Math.exp(-dt * 12))
        }
        going = Math.max(going, Math.abs(grains[k + 2]) + Math.abs(grains[k + 3]))

        const px = grains[k]
        const py = grains[k + 1]
        if (py < from || py > to) continue
        paths.add(px, py, grains[k + 4])
        if (px < edges[0]) edges[0] = px
        if (py < edges[1]) edges[1] = py
        if (px > edges[2]) edges[2] = px
        if (py > edges[3]) edges[3] = py
      }
      const gone = !mouse.here && strength < 0.01
      if (gone) strength = 0
      if (edges[0] === Infinity) edges.splice(0, 4, mouse.x, mouse.y, mouse.x, mouse.y)
      level(time, edges[1], still)
      print(paths, edges, time)
      const asleep = tired && pace < 0.01 && going < 0.5
      frame = asleep || gone ? 0 : requestAnimationFrame(loop)
    }

    const wake = () => {
      if (!mouse.here) return
      moved = performance.now()
      if (frame) return
      last = moved
      frame = requestAnimationFrame(loop)
    }

    // An open dialog lies above everything else on the page, so the sand has to be brought up there as well.
    const lift = (dialog: Element | null) => {
      if (dialog === host) return
      host = dialog
      for (const { canvas } of layers) {
        canvas.removeAttribute("popover")
        if (!dialog || !canvas.showPopover) continue
        canvas.popover = "manual"
        canvas.showPopover()
      }
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      mouse.x = event.clientX
      mouse.y = event.clientY
      const under = event.target instanceof Element ? event.target : null
      if (under !== over) {
        over = under
        lift(over?.closest("dialog") ?? null)
        const link = over?.closest(clickable)
        round = link ? parseFloat(getComputedStyle(link).borderTopLeftRadius) || 0 : 0
      }
      if (!mouse.here) {
        mouse.here = true
        // The grains rush in from all around.
        for (let i = 0, k = 0; strength < 0.05 && i < GRAINS; i++, k += 5) {
          grains[k] = mouse.x + Math.cos(i * 2.4) * (30 + 70 * own[i])
          grains[k + 1] = mouse.y + Math.sin(i * 2.4) * (30 + 70 * own[i])
          grains[k + 2] = grains[k + 3] = 0
        }
      }
      wake()
    }

    const press = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      mouse.down = event.type === "pointerdown"
      // Letting go throws the grains outwards.
      for (let i = 0, k = 0; !mouse.down && i < GRAINS; i++, k += 5) {
        const a = Math.atan2(grains[k + 1] - mouse.y, grains[k] - mouse.x)
        const force = 260 + 520 * own[i]
        grains[k + 2] += Math.cos(a) * force
        grains[k + 3] += Math.sin(a) * force
      }
      wake()
    }

    const leave = () => {
      wake()
      mouse.here = false
      mouse.down = false
    }

    resize()
    const root = document.documentElement
    const events = [
      ["pointermove", move],
      ["pointerover", move],
      ["pointerdown", press],
      ["pointerup", press],
    ] as const
    for (const [name, listener] of events) addEventListener(name, listener, { passive: true })
    addEventListener("scroll", wake, { passive: true })
    addEventListener("resize", resize)
    // Whatever makes the page longer or shorter may move the box as well.
    const page = new ResizeObserver(wake)
    page.observe(document.body)
    root.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(frame)
      for (const [name, listener] of events) removeEventListener(name, listener)
      removeEventListener("scroll", wake)
      removeEventListener("resize", resize)
      page.disconnect()
      root.removeEventListener("pointerleave", leave)
    }
  }, [])

  return INKS.map((ink, i) => (
    <canvas
      key={ink}
      ref={(canvas) => {
        holder.current[i] = canvas
      }}
      className="cursor"
      aria-hidden="true"
    />
  ))
}
