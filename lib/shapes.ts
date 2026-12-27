import type { Grain, Point, Shape } from "./sand"

// The shapes that the sand takes. Each one is a solid built from curved sheets, with
// the way every sheet faces, so that the light falls on it as it would on a real one.

const TAU = Math.PI * 2
const clamp = (t: number) => Math.min(1, Math.max(0, t))
const ease = (from: number, to: number, x: number) => {
  const t = clamp((x - from) / (to - from))
  return t * t * (3 - 2 * t)
}
const part = (x: number) => x - Math.floor(x)
/** A number between 0 and 1 that is always the same for the same place. */
const chance = (x: number, y = 0, z = 0) => part(Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453)

/** One sheet of a solid: where it lies, how much sand it takes and how light the sand on it is. */
type Sheet = {
  size: number
  at: (u: number, v: number) => Point
  tone?: (u: number, v: number) => number
  /** Loose sand lies on nothing, so there is no solid ground under it. */
  loose?: boolean
}

/** Spreads the grains over a number of sheets. The first ones alone already show the whole shape. */
function solid(sheets: Sheet[]): Shape {
  const all = sheets.reduce((sum, sheet) => sum + sheet.size, 0)
  const ends: number[] = []
  sheets.reduce((sum, sheet, i) => (ends[i] = sum + sheet.size / all), 0)
  const used = sheets.map(() => 0)
  return (i) => {
    if (i === 0) used.fill(0)
    const share = part(0.5 + i * 0.6180339887)
    const which = Math.max(0, ends.findIndex((end) => share < end))
    const sheet = sheets[which]
    // Evenly spread over each sheet, but never in rows.
    const k = used[which]++
    const loose = 0.35 / Math.sqrt(k + 9)
    const u = part(0.5 + k * 0.7548776662 + chance(i, 1) * loose)
    const v = part(0.5 + k * 0.5698402909 + chance(i, 2) * loose)
    const [x, y, z] = sheet.at(u, v)
    // Two short steps along the sheet tell which way it faces.
    const a = u < 0.5 ? 0.0004 : -0.0004
    const b = v < 0.5 ? 0.0004 : -0.0004
    const p = sheet.at(u + a, v)
    const q = sheet.at(u, v + b)
    const way = a * b > 0 ? -1 : 1
    const [px, py, pz] = [p[0] - x, p[1] - y, p[2] - z]
    const [qx, qy, qz] = [q[0] - x, q[1] - y, q[2] - z]
    const nx = (py * qz - pz * qy) * way
    const ny = (pz * qx - px * qz) * way
    const nz = (px * qy - py * qx) * way
    const long = Math.hypot(nx, ny, nz) || 1
    return [x, y, z, nx / long, ny / long, nz / long, (sheet.tone ? sheet.tone(u, v) : 0.8) * (sheet.loose ? -1 : 1)]
  }
}

/** Loose sand on the ground around a shape, up to `rim` from the middle. It gets thinner on the way out. */
function ground(size: number, level: number, inner: (a: number) => number, heap = 0.05, rim = 1.6): Sheet {
  return {
    size,
    at(u, v) {
      const a = -v * TAU
      const from = inner(a)
      const r = Math.sqrt(from * from + (rim * rim - from * from) * u ** 1.3)
      const x = Math.sin(a) * r
      const z = Math.cos(a) * r
      const waves = Math.sin(x * 21 + Math.sin(z * 5) * 1.4 + z * 7) * 0.007 * ease(0, 0.25, r - from)
      return [x, level + heap * Math.exp((from - r) * 9) + waves, z]
    },
    loose: true,
    tone: (u) => 0.7 * (1 - ease(0.3, 1, u)),
  }
}

const STEPS = 12
const RISE = 1.42 / STEPS
const BASE = -0.52

/** Which side of the pyramid `v` is on, and how far along. The two that the reader sees get most of the sand. */
const SIDES = [0, 0.44, 0.51, 0.56, 1]
function along(v: number): [side: number, share: number] {
  const side = v < SIDES[1] ? 0 : v < SIDES[2] ? 1 : v < SIDES[3] ? 2 : 3
  return [side, (v - SIDES[side]) / (SIDES[side + 1] - SIDES[side])]
}

