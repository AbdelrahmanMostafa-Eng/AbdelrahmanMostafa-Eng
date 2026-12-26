"use client"

import { useEffect, useRef } from "react"

// A small creature made of sand lives around the pointer. The bright core is the
// browser's own cursor (see globals.css), so aiming never lags; the grains are
// drawn here and only follow. They are a knot that keeps untying itself, run as
// two opposite currents around whatever can be clicked, line up under a field,
// become a gyroscope over the sand and burst on a click. Only for a mouse, and
// it falls asleep, together with this code, when the mouse rests.

const GRAINS = 150
const KNOT = 23
const SLEEPY = 5000
const TAU = Math.PI * 2

const clickable = "a, button, summary, label"
const typing = "input, textarea"

type Form =
  | { kind: "knot" }
  | { kind: "gyro"; radius: number }
  | { kind: "field"; box: DOMRect }
  | { kind: "current"; box: DOMRect; round: number }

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
  const holder = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = holder.current
    const pen = canvas?.getContext("2d")
    if (!canvas || !pen) return
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return

    // Five numbers for every grain: place, speed, and how near it is to the reader.
    const grains = new Float32Array(GRAINS * 5)
    const own = Array.from({ length: GRAINS }, (_, i) => (i * 0.618034) % 1)
    const mouse = { x: 0, y: 0, down: false, here: false }
    let over: Element | null = null
    let round = 0
    let color = ""
    let looked = 0
    let clock = 0
    let pace = 1
    let strength = 0
    let moved = 0
    let last = 0
    let frame = 0
    let dirty = [0, 0, 0, 0]

    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2)
      canvas.width = innerWidth * ratio
      canvas.height = innerHeight * ratio
      pen.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const form = (): Form => {
      const field = over?.closest(typing)
      if (field) return { kind: "field", box: field.getBoundingClientRect() }
      const link = over?.closest(clickable)
      if (link) {
        // A row as wide as the page is circled at its plus sign.
        const target = link.matches("summary") ? (link.querySelector(".plus") ?? link) : link
        const box = target.getBoundingClientRect()
        if (box.width && box.width < innerWidth * 0.6 && box.height < innerHeight * 0.75) {
          return { kind: "current", box, round: target === link ? round : box.width }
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
        const gap = (4 + outer * 4) * squeeze + Math.sin(part * 40 + t * 3) * 0.9
        const w = box.width + gap * 2
        const h = box.height + gap * 2
        const r = Math.max(3, Math.min(shape.round + gap, w / 2, h / 2))
        const length = 2 * (w + h) - (8 - TAU) * r
        const s = part * length + (outer ? -1 : 1) * t * (34 + length * 0.045)
        const [x, y] = edge(((s % length) + length) % length, box.left - gap, box.top - gap, w, h, r)
        return [x, y, outer ? 0.45 : 1]
      }
      if (shape.kind === "field") {
        const along = (part + t * 0.05) % 1
        // A wave under the field, highest below the pointer.
        const near = Math.exp(-(((along * shape.box.width + shape.box.left - mouse.x) / 70) ** 2))
        const wave = Math.sin(along * 60 + t * 5 + (i % 3)) * (1 + near * 7)
        return [shape.box.left + along * shape.box.width, shape.box.bottom + wave, 0.5 + near * 0.5]
      }
      let x: number
      let y: number
      let z: number
      let size: number
      if (shape.kind === "gyro") {
        // Three rings, each turning its own way.
        const ring = i % 3
        const a = part * TAU + t * (1.5 - ring * 1.1)
        const tilt = t * (0.7 + ring * 0.25) + ring * 1.1
        x = Math.cos(a)
        y = Math.sin(a) * Math.cos(tilt)
        z = Math.sin(a) * Math.sin(tilt)
        const lean = ring * 1.05 + t * 0.3
        ;[x, y] = [x * Math.cos(lean) - y * Math.sin(lean), x * Math.sin(lean) + y * Math.cos(lean)]
        size = shape.radius * (1 + ring * 0.07)
      } else {
        // A trefoil knot that turns over while the grains run along it.
        const a = part * TAU + t * 0.7
        x = (Math.sin(a) + 2 * Math.sin(2 * a)) / 3
        y = (Math.cos(a) - 2 * Math.cos(2 * a)) / 3
        z = -Math.sin(3 * a) / 2
        const turn = t * 0.8
        const tip = Math.sin(t * 0.5) * 0.9
        ;[x, z] = [x * Math.cos(turn) + z * Math.sin(turn), z * Math.cos(turn) - x * Math.sin(turn)]
        ;[y, z] = [y * Math.cos(tip) - z * Math.sin(tip), y * Math.sin(tip) + z * Math.cos(tip)]
        size = KNOT * (1 + 0.07 * Math.sin(t * 1.9))
      }
      return [mouse.x + x * size * squeeze, mouse.y + y * size * squeeze, z * 0.5 + 0.5]
    }

    const loop = (time: number) => {
      const passed = Math.min(Math.max(time - last, 0), 34)
      last = time
      const dt = passed / 1000
      const tired = time - moved > SLEEPY
      pace += ((tired ? 0 : 1) - pace) * (1 - Math.exp(-dt * (tired ? 1.6 : 9)))
      strength += ((mouse.here ? 1 : 0) - strength) * (1 - Math.exp(-dt * 11))
      clock += passed * pace

      // The accent of whatever is below. It can change without a move, with the theme or in the header.
      if (time - looked > 150) {
        looked = time
        color = getComputedStyle(over?.closest(".ink, .bone, .loud") ?? canvas).getPropertyValue("--acc")
      }

      const shape = form()
      const held = shape.kind === "current" || shape.kind === "field"
      const paths = [new Path2D(), new Path2D(), new Path2D()]
      const [left, top, right, bottom] = dirty
      pen.clearRect(left - 4, top - 4, right - left + 8, bottom - top + 8)
      dirty = [Infinity, Infinity, -Infinity, -Infinity]
      let going = 0
      for (let i = 0, k = 0; i < GRAINS; i++, k += 5) {
        const [x, y, near] = wish(shape, i)
        // Quick grains stay with the pointer, slow ones are its tail.
        const pull = held ? 130 + 190 * own[i] : 170 + 620 * own[i] * own[i]
        const slow = Math.exp(-dt * Math.sqrt(pull) * 1.55)
        grains[k + 2] = (grains[k + 2] + (x - grains[k]) * pull * dt) * slow
        grains[k + 3] = (grains[k + 3] + (y - grains[k + 1]) * pull * dt) * slow
        grains[k] += grains[k + 2] * dt
        grains[k + 1] += grains[k + 3] * dt
        grains[k + 4] += (near - grains[k + 4]) * (1 - Math.exp(-dt * 12))
        going = Math.max(going, Math.abs(grains[k + 2]) + Math.abs(grains[k + 3]))

        const px = grains[k]
        const py = grains[k + 1]
        const depth = grains[k + 4]
        const size = 0.65 + depth * 0.85
        const path = paths[depth < 0.34 ? 0 : depth < 0.67 ? 1 : 2]
        path.moveTo(px + size, py)
        path.arc(px, py, size, 0, TAU)
        if (px < dirty[0]) dirty[0] = px
        if (py < dirty[1]) dirty[1] = py
        if (px > dirty[2]) dirty[2] = px
        if (py > dirty[3]) dirty[3] = py
      }
      pen.fillStyle = color
      paths.forEach((path, i) => {
        pen.globalAlpha = strength * [0.34, 0.64, 1][i]
        pen.fill(path)
      })
      const asleep = tired && pace < 0.01 && going < 0.5
      const gone = !mouse.here && strength < 0.01
      if (gone) pen.clearRect(0, 0, innerWidth, innerHeight)
      frame = asleep || gone ? 0 : requestAnimationFrame(loop)
    }

    const wake = () => {
      if (!mouse.here) return
      moved = performance.now()
      if (frame) return
      last = moved
      frame = requestAnimationFrame(loop)
    }

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return
      mouse.x = event.clientX
      mouse.y = event.clientY
      const under = event.target instanceof Element ? event.target : null
      if (under !== over) {
        over = under
        looked = 0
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
    root.addEventListener("pointerleave", leave)
    return () => {
      cancelAnimationFrame(frame)
      for (const [name, listener] of events) removeEventListener(name, listener)
      removeEventListener("scroll", wake)
      removeEventListener("resize", resize)
      root.removeEventListener("pointerleave", leave)
    }
  }, [])

  return <canvas ref={holder} className="cursor ink" aria-hidden="true" />
}
