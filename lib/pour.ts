import { grainPaths, knot } from "./knot"

/** When the first word lands, and the time between two words, in milliseconds. */
export const WAIT = 680
export const stepOf = (words: number) => Math.min(38, 1700 / words)

/**
 * The question turns to sand, the sand ties itself into a knot, and the knot runs along
 * the lines and leaves every word behind. The words themselves appear with CSS on the
 * same clock, so the answer is complete even where this never runs.
 */
export function pour(turn: HTMLElement) {
  const canvas = turn.querySelector("canvas")
  const pen = canvas?.getContext("2d")
  if (!canvas || !pen || matchMedia("(prefers-reduced-motion: reduce)").matches) return

  const box = turn.getBoundingClientRect()
  const place = (element: Element) => {
    const { left, top, width, height } = element.getBoundingClientRect()
    return { x: left - box.left, y: top - box.top, w: width, h: height }
  }
  const words = [...turn.querySelectorAll(".w")].map(place)
  if (!words.length) return
  const you = turn.querySelector(".you")
  const source = you ? place(you) : { x: 0, y: 0, w: box.width, h: 2 }
  const step = stepOf(words.length)
  const color = getComputedStyle(turn).getPropertyValue("--acc")

  const grains = words.flatMap((word, i) =>
    Array.from({ length: Math.max(3, Math.min(9, Math.round(word.w / 7))) }, () => ({
      x: source.x + Math.random() * source.w,
      y: source.y + Math.random() * source.h,
      vx: 0,
      vy: 0,
      toX: word.x + Math.random() * word.w,
      toY: word.y + word.h * (0.25 + Math.random() * 0.5),
      leaves: (you ? 160 : 0) + Math.random() * 240,
      lands: WAIT + i * step,
      own: Math.random(),
    })),
  )

  const ratio = Math.min(devicePixelRatio, 2)
  canvas.width = box.width * ratio
  canvas.height = box.height * ratio
  pen.scale(ratio, ratio)

  const end = WAIT + words.length * step + 750
  const tip = { x: words[0].x + 18, y: words[0].y + 16 }
  let start = 0
  let last = 0
  let frame = requestAnimationFrame(function loop(now) {
    start ||= now
    const t = now - start
    const dt = Math.min(now - (last || now), 34) / 1000
    last = now

    // The knot waits at the first line, then keeps just ahead of the words.
    const at = (t - WAIT) / step
    if (at > 0) {
      const word = words[Math.min(words.length - 1, Math.floor(at) + 2)]
      const follow = 1 - Math.exp(-dt * 20)
      tip.x += (word.x + word.w / 2 - tip.x) * follow
      tip.y += (word.y + word.h / 2 - tip.y) * follow
    }
    const size = 18 - 8 * Math.min(1, Math.max(0, at / words.length))

    pen.clearRect(0, 0, box.width, box.height)
    const paths = grainPaths()
    const fading = grainPaths()
    grains.forEach((grain, i) => {
      if (t < grain.leaves) return
      const landing = t > grain.lands - 130
      const [kx, ky, near] = knot(i / grains.length, t * 0.0042)
      const x = landing ? grain.toX : tip.x + kx * size
      const y = landing ? grain.toY : tip.y + ky * size
      const pull = landing ? 520 : 110 + 260 * grain.own
      const slow = Math.exp(-dt * Math.sqrt(pull) * 1.6)
      grain.vx = (grain.vx + (x - grain.x) * pull * dt) * slow
      grain.vy = (grain.vy + (y - grain.y) * pull * dt) * slow
      grain.x += grain.vx * dt
      grain.y += grain.vy * dt
      // A grain that has landed sinks into its word.
      const left = 1 - (t - grain.lands - 60) / 420
      if (left > 0) (left < 0.6 ? fading : paths).add(grain.x, grain.y, near, Math.min(1, left + 0.25))
    })
    paths.fill(pen, color)
    fading.fill(pen, color, 0.5)

    if (t < end) frame = requestAnimationFrame(loop)
    else canvas.width = 0
  })
  return () => cancelAnimationFrame(frame)
}