/** A place on a square ring: `v` walks around it once, starting in front. */
function square(v: number, half: number, y: number): Point {
  const [side, share] = along(v)
  const w = (share * 2 - 1) * half
  return side === 0 ? [w, y, half] : side === 1 ? [half, y, -w] : side === 2 ? [-w, y, -half] : [-half, y, w]
}

/** A stepped pyramid of weathered blocks, on a bank of sand, with a smooth stone on top. */
function pyramid(): Shape {
  const sheets: Sheet[] = []
  for (let level = 0; level < STEPS - 1; level++) {
    const half = (0.98 * (STEPS - level)) / STEPS
    const next = (0.98 * (STEPS - level - 1)) / STEPS
    const foot = BASE + level * RISE
    // Every row has its own blocks, and none of them sits exactly like its neighbour.
    const stones = Math.max(3, Math.round(half * 11))
    const stone = (v: number) => {
      const [side, share] = along(v)
      const at = share * stones + (level % 2) * 0.5
      const which = Math.floor(at) + side * 40
      const gap = Math.min(part(at), 1 - part(at)) * ((half * 2) / stones)
      return { own: chance(which, level), gap }
    }
    sheets.push(
      {
        size: 8 * half * RISE * 1.25 + 0.03,
        at: (u, v) => {
          const { own, gap } = stone(v)
          const round = 0.012 * ease(0.82, 1, u) + 0.01 * (1 - ease(0, 0.014, gap))
          return square(v, half - round - own * 0.012, foot + u * RISE)
        },
        tone: (u, v) => {
          const { own, gap } = stone(v)
          return (0.62 + own * 0.3) * (0.35 + 0.65 * ease(0, 0.014, gap)) * (0.6 + 0.4 * ease(0, 0.4, u)) + 0.3 * ease(0.9, 1, u)
        },
      },
      {
        size: 4 * (half * half - next * next) * 1.1 + 0.02,
        at: (u, v) => square(v, half - 0.012 + (next - half) * u, foot + RISE),
        tone: (u, v) => (0.8 + stone(v).own * 0.2) * (1 - 0.45 * ease(0.6, 1, u)),
      },
    )
  }
  const top = 0.98 / STEPS
  sheets.push(
    {
      size: 0.16,
      at: (u, v) => square(v, top * 1.1 * (1 - u), BASE + (STEPS - 1) * RISE + u * RISE * 1.5),
      tone: () => 1.3,
    },
    ground(1.7, BASE - 0.02, (a) => 0.97 / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))), 0.07, 1.75),
  )
  return solid(sheets)
}

