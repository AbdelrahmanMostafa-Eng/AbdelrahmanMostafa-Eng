"use client"

import { useEffect, useRef, useState } from "react"

// Grains of sand that turn from one project into the next. Every shape is
// uploaded once and the graphics card does the blending. The grains part around
// the cursor, are carried along by it and settle back; that is worked out here,
// and only while something moves. Nothing runs while it is off screen.

const shapes = ["Pharaohs", "Diarist", "FieldShift", "Vehicle dynamics"]
/** How far each shape is turned away from the reader. */
const TURN = [0.66, 0.28, 0.5, 0.62]
const HOLD = 4200
const MORPH = 1400
const ARRIVE = 1900

/** The view: how strongly it is enlarged, and how far away the reader is. */
const ZOOM = 2.35
const AWAY = 3.6
/** The cursor clears a hole this wide, and the grains around it make room up to `REACH`. */
const HOLE = 0.14
const REACH = 0.44

/** An even, repeatable spread of numbers between 0 and 1. */
const spread = (i: number, step: number) => (i * step) % 1

type Point = [number, number, number]

const STEPS = 12

/** A stepped pyramid: the lower and upper edge of every step, evenly dotted. */
function pyramid(i: number, n: number): Point {
  // Walk along all the edges. A step with twice the width gets twice the points.
  let along = (i / n) * STEPS * (STEPS + 1)
  let level = 0
  while (along >= 2 * (STEPS - level)) along -= 2 * (STEPS - level++)
  const width = STEPS - level
  const edge = along >= width ? 1 : 0
  const half = (0.98 * width) / STEPS
  const turn = ((along - edge * width) / width) * 4
  const side = Math.min(3, Math.floor(turn))
  const u = ((turn - side) * 2 - 1) * half
  const y = -0.52 + (level + edge) * (1.42 / STEPS)
  const [x, z] = side === 0 ? [u, half] : side === 1 ? [half, -u] : side === 2 ? [-u, -half] : [-half, u]
  return [x, y, z]
}

/** Shares out the points from `first` on over a number of lines, evenly along each one. */
function along(i: number, first: number, end: number, lines: number): [number, number] {
  const k = i - first
  return [k % lines, Math.floor(k / lines) / Math.ceil((end - first) / lines)]
}

/** An open book, leaning back: two curved pages of ruled lines, and their edges. */
function book(i: number, n: number): Point {
  const ruled = Math.floor(n * 0.72)
  let side: number
  let u: number
  let row: number
  if (i < ruled) {
    const [line, at] = along(i, 0, ruled, 30)
    side = line % 2
    u = 0.1 + at * 0.8
    row = 0.09 + (Math.floor(line / 2) / 14) * 0.82
  } else {
    const [line, at] = along(i, ruled, n, 8)
    const edge = Math.floor(line / 2)
    side = line % 2
    u = edge < 2 ? at : edge - 2
    row = edge < 2 ? edge : at
  }
  const x = (side ? 1 : -1) * u * 1.14
  const lift = Math.sin(Math.abs(x) * 2.5) * 0.24
  const down = (row - 0.5) * 1.5
  // Leaning by about 50 degrees turns the pages towards the reader.
  return [x, lift * 0.64 - down * 0.77 - 0.08, lift * 0.77 + down * 0.64]
}

/** A globe drawn with its latitudes and longitudes. */
const R = 0.94

function globe(i: number, n: number): Point {
  const flat = Math.floor(n * 0.54)
  if (i < flat) {
    const [line, at] = along(i, 0, flat, 15)
    const lat = ((line + 0.5) / 15 - 0.5) * Math.PI
    const a = at * Math.PI * 2
    return [R * Math.cos(lat) * Math.cos(a), R * Math.sin(lat), R * Math.cos(lat) * Math.sin(a)]
  }
  const [line, at] = along(i, flat, n, 12)
  const lon = (line / 12) * Math.PI
  const a = at * Math.PI * 2
  return [R * Math.cos(a) * Math.cos(lon), R * Math.sin(a), R * Math.cos(a) * Math.sin(lon)]
}

/** A wheel: grooves around the tyre, a rim and its spokes. */
function wheel(i: number, n: number): Point {
  const tyre = Math.floor(n * 0.66)
  const rim = Math.floor(n * 0.84)
  if (i < tyre) {
    const [line, at] = along(i, 0, tyre, 16)
    const b = (line / 16) * Math.PI * 2
    const a = at * Math.PI * 2
    const r = 0.78 + 0.2 * Math.cos(b)
    return [r * Math.cos(a), r * Math.sin(a), 0.33 * Math.sin(b)]
  }
  if (i < rim) {
    const [line, at] = along(i, tyre, rim, 4)
    const a = at * Math.PI * 2
    const r = [0.56, 0.56, 0.52, 0.1][line]
    return [r * Math.cos(a), r * Math.sin(a), [0.27, -0.27, 0.2, 0.2][line]]
  }
  const [line, at] = along(i, rim, n, 20)
  // Ten spokes, each with two sides.
  const a = (Math.floor(line / 2) / 10) * Math.PI * 2
  const r = 0.1 + at * 0.42
  const half = (line % 2 ? 1 : -1) * (0.035 - at * 0.012)
  return [r * Math.cos(a) - half * Math.sin(a), r * Math.sin(a) + half * Math.cos(a), 0.2]
}

