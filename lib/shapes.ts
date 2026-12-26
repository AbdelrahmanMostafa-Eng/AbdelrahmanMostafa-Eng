import type { Point, Shape } from "./sand"

// The shapes that the sand takes. The lines come first and carry the shape; the fine sand fills the space between them.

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

const surface = {
  /** The lower a step is, the more sand it holds. */
  pyramid(u: number, v: number): Point {
    const level = Math.floor((1 - Math.sqrt(u)) * STEPS)
    const half = (0.98 * (STEPS - level)) / STEPS
    const part = (Math.sqrt(u) * STEPS * 7) % 1
    const inset = part < 0.5 ? 0 : (part - 0.5) * 2 * (0.98 / STEPS)
    const y = -0.52 + (level + Math.min(1, part * 2)) * (1.42 / STEPS)
    const side = Math.floor(v * 4)
    const reach = half - inset
    const w = ((v * 4 - side) * 2 - 1) * reach
    return [
      [w, y, reach],
      [reach, y, -w],
      [-w, y, -reach],
      [-reach, y, w],
    ][side] as Point
  },
  /** Anywhere on the two pages. */
  book(u: number, v: number): Point {
    const across = (u * 2 - 1) * 1.14
    const lift = Math.sin(Math.abs(across) * 2.5) * 0.24
    const down = (v - 0.5) * 1.5
    return [across, lift * 0.64 - down * 0.77 - 0.08, lift * 0.77 + down * 0.64]
  },
  globe(u: number, v: number): Point {
    const a = v * Math.PI * 2
    const height = u * 2 - 1
    const ring = R * Math.sqrt(1 - height * height)
    return [ring * Math.cos(a), R * height, ring * Math.sin(a)]
  },
  wheel(u: number, v: number): Point {
    const a = v * Math.PI * 2
    const b = u * Math.PI * 2
    const r = 0.78 + 0.2 * Math.cos(b)
    return [r * Math.cos(a), r * Math.sin(a), 0.33 * Math.sin(b)]
  },
}

export const shapes = {
  pyramid: { line: pyramid, dust: surface.pyramid },
  book: { line: book, dust: surface.book },
  globe: { line: globe, dust: surface.globe },
  wheel: { line: wheel, dust: surface.wheel },
}

/** The outlines in an SVG path that only uses M, H, V, L, Q and Z, moved by `dx` and `dy`. */
function trace(path: string, dx = 0, dy = 0) {
  const outlines: [number, number][][] = []
  let line: [number, number][] = []
  let x = 0
  let y = 0
  for (const [, letter, rest] of path.matchAll(/([MHVLQZ])([^MHVLQZ]*)/g)) {
    const n = (rest.match(/-?[\d.]+/g) ?? []).map(Number)
    const go = (toX: number, toY: number) => line.push([(x = toX) + dx, (y = toY) + dy])
    if (letter === "M") {
      outlines.push((line = []))
      go(n[0], n[1])
    } else if (letter === "H") n.forEach((to) => go(to, y))
    else if (letter === "V") n.forEach((to) => go(x, to))
    else if (letter === "L") for (let i = 0; i < n.length; i += 2) go(n[i], n[i + 1])
    else if (letter === "Q")
      for (let i = 0; i < n.length; i += 4) {
        const [ax, ay] = [x, y]
        for (let k = 1; k <= 5; k++) {
          const t = k / 5
          const s = 1 - t
          go(s * s * ax + 2 * s * t * n[i] + t * t * n[i + 2], s * s * ay + 2 * s * t * n[i + 1] + t * t * n[i + 3])
        }
      }
    else line.push(line[0])
  }
  return outlines
}