/** An open book, leaning back. The words are set in light sand on darker pages. */
function book(): Shape {
  const WIDE = 1.12
  const TALL = 1.5
  // `x` across, `down` the page, `high` above the cover. Leaning by about 50 degrees turns the pages to the reader.
  const place = (x: number, down: number, high: number): Point => [
    x,
    high * 0.64 - down * 0.77 - 0.06,
    high * 0.77 + down * 0.64,
  ]
  const lift = (x: number) => Math.sin(Math.min(1, Math.abs(x) / WIDE) ** 0.72 * 2.75) * 0.21 + 0.03
  const COVER = -0.05
  const ROWS = 13
  // A heading on the left page, then paragraphs whose last lines end early.
  const words: { side: number; row: number; from: number; to: number; tall: number }[] = []
  for (const side of [-1, 1])
    for (let row = 0; row < ROWS; row++) {
      const heading = side < 0 && row === 0
      if (side < 0 && row === 1) continue
      const end = heading ? 0.5 : row % 5 === 4 ? 0.3 + chance(row, side) * 0.35 : 0.97
      for (let x = 0, i = 0; x < end; i++) {
        const long = (heading ? 0.16 : 0.05) + chance(i, row, side) * 0.1
        words.push({ side, row, from: x, to: Math.min(x + long, end), tall: heading ? 0.5 : 0.3 })
        x += long + 0.022
      }
    }
  const written = words.reduce((sum, word) => sum + (word.to - word.from) * word.tall, 0)
  const page = (side: number): Sheet => ({
    size: 2,
    at: (u, v) => place(side * u * WIDE, (side > 0 ? v - 0.5 : 0.5 - v) * TALL, lift(u * WIDE)),
    tone: (u) => 0.26 + 0.24 * ease(0, 0.24, u),
  })
  const ink: Sheet = {
    size: 1.5,
    at(u, v) {
      let left = u * written
      const word = words.find((w) => (left -= (w.to - w.from) * w.tall) < 0) ?? words[words.length - 1]
      const x = word.to + left / word.tall
      // Both pages are read from left to right.
      const across = word.side > 0 ? 0.13 + x * 0.76 : -0.89 + x * 0.76
      const down = 0.1 + ((word.row + 0.5 + (v - 0.5) * word.tall) * 0.8) / ROWS
      return place(across * WIDE, (down - 0.5) * TALL, lift(across * WIDE) + 0.006)
    },
    tone: () => 1.35,
  }
  const pressed = (depth: number) => 0.3 + 0.5 * part(depth * 7)
  return solid([
    page(1),
    page(-1),
    ink,
    ...[1, -1].flatMap((side): Sheet[] => [
      {
        // The cut edges of the pages, outside, below and above.
        size: 0.3,
        at: (u, v) =>
          place(side * (WIDE + (1 - u) * 0.02), (0.5 - v) * TALL * side, COVER + 0.02 + u * (lift(WIDE) - COVER - 0.02)),
        tone: (u) => pressed(u),
      },
      ...[1, -1].map(
        (end): Sheet => ({
          size: 0.32,
          at: (u, v) => {
            const x = side * WIDE * (side * end > 0 ? v : 1 - v)
            return place(x, (end * TALL) / 2, COVER + 0.02 + u * (lift(x) - COVER - 0.02))
          },
          tone: (u) => pressed(u),
        }),
      ),
      {
        // The boards of the cover stand out a little all around.
        size: 0.16,
        at: (u, v) => place(side * (WIDE - 0.02 + u * 0.08), (v - 0.5) * (TALL + 0.12) * side, COVER),
        tone: () => 1.1,
      },
      {
        size: 0.14,
        at: (u, v) => place(side * (WIDE + 0.06), (v - 0.5) * (TALL + 0.12) * side, COVER - 0.03 + u * 0.03),
        tone: () => 1.15,
      },
      {
        size: 0.14,
        at: (u, v) =>
          place(side * (side > 0 ? v : 1 - v) * (WIDE + 0.06), (TALL + 0.12) / 2, COVER - 0.03 + u * 0.03),
        tone: () => 1.15,
      },
    ]),
    ground(1.3, -0.78, () => 0, 0),
  ])
}