/** Fine sand on the surface of each shape, between its lines. `u` and `v` are between 0 and 1. */
function dust(u: number, v: number): Point[] {
  const a = v * Math.PI * 2
  // Pyramid: the lower a step is, the more sand it holds.
  const level = Math.floor((1 - Math.sqrt(u)) * STEPS)
  const half = (0.98 * (STEPS - level)) / STEPS
  const part = (Math.sqrt(u) * STEPS * 7) % 1
  const inset = part < 0.5 ? 0 : (part - 0.5) * 2 * (0.98 / STEPS)
  const y = -0.52 + (level + Math.min(1, part * 2)) * (1.42 / STEPS)
  const side = Math.floor(v * 4)
  const reach = half - inset
  const w = ((v * 4 - side) * 2 - 1) * reach
  const [x, z] = [
    [w, reach],
    [reach, -w],
    [-w, -reach],
    [-reach, w],
  ][side]
  // Book: anywhere on the two pages.
  const across = (u * 2 - 1) * 1.14
  const lift = Math.sin(Math.abs(across) * 2.5) * 0.24
  const down = (v - 0.5) * 1.5
  // Globe and tyre.
  const height = u * 2 - 1
  const ring = R * Math.sqrt(1 - height * height)
  const b = u * Math.PI * 2
  const r = 0.78 + 0.2 * Math.cos(b)
  return [
    [x, y, z],
    [across, lift * 0.64 - down * 0.77 - 0.08, lift * 0.77 + down * 0.64],
    [ring * Math.cos(a), R * height, ring * Math.sin(a)],
    [r * Math.cos(a), r * Math.sin(a), 0.33 * Math.sin(b)],
  ]
}

const vertex = `
attribute vec3 a, b, c, d;
attribute vec4 push;
attribute float seed;
uniform vec4 mixing;
uniform vec2 turn;
uniform float time, size, burst;
varying float depth, light, fine;
void main() {
  fine = step(1.0, seed);
  float own = fract(seed);
  vec3 p = a * mixing.x + b * mixing.y + c * mixing.z + d * mixing.w;
  float s = own * 6.2831;
  p += burst * vec3(sin(s * 7.0), cos(s * 11.0), sin(s * 13.0)) * (0.25 + 0.55 * own);
  p += 0.0035 * vec3(sin(time + s), cos(time * 0.9 + s), sin(time * 1.1 + s));
  float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = sin(turn.y);
  p = vec3(cy * p.x + sy * p.z, p.y, cy * p.z - sy * p.x);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
  p += push.xyz;
  float w = ${AWAY.toFixed(2)} - p.z;
  depth = clamp((p.z + 1.3) / 2.6, 0.0, 1.0);
  // Now and then a grain faces the light. The ones that are moving do it more.
  float glint = pow(max(0.0, sin(s * 37.0 + turn.x * 14.0 + time * 0.5)), 60.0);
  light = clamp(push.w + glint * (0.55 + push.w), 0.0, 1.0);
  gl_Position = vec4(p.xy * ${ZOOM.toFixed(2)}, 0.0, w);
  gl_PointSize = size * (0.55 + 0.75 * depth) * (1.0 - 0.34 * fine + 0.45 * light) * ${AWAY.toFixed(2)} / w;
}`

const fragment = `
precision mediump float;
uniform vec3 near, far, shine;
varying float depth, light, fine;
void main() {
  float round = 1.0 - smoothstep(0.3, 0.5, length(gl_PointCoord - 0.5));
  vec3 color = mix(mix(far, near, smoothstep(0.3, 0.9, depth)), shine, light * 0.8);
  float strength = (0.2 + 0.8 * depth) * (1.0 - 0.62 * fine);
  gl_FragColor = vec4(color, 1.0) * mix(strength, 1.0, light * 0.7) * round;
}`

