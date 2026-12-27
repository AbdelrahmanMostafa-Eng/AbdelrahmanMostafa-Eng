// Grains of sand that turn from one shape into the next. Every grain is a small ball
// with its own size and colour. The light comes from one side, and the grains throw
// shadows on each other and on the ground: they are drawn once as the light sees them,
// and once as the reader does. The grains part around the cursor, are carried along by
// it and settle back; that is worked out here, and only while something moves. Nothing
// runs while the drawing is off screen.

export type Point = [number, number, number]
/** A place, the way the surface faces there, and how light the sand on it is, up to 1.6. Below zero the sand is loose, with nothing under it. */
export type Grain = [x: number, y: number, z: number, nx: number, ny: number, nz: number, tone: number]
/** Where grain `i` out of `n` belongs. */
export type Shape = (i: number, n: number) => Grain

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
/** When one shape turns into another, the last grains leave this much later than the first. */
const LATE = 0.4
/** How far the light and the shadows reach from the middle. */
const LIT = 1.9
const BRIGHT = 1.6

type Vector = [number, number, number]
const cross = (a: Vector, b: Vector): Vector => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const unit = (v: Vector) => v.map((n) => n / Math.hypot(...v)) as Vector
const glsl = (v: number | Vector) => (typeof v === "number" ? v.toFixed(4) : `vec3(${v.map((n) => n.toFixed(4))})`)
/** The light: from above and the left, and a little from the front. */
const SUN = unit([-0.56, 0.56, 0.62])
const SIDE = unit(cross([0, 1, 0], SUN))
const UP = cross(SUN, SIDE)

/** An even, repeatable number between 0 and 1 for every grain. */
const chance = (i: number) => {
  const n = Math.sin(i * 12.9898 + 4.1414) * 43758.5453
  return n - Math.floor(n)
}

/** Where a grain is at this moment. Both drawings need it. */
const placing = `
attribute vec3 a, b;
attribute vec4 na, nb, push;
attribute float seed;
uniform vec2 turn;
uniform float time, size, burst, part, wind;
float air, loose, lying;
vec4 facing;
vec3 turned(vec3 p) {
  float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = sin(turn.y);
  p = vec3(cy * p.x + sy * p.z, p.y, cy * p.z - sy * p.x);
  return vec3(p.x, cx * p.y - sx * p.z, sx * p.y + cx * p.z);
}
vec3 onLight(vec3 p) {
  return vec3(dot(p, ${glsl(SIDE)}), dot(p, ${glsl(UP)}), dot(p, ${glsl(SUN)})) / ${glsl(LIT)};
}
vec3 placed() {
  float own = smoothstep(0.0, 1.0, part * ${glsl(1 + LATE)} - seed * ${glsl(LATE)});
  float s = seed * 6.2831;
  vec3 p = mix(a, b, own);
  facing = vec4(mix(na.xyz, nb.xyz, own), mix(abs(na.w), abs(nb.w), own));
  loose = mix(step(na.w, 0.0), step(nb.w, 0.0), own);
  lying = loose * max(0.0, facing.y);
  p += burst * vec3(sin(s * 7.0), cos(s * 11.0), sin(s * 13.0)) * (0.25 + 0.55 * seed);
  p = turned(p);
  facing.xyz = normalize(turned(facing.xyz) + 0.0001);
  // The wind takes a few grains off the surface. They rise, drift away and are gone.
  air = 0.0;
  if (fract(seed * 57.31) < wind) {
    air = fract(time * (0.05 + 0.05 * seed) + seed * 91.7);
    float far = air * air;
    p += far * vec3(0.85, 0.3 + 0.35 * sin(s * 5.0), 0.25 * cos(s * 9.0));
    p += air * 0.07 * vec3(sin(time * 0.7 + s + air * 9.0), cos(time * 0.9 + s * 3.0 + air * 7.0), 0.0);
  }
  return p + push.xyz;
}`