/** A flat drawing with some depth: its outlines in front and at the back, and sand on the edges in between. */
function relief(
  outlines: [number, number][][],
  depth: number,
  fill?: (u: number, v: number) => [number, number],
): Shape {
  const all = outlines.flat()
  const [left, right] = [Math.min(...all.map((p) => p[0])), Math.max(...all.map((p) => p[0]))]
  const [top, bottom] = [Math.min(...all.map((p) => p[1])), Math.max(...all.map((p) => p[1]))]
  const scale = 1.9 / Math.max(right - left, bottom - top)
  const place = (x: number, y: number, z: number): Point => [
    (x - (left + right) / 2) * scale,
    ((top + bottom) / 2 - y) * scale,
    z * depth,
  ]
  const pieces = outlines.flatMap((line) =>
    line.slice(1).map((to, i) => ({ from: line[i], to, size: Math.hypot(to[0] - line[i][0], to[1] - line[i][1]) })),
  )
  const length = pieces.reduce((sum, piece) => sum + piece.size, 0)
  /** The place at a share of the whole length. */
  const at = (share: number) => {
    let left = share * length
    const piece = pieces.find(({ size }) => (left -= size) <= 0) ?? pieces[pieces.length - 1]
    const t = piece.size ? 1 + left / piece.size : 0
    return [piece.from[0] + (piece.to[0] - piece.from[0]) * t, piece.from[1] + (piece.to[1] - piece.from[1]) * t]
  }
  return {
    // Two of three grains are in front, so the drawing is easy to read.
    line(i, n) {
      const [x, y] = at((i + 0.5) / n)
      return place(x, y, i % 3 === 2 ? -1 : 1)
    },
    dust(u, v) {
      const [x, y] = fill ? fill(u, v) : at(u)
      return place(x, y, fill ? 1 : v * 2 - 1)
    },
  }
}

const box = (x: number, y: number, w: number, h: number): [number, number][] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
  [x, y],
]

/** The logo of each main project, as it is drawn on its own site. */
export const logos: Record<string, () => Shape> = {
  pharaohs: () =>
    relief(
      [
        ...trace(
          "M0 689V0H1280V689H866V587H1180V102H100V587H414V689ZM19 670H395V607H80V82H1200V607H885V670H1260V19H19Z",
        ),
        ...trace(
          "M194 283Q187 262 159 240Q131 218 90 199Q49 180 0 168V115Q49 102 90 84Q131 65 159 43Q187 21 194 0H224Q248 46 294 71Q341 96 402 96Q414 96 448 92Q482 88 531 82Q580 75 636 68Q698 59 769 49Q840 39 907 32Q974 25 1025 26Q1124 27 1176 54Q1228 82 1228 141Q1228 200 1176 228Q1124 256 1025 257Q974 257 907 250Q840 244 769 234Q698 223 636 215Q580 207 531 201Q482 195 448 191Q414 187 402 187Q341 187 294 212Q248 237 224 283ZM216 256Q228 237 252 216Q275 196 312 182Q350 167 402 167Q415 167 450 171Q486 175 536 182Q585 188 639 196Q712 205 787 215Q862 225 925 232Q988 238 1025 238Q1107 237 1158 214Q1208 191 1208 141Q1208 91 1158 68Q1107 46 1025 45Q988 45 925 52Q862 58 787 68Q712 77 639 87Q585 94 536 101Q486 108 450 112Q415 116 402 116Q350 116 312 102Q275 87 252 66Q228 45 216 27Q208 55 204 83Q199 111 199 141Q199 172 204 200Q208 227 216 256ZM193 244Q180 193 180 141Q180 90 193 39Q168 65 122 89Q75 113 19 129V154Q75 170 122 194Q168 218 193 244Z",
          26,
          799,
        ),
      ],
      0.17,
    ),
  diarist: () =>
    relief(
      [box(5, 5, 22, 22), box(9, 9, 14, 3), box(9, 15, 9, 3), box(9, 21, 5, 2)],
      0.2,
      // The page is full of sand; what is written on it is left out.
      (u, v) => {
        const [x, y] = [5 + u * 22, 5 + v * 22]
        const written = (left: number, top: number, w: number, h: number) =>
          x > left && x < left + w && y > top && y < top + h
        return written(9, 9, 14, 3) || written(9, 15, 9, 3) || written(9, 21, 5, 2) ? [5 + u * 22, 5] : [x, y]
      },
    ),
}
