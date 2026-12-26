"use client"

import { useEffect, useRef, useState } from "react"

// A cloud of points that turns from one project into the next. Every shape is
// uploaded once and the graphics card does the blending, so a frame costs the
// page a handful of numbers. It only runs while it is on screen.

const names = ["Pharaohs", "Diarist", "FieldShift", "Vehicle dynamics"]
const HOLD = 4600
const MORPH = 1500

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
  const half = (1.14 * width) / STEPS
  const turn = ((along - edge * width) / width) * 4
  const side = Math.min(3, Math.floor(turn))
  const u = ((turn - side) * 2 - 1) * half
  const y = -0.8 + (level + edge) * (1.55 / STEPS)
  const [x, z] = side === 0 ? [u, half] : side === 1 ? [half, -u] : side === 2 ? [-u, -half] : [-half, u]
  return [x, y, z]
}

/** An open book, leaning back: two curved pages of ruled lines, and their edges. */
function book(i: number): Point {
  const page = i % 2 ? 1 : -1
  const edge = i % 8 < 2
  const u = edge && i % 16 < 8 ? (i % 32 < 16 ? 0 : 1) : spread(i, 0.618034)
  const row = edge
    ? i % 16 < 8
      ? spread(i, 0.754878)
      : i % 32 < 16
        ? 0
        : 1
    : 0.09 + (Math.floor(spread(i, 0.754878) * 15) / 14) * 0.82
  const x = page * (edge ? u : 0.09 + u * 0.82) * 1.12
  const lift = Math.sin(Math.abs(x) * 2.5) * 0.24
  const down = (row - 0.5) * 1.5
  // Leaning by about 50 degrees turns the pages towards the reader.
  return [x, lift * 0.64 - down * 0.77 - 0.16, lift * 0.77 + down * 0.64]
}

/** A globe drawn with its latitudes and longitudes. */
const R = 0.86

function globe(i: number): Point {
  const a = spread(i, 0.618034) * Math.PI * 2
  if (i % 5 < 3) {
    const lat = ((Math.floor(spread(i, 0.754878) * 15) + 0.5) / 15 - 0.5) * Math.PI
    return [R * Math.cos(lat) * Math.cos(a), R * Math.sin(lat) - 0.14, R * Math.cos(lat) * Math.sin(a)]
  }
  const lon = (Math.floor(spread(i, 0.754878) * 12) / 12) * Math.PI
  return [R * Math.cos(a) * Math.cos(lon), R * Math.sin(a) - 0.14, R * Math.cos(a) * Math.sin(lon)]
}

/** A wheel: grooves around the tyre, a rim and its spokes. */
function wheel(i: number): Point {
  const a = spread(i, 0.618034) * Math.PI * 2
  const part = i % 10
  if (part < 6) {
    const b = (Math.floor(spread(i, 0.754878) * 16) / 16) * Math.PI * 2
    const r = 0.74 + 0.19 * Math.cos(b)
    return [r * Math.cos(a), r * Math.sin(a) - 0.14, 0.32 * Math.sin(b)]
  }
  if (part < 8) return [0.54 * Math.cos(a), 0.54 * Math.sin(a) - 0.14, part === 6 ? 0.26 : -0.26]
  const spoke = (Math.floor(spread(i, 0.618034) * 10) / 10) * Math.PI * 2
  const r = 0.07 + spread(i, 0.754878) * 0.47
  return [r * Math.cos(spoke), r * Math.sin(spoke) - 0.14, 0.2]
}

const vertex = `
attribute vec3 a, b, c, d;
attribute float seed;
uniform vec4 mixing;
uniform vec2 turn;
uniform float time, size, burst;
varying float depth;
void main() {
  vec3 p = a * mixing.x + b * mixing.y + c * mixing.z + d * mixing.w;
  float s = seed * 6.2831;
  p += burst * vec3(sin(s * 7.0), cos(s * 11.0), sin(s * 13.0)) * (0.25 + 0.55 * seed);
  p += 0.0035 * vec3(sin(time + s), cos(time * 0.9 + s), sin(time * 1.1 + s));
  float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = sin(turn.y);
  p = vec3(cy * p.x + sy * p.z, p.y, cy * p.z - sy * p.x);
  p = vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
  float w = 3.6 - p.z;
  depth = clamp((p.z + 1.3) / 2.6, 0.0, 1.0);
  gl_Position = vec4(p.xy * 2.35, 0.0, w);
  gl_PointSize = size * (0.55 + 0.75 * depth) * 3.6 / w;
}`

const fragment = `
precision mediump float;
uniform vec3 near, far;
varying float depth;
void main() {
  gl_FragColor = vec4(mix(far, near, smoothstep(0.35, 0.95, depth)), 1.0) * (0.22 + 0.78 * depth);
}`

export function HeroObject() {
  const holder = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [shape, setShape] = useState(0)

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
    const count = small ? 3400 : 7200
    const stride = 13
    const data = new Float32Array(count * stride)
    for (let i = 0; i < count; i++) {
      data.set([...pyramid(i, count), ...book(i), ...globe(i), ...wheel(i), spread(i, 0.569841)], i * stride)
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

    const at = (name: string) => gl.getUniformLocation(program, name)
    const uniform = { mixing: at("mixing"), turn: at("turn"), time: at("time"), size: at("size"), burst: at("burst") }
    gl.uniform3f(at("near"), 0.79, 1, 0.12)
    gl.uniform3f(at("far"), 0.6, 0.61, 0.54)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    const pointer = { x: 0, y: 0 }
    const eased = { x: 0, y: 0 }
    let clock = 0
    let last = 0
    let frame = 0
    let current = 0

    const draw = () => {
      const cycle = clock % (names.length * HOLD)
      const from = Math.floor(cycle / HOLD)
      const into = Math.max(0, (cycle - from * HOLD - (HOLD - MORPH)) / MORPH)
      const t = into * into * (3 - 2 * into)
      const weights = [0, 0, 0, 0]
      weights[from] = 1 - t
      weights[(from + 1) % names.length] += t
      const showing = t > 0.5 ? (from + 1) % names.length : from
      if (showing !== current) setShape((current = showing))
      gl.uniform4fv(uniform.mixing, weights)
      gl.uniform2f(uniform.turn, 0.62 + Math.sin(clock * 0.00028) * 0.42 + eased.x * 0.5, 0.36 + eased.y * 0.25)
      gl.uniform1f(uniform.time, clock * 0.0012)
      gl.uniform1f(uniform.burst, Math.sin(Math.PI * t) * 0.34)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.POINTS, 0, count)
    }

    const loop = (now: number) => {
      // After a pause the clock carries on from where it stopped.
      clock += Math.min(now - last, 50)
      last = now
      eased.x += (pointer.x - eased.x) * 0.06
      eased.y += (pointer.y - eased.y) * 0.06
      draw()
      frame = requestAnimationFrame(loop)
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
      if (event.pointerType === "touch") return
      pointer.x = event.clientX / innerWidth - 0.5
      pointer.y = event.clientY / innerHeight - 0.5
    }
    addEventListener("pointermove", move, { passive: true })
    document.addEventListener("visibilitychange", run)

    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      screen.disconnect()
      removeEventListener("pointermove", move)
      document.removeEventListener("visibilitychange", run)
    }
  }, [])

  return (
    <div ref={holder} className={ready ? "object ready" : "object"} aria-hidden="true">
      <canvas />
      <p className="mono shape mut">
        <span className="acc">[0{shape + 1}]</span>
        {names[shape]}
      </p>
    </div>
  )
}
