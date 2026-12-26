/** A trefoil knot that turns over while its grains run along it: x and y from -1 to 1, then the nearness from 0 to 1. */
export function knot(part: number, t: number): [number, number, number] {
  const a = part * Math.PI * 2 + t * 0.7
  let x = (Math.sin(a) + 2 * Math.sin(2 * a)) / 3
  let y = (Math.cos(a) - 2 * Math.cos(2 * a)) / 3
  let z = -Math.sin(3 * a) / 2
  const turn = t * 0.8
  const tip = Math.sin(t * 0.5) * 0.9
  ;[x, z] = [x * Math.cos(turn) + z * Math.sin(turn), z * Math.cos(turn) - x * Math.sin(turn)]
  ;[y, z] = [y * Math.cos(tip) - z * Math.sin(tip), y * Math.sin(tip) + z * Math.cos(tip)]
  return [x, y, z * 0.5 + 0.5]
}

/** Collects grains by nearness, so a whole frame is three fills. */
export function grainPaths() {
  const paths = [new Path2D(), new Path2D(), new Path2D()]
  return {
    add(x: number, y: number, near: number, scale = 1) {
      const size = (0.65 + near * 0.85) * scale
      const path = paths[near < 0.34 ? 0 : near < 0.67 ? 1 : 2]
      path.moveTo(x + size, y)
      path.arc(x, y, size, 0, Math.PI * 2)
    },
    fill(pen: CanvasRenderingContext2D, color: string, strength = 1) {
      pen.fillStyle = color
      paths.forEach((path, i) => {
        pen.globalAlpha = strength * [0.34, 0.64, 1][i]
        pen.fill(path)
      })
    },
  }
}