/** Where there is land on Earth, one character per degree or so: lengths of sea and land in turn, from the north down. Natural Earth, public domain. */
const LAND =
  "zd2Di921LFPZ9P3f118r8R2p1Z1213M3g17b5M8l1UFZ27q416522342B3r1W17n25e4332F17A7q1X1441m22b457273252A9n1s23VDZ4B53221DLd1j26QPN8c31H149Ob1h24RPz38A14415232214LZ1h23Oc144E2y2G1335124914LX1g24D4215m1B6Y11s142E53133G11HX1g24C42t1351Dm1CVF653KEU12j17b161s2b1O4F3G2314554AD21Rg1FR4361-22822Cp1213471272558GPh1ND22B242j3Ci2164229ALl1R322P1p3611m29C8JJ1SL25111S1h3273n211A732AEFAQA3A5i461831f2244DDBI8PB3B2k4Jd252C7DBM1RB2z4Gf2824173H7n1C3-4Fe2G6N6m1C4e42329MH2q1G9N3m1D4b479R912Aj1H932b2D7y32454c14Gj1FA14w11A3267r3I4d1222Ig1FFu14E5511q3H6b12Pj1BGt14A3145r3I7Y12Tl17It13A2137q3I7Z2n13Mm1323A16v3J5Y212m13Nk14246d411D4e2k13Nk13272h4D2g2m11Np163f411D2g2a222p133i412v2y14144q1k422x211w166n1m421z2x16123o1k431z2y131w1c12C3r241z2_1y1V331B5q2Z3u122_1D3E994r261z2s1-1F342CC74q264w2s1-1C61143AD75k294y2r1-1C943945485i2A1_2o1X2A7253152O3a217B2-2o1X298261333N4Y22223C2_2m1Y29G1432N5W273C1W3l1Z28E2624N4X2124393X3k1c225AB162131r25465Y3j1c213DPq26348Z3h1c2IPq27136f3d1d2JOs295i3b1d2O62Cs292l321X1d2Q47313u281n312W1d2a4x311J2362d2w12e2y311GD2c2y12d2x331EE3Z2l12D3b2-321DF2Y2m12E412_1W412CG1X2o12F313y1X422Ap2o12F23Aq121_3139o2q12L9n132a48E114z1r13L9k151c489182y1s12KBH5G13k496493w1s13IFE5F31z21o1954E3s1r14HFC8D32n4925A14421o1s13GGBAC31r4De2t13DIABDD2h4Bd2u14AK9CEC2n49Z2v139M6IBB2o49Y2w126P6IBB2q47Y2x114S5IBC3r44Y2z1V5I227b52B4r1x162P4J136D121q43892111k1Y2P4I154B122u4221341Al1X2P311H161C1-431Jl1_1R121H2N3v412Jk1_1U2H2L5x4Kl1y1V2I2E262y4Ph1A5i1p13C4a5Pi11Dg1m1233A4a5Ry1c1o1222A5Z5Sz1a1q122277Z5Tx1a1s155991u4Ux1Y1u14692432s4X1v1Y1v145911C1o4a1s1X1x14572393o4b1r1Vy154723A315g4g1o1T-148234316Bd4i1m1SW23E111CB61-3k1l1RX22W1833_3k1l1RZ22UA71y3j1m1Qa26P9c4i1m1Qh2122111131B11332b4i1m1Rq21M3a4g1n1Ro7f1p1Rb31i4d1p1S81n2651i4c1q1S72m2662i4b1p1T72h231763i4a1p1S64h2B54k4Y1p1S46g2E35k4X1p1Q66e2Om4Uq1P75f2Om4Ur1M95e2Rk4Ur1M95b2VF1z3Tt1L85Z2Y1G1y3Su1M75Y2b1h4Px1M84Y2b1g4Oz1L93Y2d1f4N_1In2d1e4MW2Im2e1e4N_1In2d1e4MX2Go2e1d4LZ2Eq2c1d4MZ2Eq2c1d4Lb2Cs2b1d4Kc2Bt2A8Ie4Jd29u29BHe4If22_23G11Ee4GZ6DM1n3Gb6AO1l3Hb6AP1k3Ge6212S3j3Bi73j3Cj72j39o63O211k3An63N3n38p61N3n39f73o38g74o38h72p39-A9_A8f41t66YB692tA6ZB6aB6bB1fw21fM2aB4o36i1464812136y43n3C41HW2o43h3RAd2g49_262U7o2X4AZ252A2i15v2x3716o121i24Z3t25P137m1u5Z21IJ335Cj1w5s1N11Ad1k1s5m1n2k1t5n1j2g1W6c1q2g1a6X124l2S68h6V2Be2Q8814_5q1g28568G-5j1w2Nh6k1-24x6h1YABDJdA1"

/** One bit for every square degree. */
function earth() {
  const map = new Uint8Array(360 * 180)
  let at = 0
  let land = 0
  let length = 0
  let scale = 1
  for (const letter of LAND) {
    const n = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_".indexOf(letter)
    length += (n % 32) * scale
    scale *= 32
    if (n >= 32) continue
    if (land) map.fill(1, at, at + length)
    at += length
    land = 1 - land
    length = 0
    scale = 1
  }
  return map
}