export function HeroObject() {
  const holder = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [shape, setShape] = useState(0)
  /** Turns the points into one shape. */
  const show = useRef<(index: number) => void>(() => {})

  useEffect(() => {
    const box = holder.current
    const canvas = box?.querySelector("canvas")
    const gl = canvas?.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    })
    if (!box || !canvas || !gl) return

    const program = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) return
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const small = matchMedia("(max-width: 64rem)").matches
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches
    const lines = small ? 3400 : 7200
    const count = small ? 4800 : 11000
    const stride = 13
    const data = new Float32Array(count * stride)
    for (let i = 0; i < count; i++) {
      const spots =
        i < lines
          ? [pyramid(i, lines), book(i, lines), globe(i, lines), wheel(i, lines)]
          : dust(spread(i, 0.7548777), spread(i, 0.5698403))
      // One more than the seed marks the fine sand.
      data.set([...spots.flat(), spread(i, 0.618034) * 0.999 + (i < lines ? 0 : 1)], i * stride)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
    ;[
      ["a", 3],
      ["b", 3],
      ["c", 3],
      ["d", 3],
      ["seed", 1],
    ].reduce((offset, [name, length]) => {
      const place = gl.getAttribLocation(program, name as string)
      gl.enableVertexAttribArray(place)
      gl.vertexAttribPointer(place, length as number, gl.FLOAT, false, stride * 4, offset * 4)
      return offset + (length as number)
    }, 0)

    // How far every grain is pushed away, and how much light it catches.
    const push = new Float32Array(count * 4)
    const speed = new Float32Array(count * 3)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, push, gl.DYNAMIC_DRAW)
    const pushed = gl.getAttribLocation(program, "push")
    gl.enableVertexAttribArray(pushed)
    gl.vertexAttribPointer(pushed, 4, gl.FLOAT, false, 0, 0)

    const at = (name: string) => gl.getUniformLocation(program, name)
    const uniform = { mixing: at("mixing"), turn: at("turn"), time: at("time"), size: at("size"), burst: at("burst") }
    gl.uniform3f(at("near"), 0.79, 1, 0.12)
    gl.uniform3f(at("far"), 0.5, 0.53, 0.42)
    gl.uniform3f(at("shine"), 0.95, 1, 0.74)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const pointer = { x: 0, y: 0 }
    const eased = { x: 0, y: 0 }
    // The cursor on the page, and the heavier hand that follows it through the sand.
    const cursor = { x: 0, y: 0, here: false }
    const hand = { x: 0, y: 0, grip: 0 }
    let restless = false
    // Where the drawing is on the screen. Looked up again after a move or a scroll.
    let place: DOMRect | null = null
    let clock = 0
    let last = 0
    let frame = 0
    // From one shape to the next: how long the first has been held, and how far the change is.
    let from = 0
    let to = 0
    let held = 0
    let change = 0
    let wanted: number | null = null
    // The points gather into the first shape when the page opens.
    let arrival = still ? 1 : 0

    /** The angles from which the shape is seen. */
    const view = (t: number) => [
      TURN[from] * (1 - t) + TURN[to] * t + Math.sin(clock * 0.00028) * 0.34 + eased.x * 0.5,
      0.36 + eased.y * 0.25,
    ]

    /** Moves the grains that the cursor touches, and lets the others settle. */
    const stir = (passed: number) => {
      if (!cursor.here && !restless) return
      const dt = passed / 1000
      if (!dt) return
      place ??= box.getBoundingClientRect()
      const x = ((cursor.x - place.left) / place.width) * 2 - 1
      const y = 1 - ((cursor.y - place.top) / place.height) * 2
      const near = cursor.here && arrival === 1 && Math.abs(x) < 1.4 && Math.abs(y) < 1.4
      if (!near && !restless) return
      if (hand.grip < 0.01) {
        hand.x = x
        hand.y = y
      }
      const follow = 1 - Math.exp(-dt * 16)
      const goX = near ? (x - hand.x) * follow : 0
      const goY = near ? (y - hand.y) * follow : 0
      hand.x += goX
      hand.y += goY
      hand.grip += ((near ? 1 : 0) - hand.grip) * (1 - Math.exp(-dt * (near ? 8 : 5)))
      const vx = goX / dt
      const vy = goY / dt
      const reach = REACH + Math.min(0.14, Math.hypot(vx, vy) * 0.035)

      const t = change * change * (3 - 2 * change)
      const [turnX, turnY] = view(t)
      const cy = Math.cos(turnX)
      const sy = Math.sin(turnX)
      const cx = Math.cos(turnY)
      const sx = Math.sin(turnY)
      const slow = Math.exp(-dt * 5.2)
      let most = 0
      for (let i = 0, k = 0, j = 0, m = 0; i < count; i++, k += stride, j += 4, m += 3) {
        const one = k + from * 3
        const two = k + to * 3
        const px = data[one] + (data[two] - data[one]) * t
        const py = data[one + 1] + (data[two + 1] - data[one + 1]) * t
        const pz = data[one + 2] + (data[two + 2] - data[one + 2]) * t
        const rx = cy * px + sy * pz
        const rz = cy * pz - sy * px
        const scale = ZOOM / (AWAY - (sx * py + cx * rz))
        const dx = rx * scale - hand.x
        const dy = (cx * py - sx * rz) * scale - hand.y
        const own = data[k + 12] % 1
        // Light grains hurry back, heavy ones take their time.
        let pull = 9 + 13 * own
        let toX = 0
        let toY = 0
        let toZ = 0
        const square = dx * dx + dy * dy
        if (square < reach * reach) {
          const distance = Math.sqrt(square) + 0.0001
          const f = (1 - distance / reach) * hand.grip
          const shift = (HOLE * f * (0.8 + 0.45 * own)) / scale / distance
          toX = dx * shift
          toY = dy * shift
          toZ = 0.3 * f * f
          pull += 95 * f
          // The hand drags sand along, and a little of it curls around behind.
          const drag = (f * f * dt * 5.5 * (0.5 + own)) / scale
          speed[m] += (vx - vy * (own - 0.5)) * drag
          speed[m + 1] += (vy + vx * (own - 0.5)) * drag
        }
        speed[m] = (speed[m] + (toX - push[j]) * pull * dt) * slow
        speed[m + 1] = (speed[m + 1] + (toY - push[j + 1]) * pull * dt) * slow
        speed[m + 2] = (speed[m + 2] + (toZ - push[j + 2]) * pull * dt) * slow
        push[j] += speed[m] * dt
        push[j + 1] += speed[m + 1] * dt
        push[j + 2] += speed[m + 2] * dt
        const moved = Math.abs(push[j]) + Math.abs(push[j + 1]) + push[j + 2] * 0.5
        const going = Math.abs(speed[m]) + Math.abs(speed[m + 1])
        push[j + 3] = Math.min(1, moved * 1.5 + going * 0.3)
        if (moved + going > most) most = moved + going
      }
      restless = near || most > 0.002
      if (!restless) {
        push.fill(0)
        speed.fill(0)
        hand.grip = 0
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, push)
    }

    const draw = () => {
      const t = change * change * (3 - 2 * change)
      const weights = [0, 0, 0, 0]
      weights[from] = 1 - t
      weights[to] += t
      const scatter = (1 - arrival) ** 3
      gl.uniform4fv(uniform.mixing, weights)
      gl.uniform2fv(uniform.turn, view(t))
      gl.uniform1f(uniform.time, clock * 0.0012)
      gl.uniform1f(uniform.burst, Math.sin(Math.PI * t) * 0.3 + scatter * 1.1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.POINTS, 0, count)
    }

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

    const loop = (now: number) => {
      // After a pause everything carries on from where it stopped.
      const passed = Math.max(0, Math.min(now - last, 50))
      last = now
      advance(passed)
      const follow = 1 - Math.exp(-passed * 0.0037)
      eased.x += (pointer.x - eased.x) * follow
      eased.y += (pointer.y - eased.y) * follow
      stir(passed)
      draw()
      frame = requestAnimationFrame(loop)
    }

    show.current = (index) => {
      // A picked shape stays twice as long as the others.
      held = -HOLD
      wanted = index
      setShape(index)
      if (!still) return
      from = to = index
      draw()
    }

    let visible = false
    const run = () => {
      cancelAnimationFrame(frame)
      if (visible && !document.hidden && !still) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      }
    }

    const resize = new ResizeObserver(() => {
      place = null
      const ratio = Math.min(devicePixelRatio, 1.75)
      canvas.width = Math.round(box.clientWidth * ratio)
      canvas.height = Math.round(box.clientHeight * ratio)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(uniform.size, (canvas.width / 620) * 2.6)
      draw()
      setReady(true)
    })
    resize.observe(box)

    const screen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      run()
    })
    screen.observe(box)

    const move = (event: PointerEvent) => {
      cursor.x = event.clientX
      cursor.y = event.clientY
      cursor.here = true
      place = null
      if (event.pointerType === "touch") return
      pointer.x = event.clientX / innerWidth - 0.5
      pointer.y = event.clientY / innerHeight - 0.5
    }
    // A finger that is lifted, or a cursor that leaves the page, lets go of the sand.
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.type === "pointerleave") cursor.here = false
    }
    const events = [
      ["pointermove", move],
      ["pointerdown", move],
      ["pointerup", leave],
      ["pointercancel", leave],
    ] as const
    for (const [name, listener] of events) addEventListener(name, listener, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    const scrolled = () => {
      place = null
    }
    addEventListener("scroll", scrolled, { passive: true })
    document.addEventListener("visibilitychange", run)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      screen.disconnect()
      for (const [name, listener] of events) removeEventListener(name, listener)
      document.documentElement.removeEventListener("pointerleave", leave)
      removeEventListener("scroll", scrolled)
      document.removeEventListener("visibilitychange", run)
    }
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
