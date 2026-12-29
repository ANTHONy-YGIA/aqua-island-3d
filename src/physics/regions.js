import { clamp, smooth } from '../utils/math.js'
import { immersion } from '../systems/Environment.js'
// Eje parametrizado por X. Las rampas arrancan en seco a ambos extremos.
export const west = 14,
  east = 86
export const tunnelZ = (x) =>
  2 + 4.3 * Math.sin(Math.PI * clamp((x - 30) / 40)) ** 2
export const tunnelY = (x) => {
  const d = Math.min(x - west, east - x)
  return 1.8 - 10.55 * smooth(0, 22, d) - 0.9 * smooth(23, 36, d)
}
export const widthAt = (x) => 2.32 + 1.08 * (1 - smooth(2, 6, Math.abs(x - 50)))
export const roofAt = (x, z) =>
  tunnelY(x) +
  1.45 +
  2.35 * Math.sqrt(Math.max(0, 1 - ((z - tunnelZ(x)) / widthAt(x)) ** 2))
export function inTube(p, pad = 0) {
  const { x, y, z } = p
  return (
    x >= west - pad &&
    x <= east + pad &&
    Math.abs(z - tunnelZ(x)) < widthAt(x) + pad &&
    y >= tunnelY(x) - 0.3 - pad &&
    y <= roofAt(x, z) + pad
  )
}
export const station = (p) =>
  Math.abs(p.x - 98) < 4.8 && Math.abs(p.z - 2) < 4 && p.y < 6.1 && p.y > 1.6
const house = (p) =>
  Math.abs(p.x - 8) < 1.93 &&
  Math.abs(p.z - 6.7) < 1.55 &&
  p.y > 1.8 &&
  p.y < 4.7
export const caveWidth = (z) =>
  2.8 + 1.55 * Math.sin(Math.PI * clamp((z - 27) / 17)) ** 2
export const caveX = (z) => -23 + 1.2 * Math.sin((z - 27) * 0.34)
export const caveFloor = (z) => -10.7 - 0.92 * Math.sin((z - 27) * 0.22)
export const insideCave = (p) =>
  p.z > 27 &&
  p.z < 44 &&
  Math.abs(p.x - caveX(p.z)) < caveWidth(p.z) &&
  p.y < caveFloor(p.z) + 5.3
export const wreck = (p) =>
  Math.abs(p.x - 27) < 3.5 && Math.abs(p.z - 42) < 9 && p.y < -7.8
export function region(p, waves, aboard = false, cut = false) {
  const h = waves.sample(p.x, p.z),
    { wet, depth } = immersion(h, p.y)
  let name = 'Exterior marítimo'
  const dry = aboard || inTube(p) || station(p) || house(p) || cut
  if (cut) name = 'Corte oceánico'
  else if (aboard) name = 'Interior de embarcación'
  else if (inTube(p))
    name = p.y < 0 ? 'Interior submarino seco' : 'Interior seco'
  else if (station(p) || house(p)) name = 'Interior seco'
  else if (wet > 0.5)
    name = insideCave(p)
      ? 'Cueva submarina'
      : wreck(p)
        ? 'Pecio'
        : 'Océano abierto'
  else if (
    Math.hypot(p.x + 10, p.z + 8) < 30 ||
    Math.hypot(p.x - 102, p.z + 3) < 22
  )
    name = 'Exterior terrestre'
  return {
    name,
    depth: cut ? 0 : depth,
    wet: dry ? 0 : wet,
    tunnel: !cut && inTube(p),
    dry,
  }
}