/** The Earth: land stands out in light sand, the sea is dark, with a fine net of latitudes and longitudes. */
function globe(): Shape {
  const R = 0.92
  const map = earth()
  // Egypt and Arabia face the reader.
  const FACE = 1.05
  /** How much land there is around a place, from 0 to 1. */
  const land = (lon: number, lat: number) => {
    const x = lon * 360 - 0.5
    const y = lat * 180 - 0.5
    const [left, top] = [Math.floor(x), Math.floor(y)]
    const spot = (i: number, j: number) => map[Math.min(179, Math.max(0, j)) * 360 + ((i + 360) % 360)]
    const [a, b] = [x - left, y - top]
    return (
      (spot(left, top) * (1 - a) + spot(left + 1, top) * a) * (1 - b) +
      (spot(left, top + 1) * (1 - a) + spot(left + 1, top + 1) * a) * b
    )
  }
  const floor = solid([ground(1, -1, () => 0, 0, 1.5)])
  let k = 0
  return (i, n): Grain => {
    if (i % 9 === 8) return floor((i - 8) / 9, n / 9)
    let lon = 0
    let lat = 0
    let height = 0
    let found = 0
    if (i === 0) k = 0
    // Most grains look for land, so it is covered closely.
    do {
      const j = i % 3 > 0 ? k++ : i + 0.5
      lon = part(j * 0.7548776662 + chance(j) * 0.012)
      height = 1 - 2 * part(j * 0.5698402909 + chance(j, 5) * 0.012)
      lat = Math.acos(height) / Math.PI
      found = land(lon, lat)
      // The far side needs little sand.
    } while (i % 3 > 0 && (found < 0.5 || (Math.cos((lon - 0.5) * TAU - FACE + 0.5) < -0.5 && k % 8 > 0)))
    const solidLand = found > 0.5
    // Hills, and a shore that catches the light.
    const hills = Math.sin(lon * 151 + Math.sin(lat * 67) * 2) * Math.sin(lat * 97 + Math.sin(lon * 83) * 2)
    const r = R * (solidLand ? 1.016 + 0.006 * hills : 1)
    const ring = Math.sqrt(1 - height * height)
    const a = (lon - 0.5) * TAU - FACE
    const [x, y, z] = [ring * Math.sin(a), height, ring * Math.cos(a)]
    const net = Math.min(
      Math.abs(part(lon * 24 + 0.5) - 0.5) * (ring / 24) * 2,
      Math.abs(part(lat * 12 + 0.5) - 0.5) / 12,
    )
    const tone = solidLand
      ? 0.8 + 0.2 * hills + 0.35 * (1 - ease(0.5, 0.95, found))
      : 0.3 + 0.4 * (1 - ease(0.0015, 0.0045, net))
    const tilt = solidLand ? 0.16 * Math.cos(lon * 151) : 0
    return [x * r, y * r, z * r, x + tilt * Math.cos(a), y + tilt * hills, z - tilt * Math.sin(a), tone]
  }
}

