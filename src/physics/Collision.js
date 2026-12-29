import { ground } from '../world/island/height.js'
import {
  inTube,
  tunnelY,
  tunnelZ,
  widthAt,
  caveFloor,
  caveWidth,
  caveX,
} from './regions.js'
import { beam } from '../entities/boats/Frigate.js'
import { V } from '../geometries/kit.js'
import { ports, lookouts } from '../config/places.js'
import { clamp, mix } from '../utils/math.js'

export function diveBlocked({ x, y, z }) {
  if (inTube({ x, y, z }, 0.29)) return true
  if (z >= 27 && z <= 44) {
    const span = caveWidth(z),
      dx = Math.abs(x - caveX(z))
    const dy = y - caveFloor(z)
    if (
      dx < span + 1.55 &&
      dy < 6.5 &&
      (dx > span - 0.36 ||
        dy > 1.4 + 3.7 * Math.sqrt(Math.max(0, 1 - (dx / span) ** 2)))
    )
      return true
  }
  const a = Math.abs(x - 27),
    b = Math.abs(z - 42)
  if (b <= 8.45 && a < 3.46 && y < -8) {
    if (a > 2.47 || (b > 7.6 && a > 1.26)) return true
    if (y > -9.13 && y < -8.38 && !(a < 1.32 && b < 2.6)) return true
  }
  return false
}
export function stationWall(x, z) {
  for (const [a, b] of lookouts) {
    const u = Math.abs(a - x),
      v = z - b
    if (
      (Math.abs(u - 2.45) < 0.24 && Math.abs(v) < 2.3) ||
      (Math.abs(v - 2) < 0.24 && u < 2.56)
    )
      return true
  }
  const a = Math.abs(x - 8),
    b = z - 6.7
  if (
    (Math.abs(a - 1.93) < 0.31 && Math.abs(b) < 1.77) ||
    (a < 2.19 &&
      (Math.abs(b + 1.5) < 0.32 || (Math.abs(b - 1.5) < 0.32 && a > 0.46)))
  )
    return true
  const dx = Math.abs(x - 98),
    dz = Math.abs(z - 2)
  return (
    (Math.abs(dx - 4.8) < 0.34 && dz > 1.05 && dz < 4.33) ||
    (Math.abs(dz - 4) < 0.34 && dx < 5.11)
  )
}
export function walkHeight(x, z) {
  let y = ground(x, z)
  for (const [a, b, h] of lookouts)
    if (Math.abs(x - a) < 2.5 && Math.abs(z - b) < 2.1) return h
  if (Math.abs(x - 8) <= 2 && Math.abs(z - 6.7) <= 1.6) return 1.97
  for (const [a, b] of ports)
    if (
      Math.abs(x - a + 7) < (z > b - 5.45 ? 2.63 : 1.34) &&
      z > 10.28 &&
      z < b - 2.78
    )
      y = Math.max(1.01, y)
  if (x >= 14 && x <= 86 && Math.abs(z - tunnelZ(x)) <= widthAt(x))
    return tunnelY(x) + 0.021
  if (x >= 93 && x <= 103 && Math.abs(z - 2) < 4.1) return 1.91
  if (Math.abs(z + 1) < 1.16 && x >= -32 && x <= -14)
    y = Math.max(y, 2.28 * clamp(Math.min(x + 32, -14 - x) / 3))
  return y
}
export function deckHeight(x, z, onRoof = false) {
  if (onRoof && z < -5 && z > -8.4 && Math.abs(x) < 2.19)
    return Math.hypot(x, z + 7) > 0.39 ? 4.88 : null
  if (x > 2.18 && x < 2.73 && z < -4.6 && z > -7.98)
    return 2.04 + clamp((-z - 4.6) / 3.1) * 2.65
  if (Math.abs(z) > 9.49 || Math.abs(x) > beam(z) - 0.34) return null
  if (
    Math.abs(x) < 0.36 &&
    (Math.abs(z - 0.24) < 0.45 ||
      Math.abs(z - 6.35) < 0.42 ||
      Math.abs(z + 1.68) < 0.32)
  )
    return null
  if (z < -4.86 && Math.abs(x) >= 2.18) return null
  if (z < -4.86 && Math.abs(x) < 2.18) {
    if (
      z < -7.98 ||
      Math.abs(x) > 1.7 ||
      (Math.abs(z + 5.16) < 0.35 && Math.abs(x) > 0.59)
    )
      return null
  }
  return 2.04
}
export class Collision {
  gravity = 0
  // La posición local es persistente. Solo se proyecta al marco global al terminar el paso.
  deck = null
  resolve(ex, p, next, walk, dt) {
    const { fleet, land } = ex.world,
      ship = fleet?.ship
    const dist = next.distanceTo(p),
      steps = Math.max(1, Math.ceil(dist / 0.16))
    const delta = next.clone().sub(p).divideScalar(steps)
    for (let k = 0; k < steps; k++) {
      if (this.deck) {
        const local = delta
          .clone()
          .applyQuaternion(ship.root.quaternion.clone().invert())
        const x = this.deck.x + local.x,
          z = this.deck.z + local.z
        if (ship.port >= 0 && x <= -2.66 && Math.abs(z + 4) < 0.63) {
          this.deck = null
          ex.aboard = false
          p.set(ports[ship.port][0] - 2.76, 3.66, ports[ship.port][1] - 4)
        } else {
          const y = deckHeight(x, z, this.deck.y > 6.14)
          if (y !== null && Math.abs(y + 1.65 - this.deck.y) < 0.42)
            this.deck.set(x, y + 1.65, z)
          p.copy(ship.root.localToWorld(this.deck.clone()))
        }
        continue
      }
      const x = clamp(p.x + delta.x, -85, 161)
      let z = clamp(p.z + delta.z, -85, 85)
      if (!walk) {
        const target = V(x, clamp(p.y + delta.y, ground(x, z) + 0.54, 100), z)
        if (ex.mode === 'Libre' || !diveBlocked(target)) p.copy(target)
        continue
      }
      if (ship?.port >= 0) {
        const [a, b] = ports[ship.port]
        if (x > a - 4.72 && x < a - 2.53 && Math.abs(z - b + 4) < 0.65) {
          if (x > a - 2.76) {
            this.deck = V(-2.56, 3.69, -4)
            ex.aboard = true
            p.copy(ship.root.localToWorld(this.deck.clone()))
          } else
            p.set(
              x,
              mix(
                2.67,
                ship.root.localToWorld(V(-2.72, 3.69, -4)).y,
                clamp((x - a + 4.62) / 1.9),
              ),
              z,
            )
          continue
        }
        if (
          p.x > a - 4.6 &&
          p.x < a - 2.5 &&
          Math.abs(p.z - b + 4) < 0.66 &&
          x > a - 4.6
        )
          continue
      }
      const tube = inTube(p, 0.05)
      if (tube) z += tunnelZ(x) - tunnelZ(p.x)
      const lateral = Math.abs(z - tunnelZ(x))
      if (x >= 14 && x <= 86 && lateral < widthAt(x) + 0.35) {
        if ((!tube && p.x >= 14 && p.x <= 86) || lateral > widthAt(x) - 0.57)
          continue
        if (Math.abs(x - 50) < 1.6 && lateral > 2.15) continue
      }
      if (
        stationWall(x, z) ||
        land.obstacles.some((o) => (x - o.x) ** 2 + (z - o.z) ** 2 < o.r ** 2)
      ) {
        this.gravity -= (9.81 * dt) / steps
        p.y = Math.max(
          walkHeight(p.x, p.z) + 1.65,
          p.y + (this.gravity * dt) / steps,
        )
        continue
      }
      const floor = walkHeight(x, z)
      if ((floor < -0.65 && !tube) || floor + 1.65 > p.y + 0.55) continue
      const target = floor + 1.65
      this.gravity = Math.max(-12, this.gravity - (9.81 * dt) / steps)
      const y =
        tube || target > p.y - 0.23
          ? target
          : Math.max(target, p.y + (this.gravity * dt) / steps)
      if (y === target) this.gravity = 0
      p.set(x, y, z)
    }
  }
}