const vertex = `
${placing}
#ifdef SHADOWS
uniform sampler2D map;
float open(vec2 at, float depth) {
  return step(depth, dot(texture2D(map, at).rg, vec2(1.0, 1.0 / 255.0)));
}
#endif
uniform float blur, body;
varying vec3 way;
varying vec4 look;
void main() {
  vec3 p = placed();
  way = facing.xyz;
  p -= min(body, 1.0) * way * 0.02;
  float w = ${glsl(AWAY)} - p.z;
  // What faces away is only seen through a gap, and lies in the dark.
  float front = smoothstep(-0.3, 0.12, dot(way, normalize(vec3(-p.xy, w))));
  float sun = 1.0;
#ifdef SHADOWS
  vec3 l = onLight(p + way * 0.03) * 0.5 + 0.5;
  float depth = 1.0 - l.z - 0.006;
  float s = seed * 6.2831;
  vec2 one = vec2(cos(s), sin(s)) * blur, two = vec2(-one.y, one.x);
  sun = (open(l.xy, depth) + open(l.xy + one, depth) + open(l.xy - one, depth)
    + open(l.xy + two * 1.7, depth) + open(l.xy - two * 1.7, depth)) * 0.2;
#endif
  // Now and then a grain faces the light. The ones that are moving do it more.
  float glint = pow(max(0.0, sin(seed * 943.0 + turn.x * 14.0 + time * 0.5)), 90.0) * sun * front;
  float kind = fract(seed * 7.77);
  float tone = max(0.0, facing.w * ${glsl(BRIGHT)});
  look = vec4(
    tone * (0.72 + 0.56 * kind) * mix(0.22, 1.0, front),
    sun,
    clamp(glint + push.w * 0.6, 0.0, 1.0),
    clamp(tone * 9.0, 0.0, 1.0) * (1.0 - air) * smoothstep(0.0, 0.04, air + step(air, 0.0))
  );
  gl_Position = vec4(p.xy * ${glsl(ZOOM)}, (0.5 - p.z / 6.0 + min(body, 1.0) * 0.012) * w, w);
  // Nothing is cut off at the edge of the drawing.
  vec2 place = abs(gl_Position.xy) / w;
  look.w *= 1.0 - smoothstep(0.86, 1.0, max(place.x, place.y)) - lying * smoothstep(0.6, 1.0, length(place));
  look.w = max(look.w, 0.0);
  // Mostly fine grains, and a few coarse ones.
  gl_PointSize = size * (0.72 + 0.62 * kind * kind * kind + 0.5 * glint) * (1.0 - 0.35 * air) * ${glsl(AWAY)} / w;
  // Under the grains lies packed sand, which closes the surface.
  if (body > 0.0) {
    look.x *= 0.2;
    look.z = 0.0;
    look.w *= 1.0 - max(loose, step(0.001, air));
    // Dark places have fewer grains, so each one covers more. While the shape is apart, there is only air between them.
    float cover = (2.7 - 1.45 * smoothstep(0.1, 0.75, tone)) * (1.0 - 0.9 * clamp(burst * 4.0, 0.0, 1.0));
    gl_PointSize = look.w > 0.0 ? body * cover * (0.35 + 0.65 * max(0.0, dot(way, normalize(vec3(-p.xy, w))))) * ${glsl(AWAY)} / w : 0.0;
  }
}`

const fragment = `
precision mediump float;
uniform float bead;
varying vec3 way;
varying vec4 look;
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float round = dot(q, q);
  if (round > 1.0) discard;
  vec3 ball = vec3(q.x, -q.y, sqrt(1.0 - round));
  vec3 n = normalize(way * 1.3 + ball * bead);
  float day = max(dot(n, ${glsl(SUN)}), 0.0) * look.y;
  float rim = pow(1.0 - max(n.z, 0.0), 3.0) * max(0.0, 0.35 + 0.65 * n.x);
  float light = look.x * (0.13 + 0.05 * abs(n.y) + 1.25 * day + 0.28 * rim) + look.z * 0.8;
  vec3 color = mix(vec3(0.5, 0.62, 0.2), vec3(0.79, 1.0, 0.12), smoothstep(0.04, 0.5, light)) * min(light, 1.0);
  color = mix(color, vec3(0.95, 1.0, 0.74), clamp((light - 0.85) * 0.9, 0.0, 0.85));
  // Packed sand has no soft edge, or the page would shine through between the grains.
  float edge = look.w * (1.0 - bead * smoothstep(0.6, 1.0, round));
  gl_FragColor = vec4(color, 1.0) * edge;
}`

