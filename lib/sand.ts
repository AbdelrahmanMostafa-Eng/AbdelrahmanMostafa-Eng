// Grains of sand that turn from one shape into the next. Every shape is uploaded
// once and the graphics card does the blending. The grains part around the cursor,
// are carried along by it and settle back; that is worked out here, and only while
// something moves. Nothing runs while the drawing is off screen.

export type Point = [number, number, number]
export type Shape = {
  /** The place of grain `i` out of `n`, on the lines that carry the shape. */
  line: (i: number, n: number) => Point
  /** A grain of fine sand between the lines. `u` and `v` are between 0 and 1. */
  dust: (u: number, v: number) => Point
}

/** One moment: how far the first shape has turned into the second, and how it is seen. */
export type Pose = {
  from: number
  to: number
  t: number
  /** Angles, sideways and up. */
  turn: [number, number]
  /** How far the grains fly apart. */
  burst: number
  clock: number
  /** The cursor does not reach the grains. */
  calm?: boolean
}

/** The view: how strongly it is enlarged, and how far away the reader is. */
const ZOOM = 2.35
const AWAY = 3.6
/** The cursor clears a hole this wide, and the grains around it make room up to `REACH`. */
const HOLE = 0.14
const REACH = 0.44
const STRIDE = 13

/** An even, repeatable spread of numbers between 0 and 1. */
const spread = (i: number, step: number) => (i * step) % 1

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

/** Draws up to four shapes with `lines` grains on their lines and the rest, up to `count`, in between. */
export function createSand(canvas: HTMLCanvasElement, shapes: Shape[], lines: number, count: number) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, powerPreference: "low-power" })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const four = [0, 1, 2, 3].map((i) => shapes[Math.min(i, shapes.length - 1)])
  const data = new Float32Array(count * STRIDE)
  for (let i = 0; i < count; i++) {
    const u = spread(i, 0.7548777)
    const v = spread(i, 0.5698403)
    const spots = four.map((shape) => (i < lines ? shape.line(i, lines) : shape.dust(u, v)))
    // One more than the seed marks the fine sand.
    data.set([...spots.flat(), spread(i, 0.618034) * 0.999 + (i < lines ? 0 : 1)], i * STRIDE)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  ;["a", "b", "c", "d", "seed"].forEach((name, i) => {
    const place = gl.getAttribLocation(program, name)
    gl.enableVertexAttribArray(place)
    gl.vertexAttribPointer(place, name === "seed" ? 1 : 3, gl.FLOAT, false, STRIDE * 4, i * 12)
  })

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

  // The heavier hand that follows the cursor through the sand.
  const hand = { x: 0, y: 0, grip: 0 }
  let restless = false

  return {
    /** The size of the drawing in pixels, and of a grain compared with the usual one. */
    resize(width: number, height: number, grain = 1) {
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
      gl.uniform1f(uniform.size, (width / 620) * 2.6 * grain)
    },

    draw({ from, to, t, turn, burst, clock }: Pose) {
      const weights = [0, 0, 0, 0]
      weights[from] = 1 - t
      weights[to] += t
      gl.uniform4fv(uniform.mixing, weights)
      gl.uniform2fv(uniform.turn, turn)
      gl.uniform1f(uniform.time, clock * 0.0012)
      gl.uniform1f(uniform.burst, burst)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.POINTS, 0, count)
    },

    /** Moves the grains that the cursor touches, and lets the others settle. The place of the cursor runs from -1 to 1. */
    stir(passed: number, { from, to, t, turn }: Pose, cursor: { x: number; y: number } | null) {
      const dt = passed / 1000
      if (!dt) return
      const near = !!cursor && Math.abs(cursor.x) < 1.4 && Math.abs(cursor.y) < 1.4
      if (!near && !restless) return
      if (near && hand.grip < 0.01) {
        hand.x = cursor.x
        hand.y = cursor.y
      }
      const follow = 1 - Math.exp(-dt * 16)
      const goX = near ? (cursor.x - hand.x) * follow : 0
      const goY = near ? (cursor.y - hand.y) * follow : 0
      hand.x += goX
      hand.y += goY
      hand.grip += ((near ? 1 : 0) - hand.grip) * (1 - Math.exp(-dt * (near ? 8 : 5)))
      const vx = goX / dt
      const vy = goY / dt
      const reach = REACH + Math.min(0.14, Math.hypot(vx, vy) * 0.035)

      const [turnX, turnY] = turn
      const cy = Math.cos(turnX)
      const sy = Math.sin(turnX)
      const cx = Math.cos(turnY)
      const sx = Math.sin(turnY)
      const slow = Math.exp(-dt * 5.2)
      let most = 0
      for (let i = 0, k = 0, j = 0, m = 0; i < count; i++, k += STRIDE, j += 4, m += 3) {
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
    },
  }
}

