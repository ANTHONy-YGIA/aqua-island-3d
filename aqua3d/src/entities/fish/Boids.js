import { V } from '../../geometries/kit.js'
import { ground } from '../../world/island/height.js'
import { clamp } from '../../utils/math.js'
import { inTube, roofAt, tunnelZ, widthAt } from '../../physics/regions.js'
export function avoidPredators(p, predators = [], out = V()) {
  out.set(0, 0, 0)
  for (const shark of predators) {
    const dist = p.distanceTo(shark.p)
    if (dist < 6.2)
      out.addScaledVector(
        diff.subVectors(p, shark.p).normalize(),
        8.2 * (1 - dist / 6.2),
      )
  }
  return out
}
const cell = 3.6,
  idx = (x, y, z) => x + 256 * y + 65536 * z
export class SpatialGrid {
  cells = new Map()
  insert(o) {
    const p = o.p || o,
      key = idx(
        Math.floor(p.x / cell),
        Math.floor(p.y / cell),
        Math.floor(p.z / cell),
      )
    if (!this.cells.has(key)) this.cells.set(key, [])
    this.cells.get(key).push(o)
  }
  rebuild(items) {
    for (const a of this.cells.values()) a.length = 0
    for (const o of items) this.insert(o)
  }
  near(p, out) {
    out.length = 0
    const x = Math.floor(p.x / cell),
      y = Math.floor(p.y / cell),
      z = Math.floor(p.z / cell)
    for (let i = x - 1; i <= x + 1; i++)
      for (let j = y - 1; j <= y + 1; j++)
        for (let k = z - 1; k <= z + 1; k++) {
          const c = this.cells.get(idx(i, j, k))
          if (c) for (const o of c) out.push(o)
        }
    return out
  }
}
const diff = V(),
  mean = V(),
  heading = V()
export function flock(f, near, out) {
  out.set(0, 0, 0)
  mean.set(0, 0, 0)
  heading.set(0, 0, 0)
  let n = 0
  for (const b of near) {
    if (b === f) continue
    const d = diff.subVectors(f.p, b.p).lengthSq()
    if (d < 0.95) out.addScaledVector(diff, 1.6 / (d + 0.013))
    if (b.school === f.school && d < 12) {
      mean.add(b.p)
      heading.add(b.v)
      n++
    }
  }
  if (f.rules) f.rules[0].copy(out)
  if (n) {
    out.addScaledVector(mean.multiplyScalar(1 / n).sub(f.p), 0.54)
    out.addScaledVector(heading.multiplyScalar(1 / n).sub(f.v), 0.88)
  }
  if (f.rules) {
    f.rules[1].copy(heading).multiplyScalar(n ? 0.88 : 0)
    f.rules[2].copy(mean).multiplyScalar(n ? 0.54 : 0)
  }
  return out
}
export function constrain(p, v) {
  if (inTube(p, 0.64)) {
    const center = tunnelZ(p.x),
      side = Math.sign(p.z - center) || 1
    if (p.y > roofAt(p.x, center) - 1.24) {
      p.y = roofAt(p.x, center) + 0.71
      v.y = Math.abs(v.y)
    } else {
      p.z = center + side * (widthAt(p.x) + 0.73)
      v.z = Math.abs(v.z) * side
    }
  }
  let y = ground(p.x, p.z)
  if (y > -1.6) {
    const normal = diff
      .set(
        ground(p.x - 0.3, p.z) - ground(p.x + 0.3, p.z),
        0,
        ground(p.x, p.z - 0.3) - ground(p.x, p.z + 0.3),
      )
      .normalize()
    p.addScaledVector(normal, 0.3)
    v.addScaledVector(normal, 1.1)
    y = ground(p.x, p.z)
  }
  if (p.y < y + 0.54) v.y = Math.abs(v.y) * 0.5
  if (p.y > -0.92) v.y = -Math.abs(v.y) * 0.5
  p.y = clamp(p.y, y + 0.54, -0.92)
}
const tmp = [],
  goal = V()
export function steer(
  f,
  grid,
  obstacles,
  cam,
  food,
  t,
  predators = [],
  schooling = true,
) {
  const { p, v, home, force } = f
  if (schooling) flock(f, grid.near(p, tmp), force)
  else {
    force.set(0, 0, 0)
    f.rules?.forEach((v) => v.setScalar(0))
  }
  force.add(avoidPredators(p, predators, f.escape))
  if (inTube(p, 1.7)) force.z += Math.sign(p.z - tunnelZ(p.x)) * 3.2
  const a = 0.32 * t + f.school * 2
  goal
    .copy(home)
    .add(
      diff.set(
        3.9 * Math.sin(a),
        0.77 * Math.sin(a * 1.91),
        1.18 * Math.cos(a),
      ),
    )
  force.addScaledVector(goal.sub(p), 0.25)
  force.y += (home.y - p.y) * 0.6 + 0.44 * Math.sin(a + f.id)
  force.x += 0.23 * Math.cos(t + f.id)
  for (const o of obstacles.near(p, tmp)) {
    if (p.y > o.y + o.h + 0.65) continue
    diff.subVectors(p, o)
    if (diff.length() < o.r + 0.81) force.addScaledVector(diff.normalize(), 4)
  }
  if (food && p.distanceToSquared(food) < 144)
    force.addScaledVector(diff.subVectors(food, p).normalize(), 4.7)
  if (p.distanceToSquared(cam) < 6.25)
    force.addScaledVector(diff.subVectors(p, cam).normalize(), 5.6)
  const next = ground(p.x + v.x, p.z + v.z)
  if (p.y < next + 1.14) {
    force.y += 3
    force.x -= v.x
    force.z -= v.z
  }
  force.clampLength(0, 4.8)
}