/** The same grains as the light sees them: only how far away the nearest one is. */
const shadowVertex = `
${placing}
varying float depth;
void main() {
  vec3 l = onLight(placed());
  depth = 0.5 - l.z * 0.5;
  // Grains in the air throw no shadow.
  gl_Position = air > 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(l.xy, -l.z, 1.0);
  gl_PointSize = size;
}`

const shadowFragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying float depth;
void main() {
  float d = clamp(depth, 0.0, 0.999) * 255.0;
  gl_FragColor = vec4(floor(d) / 255.0, fract(d), 0.0, 1.0);
}`

const NAMES = ["a", "na", "b", "nb", "seed", "push"]

/** Draws `count` grains that can take the given shapes. `wind` is the share that the wind carries away. */
export function createSand(canvas: HTMLCanvasElement, shapes: Shape[], count: number, wind = 0) {
  const wish: WebGLContextAttributes = { alpha: true, antialias: false, powerPreference: "low-power" }
  let gl = canvas.getContext("webgl", { ...wish, failIfMajorPerformanceCaveat: true })
  const card = !!gl
  if (!gl) {
    // Without a graphics card the processor has to draw, so there is less sand.
    gl = canvas.getContext("webgl", wish)
    count = Math.round(count * 0.3)
  }
  if (!gl) return null

  const build = (top: string, bottom: string) => {
    const program = gl.createProgram()
    for (const [type, source] of [
      [gl.VERTEX_SHADER, top],
      [gl.FRAGMENT_SHADER, bottom],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) return null
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    NAMES.forEach((name, i) => gl.bindAttribLocation(program, i, name))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
    const at = (name: string) => gl.getUniformLocation(program, name)
    const places = {
      turn: at("turn"),
      time: at("time"),
      size: at("size"),
      burst: at("burst"),
      part: at("part"),
      wind: at("wind"),
      blur: at("blur"),
      body: at("body"),
      bead: at("bead"),
    }
    return { program, places }
  }

  // The drawing from the light needs a picture that the grains can look things up in.
  const wide = count > 20000 ? 512 : 320
  const target = gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS) > 0 ? gl.createFramebuffer() : null
  let shadow = target && build(shadowVertex, shadowFragment)
  if (shadow) {
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, wide, wide, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    for (const [name, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
      [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, name, value)
    const depth = gl.createRenderbuffer()
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth)
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, wide, wide)
    gl.bindFramebuffer(gl.FRAMEBUFFER, target)
    const texture = gl.getParameter(gl.TEXTURE_BINDING_2D)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth)
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) shadow = null
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }
  const main = build((shadow ? "#define SHADOWS\n" : "") + vertex, fragment)
  if (!main) return null

  const buffer = (data: Float32Array, use: number) => {
    const made = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, made)
    gl.bufferData(gl.ARRAY_BUFFER, data, use)
    return made
  }
  const seeds = new Float32Array(count).map((_, i) => chance(i))
  // Every shape is worked out once: three numbers for the place, and four small ones for the way it faces and its tone.
  const forms = shapes.map((shape) => ({
    shape,
    data: new Float32Array(count * 4),
    done: 0,
    made: null as WebGLBuffer | null,
  }))
  /** Works on a shape until it has this many grains, or until the time is up. */
  const fill = (form: (typeof forms)[number], goal: number, until = Infinity) => {
    form.made ??= buffer(form.data, gl.STATIC_DRAW)
    if (form.done >= goal) return
    const small = new Int8Array(form.data.buffer)
    const first = form.done
    while (form.done < goal) {
      const i = form.done++
      const [x, y, z, nx, ny, nz, tone] = form.shape(i, count)
      form.data.set([x, y, z], i * 4)
      const light = (Math.min(Math.abs(tone), BRIGHT) / BRIGHT) * Math.sign(tone)
      small.set([nx * 127, ny * 127, nz * 127, light * 127], i * 16 + 12)
      if (i % 128 === 0 && performance.now() > until) break
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, form.made)
    gl.bufferSubData(gl.ARRAY_BUFFER, first * 16, form.data.subarray(first * 4, form.done * 4))
  }

  NAMES.forEach((_, i) => gl.enableVertexAttribArray(i))
  buffer(seeds, gl.STATIC_DRAW)
  gl.vertexAttribPointer(4, 1, gl.FLOAT, false, 0, 0)
  // How far every grain is pushed away, and how much light it catches.
  const push = new Float32Array(count * 4)
  const speed = new Float32Array(count * 3)
  const pushed = buffer(push, gl.DYNAMIC_DRAW)
  gl.vertexAttribPointer(5, 4, gl.FLOAT, false, 0, 0)

  /** Brings two shapes to the grains, the one they come from and the one they go to. */
  const bound = [-1, -1]
  const bind = (from: number, to: number) =>
    [from, to].forEach((index, k) => {
      const form = forms[index]
      fill(form, drawn)
      if (bound[k] === index) return
      bound[k] = index
      gl.bindBuffer(gl.ARRAY_BUFFER, form.made)
      gl.vertexAttribPointer(k * 2, 3, gl.FLOAT, false, 16, 0)
      gl.vertexAttribPointer(k * 2 + 1, 4, gl.BYTE, true, 16, 12)
    })

  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.enable(gl.DEPTH_TEST)
  gl.depthFunc(gl.LEQUAL)

  // The heavier hand that follows the cursor through the sand.
  const hand = { x: 0, y: 0, grip: 0 }
  let restless = false
  let grain = 1
  let drawn = count

  return {
    /** Whether a graphics card draws, so there is time for more. */
    card,

    /** The size of the drawing in pixels, and of a grain compared with the usual one. */
    resize(width: number, height: number, size = 1) {
      canvas.width = width
      canvas.height = height
      grain = (width / 620) * 2.6 * size
    },

    /** Draws only a share of the grains, a little larger, for a device that cannot keep up. */
    thin(share: number) {
      const before = drawn
      drawn = Math.round(count * share)
      // Grains that come back may have been left on their way.
      if (drawn > before) restless = true
    },

    draw({ from, to, t, turn, burst, clock }: Pose) {
      bind(from, to)
      const larger = (count / drawn) ** 0.4
      const passes = shadow ? [shadow, main] : [main]
      for (const pass of passes) {
        const first = pass === shadow
        gl.bindFramebuffer(gl.FRAMEBUFFER, first ? target : null)
        gl.viewport(0, 0, first ? wide : canvas.width, first ? wide : canvas.height)
        gl.useProgram(pass.program)
        gl.uniform2fv(pass.places.turn, turn)
        gl.uniform1f(pass.places.time, clock * 0.0012)
        gl.uniform1f(pass.places.burst, burst)
        gl.uniform1f(pass.places.part, t)
        gl.uniform1f(pass.places.wind, wind)
        // In the shadow the grains are large enough to close the surface.
        gl.uniform1f(pass.places.size, first ? (wide / 512) * 780 * drawn ** -0.5 : grain * larger)
        gl.uniform1f(pass.places.blur, 2.2 / wide)
        gl[first ? "disable" : "enable"](gl.BLEND)
        gl.clearColor(first ? 1 : 0, first ? 1 : 0, 0, first ? 1 : 0)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
        if (first) {
          gl.drawArrays(gl.POINTS, 0, drawn)
          continue
        }
        const packed = Math.round(drawn * 0.8)
        gl.uniform1f(main.places.body, canvas.width * 1.65 * packed ** -0.5)
        gl.uniform1f(main.places.bead, 0)
        gl.drawArrays(gl.POINTS, 0, packed)
        gl.uniform1f(main.places.body, 0)
        gl.uniform1f(main.places.bead, 1)
        gl.drawArrays(gl.POINTS, 0, drawn)
      }
      // The rest is worked out a little at a time, before it is needed.
      const next = [forms[from], ...forms].find((form) => form.done < count)
      if (next) fill(next, count, performance.now() + 2)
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

      bind(from, to)
      const one = forms[from].data
      const two = forms[to].data
      const [turnX, turnY] = turn
      const cy = Math.cos(turnX)
      const sy = Math.sin(turnX)
      const cx = Math.cos(turnY)
      const sx = Math.sin(turnY)
      const slow = Math.exp(-dt * 5.2)
      let most = 0
      for (let i = 0, j = 0, m = 0; i < drawn; i++, j += 4, m += 3) {
        const own = seeds[i]
        let px = one[j]
        let py = one[j + 1]
        let pz = one[j + 2]
        if (t > 0) {
          let k = Math.min(1, Math.max(0, t * (1 + LATE) - own * LATE))
          k *= k * (3 - 2 * k)
          px += (two[j] - px) * k
          py += (two[j + 1] - py) * k
          pz += (two[j + 2] - pz) * k
        }
        const rx = cy * px + sy * pz
        const rz = cy * pz - sy * px
        const scale = ZOOM / (AWAY - (sx * py + cx * rz))
        const dx = rx * scale - hand.x
        const dy = (cx * py - sx * rz) * scale - hand.y
        const square = dx * dx + dy * dy
        const touched = square < reach * reach
        // Most grains lie still, out of reach.
        if (!touched && push[j + 3] === 0) continue
        // Light grains hurry back, heavy ones take their time.
        let pull = 9 + 13 * own
        let toX = 0
        let toY = 0
        let toZ = 0
        if (touched) {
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
        if (!touched && moved + going < 0.0015) {
          push[j] = push[j + 1] = push[j + 2] = push[j + 3] = 0
          speed[m] = speed[m + 1] = speed[m + 2] = 0
          continue
        }
        push[j + 3] = Math.min(1, moved * 1.5 + going * 0.3)
        if (moved + going > most) most = moved + going
      }
      restless = near || most > 0
      if (!restless) hand.grip = 0
      gl.bindBuffer(gl.ARRAY_BUFFER, pushed)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, push)
    },
  }
}

/** The shares of the grains that can be drawn. */
const SHARES = [0.2, 0.35, 0.6, 1]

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
  // It starts with some of the grains. The others join while the device keeps up, and leave when it does not.
  let level = still ? SHARES.length - 1 : 1
  let top = SHARES.length - 1
  let share = SHARES[level]
  let pace = 16.7
  let climbed = false
  let falls = 0
  let frames = 0
  let spent = 0
  const watch = (took: number) => {
    // A long pause says nothing about the drawing.
    if (took < 200) {
      spent += took
      frames++
    }
    if (frames >= 20) {
      const usual = spent / frames
      frames = spent = 0
      pace = Math.max(16.7, Math.min(pace, usual))
      if (usual < pace * 1.14) {
        climbed = level < top
        if (climbed) level++
      } else if (usual > pace * 1.32) {
        if (climbed && ++falls > 1) top = level - 1
        climbed = false
        // A phone that saves power never draws faster, no matter how little sand there is.
        if (level) level--
        else pace = usual
      }
    }
    if (share === SHARES[level]) return
    share += (SHARES[level] - share) * 0.12
    if (Math.abs(SHARES[level] - share) < 0.004) share = SHARES[level]
    sand.thin(share)
  }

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
    watch(now - last)
    last = now
    step(passed)
    request = requestAnimationFrame(loop)
  }
  const start = () => {
    cancelAnimationFrame(request)
    if (!visible || document.hidden) return
    last = performance.now()
    frames = spent = 0
    if (still) step(0)
    else request = requestAnimationFrame(loop)
  }

  sand.thin(share)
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