/** A racing wheel: a grooved tyre with a bright line, ten spokes, and a brake behind them. */
function wheel(): Shape {
  const bend = (x: number, power: number) => Math.sign(x) * Math.abs(x) ** power
  /** A ring around the axle. `r` and `z` follow `u`. */
  const turned = (size: number, r: (u: number) => number, z: (u: number) => number, tone: Sheet["tone"]): Sheet => ({
    size,
    at: (u, v) => [r(u) * Math.cos(v * TAU), r(u) * Math.sin(v * TAU), z(u)],
    tone,
  })
  // The outline of the tyre: flat on the road, full at the sides.
  const tyreR = (u: number) => 0.79 + 0.19 * bend(Math.cos(u * TAU), 0.55)
  const tyreZ = (u: number) => 0.31 * bend(Math.sin(u * TAU), 0.7)
  // Equal steps along the outline. Most of the sand goes to the side that the reader sees.
  const PIECES = 240
  const long = [0]
  for (let i = 1; i <= PIECES; i++) {
    const [a, b] = [(i - 1) / PIECES - 0.12, i / PIECES - 0.12]
    const seen = i / PIECES < 0.62 ? 1 : 0.15
    long.push(long[i - 1] + Math.hypot(tyreR(b) - tyreR(a), tyreZ(b) - tyreZ(a)) * seen)
  }
  const front = (s: number) => {
    const goal = s * long[PIECES]
    let low = 0
    for (let step = 128; step; step >>= 1) if (low + step < PIECES && long[low + step] <= goal) low += step
    return (low + (goal - long[low]) / (long[low + 1] - long[low] || 1)) / PIECES - 0.12
  }
  const groove = (u: number, v: number) => {
    const z = tyreZ(u)
    if (Math.abs(z) > 0.27 || tyreR(u) < 0.9) return 0
    const round = Math.min(...[-0.13, 0, 0.13].map((at) => Math.abs(z - at)))
    const across = Math.abs(part(v * 54 + Math.abs(z) * 3.2) - 0.5)
    return Math.max(1 - ease(0.012, 0.022, round), Math.abs(z) > 0.14 ? 1 - ease(0.07, 0.13, across) : 0)
  }
  const sheets: Sheet[] = [
    {
      size: 3.6,
      at: (s, v) => {
        const u = front(s)
        const r = tyreR(u) - 0.025 * groove(u, v)
        return [r * Math.cos(v * TAU), r * Math.sin(v * TAU), tyreZ(u)]
      },
      tone: (s, v) => {
        const u = front(s)
        const [r, z] = [tyreR(u), tyreZ(u)]
        const line = z > 0.2 && r > 0.8 && r < 0.835 ? 1 : 0
        const ribs = z > 0.2 && r < 0.93 ? 0.06 * Math.sin(r * 260) : 0
        return line ? 1.45 : 0.6 + ribs - 0.45 * groove(u, v)
      },
    },
    // The rim: a bright lip, and the barrel behind it.
    turned(0.32, (u) => 0.61 - 0.05 * u, (u) => 0.25 + 0.03 * Math.sin(u * Math.PI), () => 1.2),
    turned(0.9, () => 0.56, (u) => 0.25 - u * 0.5, (u) => 0.55 - 0.3 * u),
    // The brake, with drilled holes.
    turned(0.6, (u) => 0.47 - 0.25 * u, () => -0.02, (u, v) => {
      const row = Math.floor(u * 4)
      const hole = Math.hypot((part(u * 4) - 0.5) * 0.062, (part(v * 30 + row * 0.33) - 0.5) * (0.47 - 0.25 * u) * 0.21)
      return hole < 0.011 ? 0.05 : 0.5
    }),
    // The hub.
    turned(0.09, (u) => 0.13 * (1 - u), (u) => 0.17 + 0.025 * ease(0, 0.4, u), (u, v) => {
      const r = 0.13 * (1 - u)
      const nut = Math.hypot(r - 0.088, (part(v * 5) - 0.5) * r * 1.26)
      return nut < 0.017 ? 1.5 : r < 0.045 ? 1.3 : 0.7
    }),
    turned(0.09, () => 0.13, (u) => 0.17 - 0.16 * u, () => 0.5),
    {
      // The caliper holds the brake on one side.
      size: 0.2,
      at: (u, v) => {
        const a = 0.35 + v * 0.95
        const b = u * Math.PI
        return [
          (0.42 + 0.075 * Math.cos(b)) * Math.cos(a),
          (0.42 + 0.075 * Math.cos(b)) * Math.sin(a),
          0.07 * bend(Math.sin(b), 0.4),
        ]
      },
      tone: () => 1.35,
    },
  ]
  // Ten spokes that bend inwards on the way to the hub.
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU + 0.31
    const place = (r: number, side: number, z: number): Point => [
      r * Math.cos(a) - side * Math.sin(a),
      r * Math.sin(a) + side * Math.cos(a),
      z,
    ]
    const face = (r: number) => 0.17 + 0.09 * ((r - 0.1) / 0.47) ** 1.6
    const half = (r: number) => 0.038 - 0.01 * ((r - 0.1) / 0.47)
    const r = (u: number) => 0.1 + u * 0.47
    sheets.push({
      size: 0.08,
      at: (u, v) => place(r(u), (1 - v * 2) * half(r(u)), face(r(u))),
      tone: () => 1.2,
    })
    for (const side of [1, -1])
      sheets.push({
        size: 0.055,
        at: (u, v) => place(r(u), side * half(r(u)), face(r(u)) - (side > 0 ? 1 - v : v) * 0.09),
        tone: () => 0.6,
      })
  }
  sheets.push(ground(1.2, -1, () => 0, 0, 1.6))
  return solid(sheets)
}

export const shapes = { pyramid, book, globe, wheel }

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
  let step = 0
  return (i, n) => {
    // Seven of nine grains lie on the lines, evenly spaced. They are not laid in a row, so that the first ones show the whole drawing.
    const lines = Math.floor(n / 9) * 7 + Math.min(n % 9, 7)
    if (i % 9 < 7) {
      const k = ((Math.floor(i / 9) * 7 + (i % 9)) * (step ||= stride(lines))) % lines
      const [x, y] = at((k + 0.5) / lines)
      // Two of three grains are in front, so the drawing is easy to read.
      return [...place(x, y, k % 3 === 2 ? -1 : 1), 0, 0, 1, -1]
    }
    const k = Math.floor(i / 9) * 2 + (i % 9) - 7
    const [u, v] = [part(k * 0.7548777), part(k * 0.5698403)]
    const [x, y] = fill ? fill(u, v) : at(u)
    return [...place(x, y, fill ? 1 : v * 2 - 1), 0, 0, 1, -0.5]
  }
}

/** A step that visits all of `n` places once, far apart from each other. */
function stride(n: number) {
  const share = (a: number, b: number): number => (b ? share(b, a % b) : a)
  let step = Math.round(n * 0.618034)
  while (share(step, n) > 1) step++
  return step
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