export type Sand = NonNullable<ReturnType<typeof createSand>>

/**
 * Keeps a drawing going while `seen` is on the screen, and brings it the cursor.
 * `frame` works out the next moment, or returns nothing to skip one.
 */
export function run(
  box: HTMLElement,
  sand: Sand,
  frame: (passed: number, pointer: { x: number; y: number }) => Pose | null,
  { seen = box as Element, still = false, grain = 1, sharp = 1.75, onReady = () => {} } = {},
) {
  // The cursor from the middle of the window, and on the page.
  const pointer = { x: 0, y: 0 }
  const cursor = { x: 0, y: 0, here: false }
  let last = 0
  let request = 0
  let visible = false

  const step = (passed: number) => {
    const pose = frame(passed, pointer)
    if (!pose) return
    let near = null
    if (cursor.here && !pose.calm) {
      const place = box.getBoundingClientRect()
      near = {
        x: ((cursor.x - place.left) / place.width) * 2 - 1,
        y: 1 - ((cursor.y - place.top) / place.height) * 2,
      }
    }
    sand.stir(passed, pose, near)
    sand.draw(pose)
  }
  const loop = (now: number) => {
    // After a pause everything carries on from where it stopped.
    const passed = Math.max(0, Math.min(now - last, 50))
    last = now
    step(passed)
    request = requestAnimationFrame(loop)
  }
  const start = () => {
    cancelAnimationFrame(request)
    if (!visible || document.hidden) return
    last = performance.now()
    if (still) step(0)
    else request = requestAnimationFrame(loop)
  }

  const resize = new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio, sharp)
    sand.resize(Math.round(box.clientWidth * ratio), Math.round(box.clientHeight * ratio), grain)
    step(0)
    onReady()
  })
  resize.observe(box)
  const screen = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting
    start()
  })
  screen.observe(seen)

  const move = (event: PointerEvent) => {
    cursor.x = event.clientX
    cursor.y = event.clientY
    cursor.here = true
    if (event.pointerType === "touch") return
    pointer.x = event.clientX / innerWidth - 0.5
    pointer.y = event.clientY / innerHeight - 0.5
  }
  // A finger that is lifted, or a cursor that leaves the page, lets go of the sand.
  const leave = (event: PointerEvent) => {
    if (event.pointerType === "touch" || event.type === "pointerleave") cursor.here = false
  }
  const off = new AbortController()
  const quiet = { passive: true, signal: off.signal }
  if (still) addEventListener("scroll", () => visible && step(0), quiet)
  else {
    addEventListener("pointermove", move, quiet)
    addEventListener("pointerdown", move, quiet)
    addEventListener("pointerup", leave, quiet)
    addEventListener("pointercancel", leave, quiet)
    document.documentElement.addEventListener("pointerleave", leave, quiet)
  }
  document.addEventListener("visibilitychange", start, quiet)

  return {
    redraw: () => step(0),
    stop() {
      cancelAnimationFrame(request)
      resize.disconnect()
      screen.disconnect()
      off.abort()
    },
  }
}
