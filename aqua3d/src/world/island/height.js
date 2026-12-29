import { lookouts } from '../../config/places.js'
import { noise, smooth, mix, clamp } from '../../utils/math.js'
import {
  caveFloor,
  caveX,
  tunnelY,
  tunnelZ,
  widthAt,
} from '../../physics/regions.js'
export const pathX = (z) => -3 + z * 0.52 + 1.15 * Math.sin(z * 0.5)
export const islets = [
  [-59, 14, 10, 7],
  [-48, -56, 15, 14],
  [46, -47, 12, 13],
  [131, 40, 10, 6],
  [61, 61, 8, 4],
  [133, -43, 13, 12],
]
function shelf(x, z) {
  const r =
    Math.hypot(x * 0.84, z) +
    noise(x * 0.16, z * 0.16) * 2.15 +
    Math.sin(x * 0.48 + z * 0.28) * 0.62
  const hill = (a, b, s) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / s)
  let h =
    1.5 +
    4.45 * hill(-3, -1, 70) +
    2.9 * hill(8, -6, 34) +
    1.8 * hill(-12, -5, 28) +
    noise(x * 0.18, z * 0.19) * 1.2
  return (
    h * (1 - smooth(10, 15.8, r)) -
    3 * smooth(15, 20, r) -
    4.6 * smooth(20, 26, r) -
    9.5 * smooth(31, 55, r)
  )
}
export function ground(x, z) {
  const n = noise(x * 0.12, z * 0.12),
    grain = noise(x * 0.48, z * 0.48) * 0.41 + noise(x * 1.45, z * 1.45) * 0.105
  const rough = n * 3.6 + noise(x * 0.29, z * 0.29) * 1.1
  let h = shelf(x, z)
  const ridge = Math.hypot((x + 17) * 0.94, (z + 16) * 1.02) + rough
  const hill = Math.hypot(x - 104, (z + 4) * 0.91) + rough
  const crag = (d, k) =>
    (1 - smooth(5, 18, d)) * (k + rough * 1.21) +
    1.95 * (1 - smooth(17, 24, d)) -
    3 * smooth(22, 28, d) -
    15 * smooth(26, 39, d)
  h = Math.max(
    h,
    crag(ridge, 12),
    crag(hill, 8),
    crag(Math.hypot(x - 114, z + 14) + rough, 12),
  )
  for (const [cx, cz, r, k] of islets) {
    const d = (Math.hypot(x - cx, (z - cz) * 1.23) + rough * 1.64) / r
    if (d < 2.3)
      h = Math.max(
        h,
        (k + rough) * (1 - smooth(0.23, 1, d)) - 18 * smooth(1, 2.18, d),
      )
  }
  if (x > 30 && x < 96 && z > 15) {
    const canyon = Math.abs(z - 32 - 5 * Math.sin(x * 0.18))
    h -= smooth(32, 50, x) * smooth(95, 72, x) * (1 - smooth(2, 8, canyon)) * 8
  }
  h += grain + smooth(-5, -13, h) * rough * 0.74
  const blend = (weight, target) => {
    h = mix(h, target, clamp(weight))
  }
  // Garganta del canal, plataformas de los dos accesos y plataforma de la estación.
  if (x > 5 && x < 106 && Math.abs(z) < 19) {
    const d = Math.abs(z - tunnelZ(x))
    const apron =
      (1 - smooth(3.7, 6, d)) *
      Math.max(
        1 - smooth(3, 7, Math.abs(x - 12)),
        1 - smooth(7, 11, Math.abs(x - 93)),
      )
    blend(apron, 1.8)
    if (x >= 14 && x <= 86)
      blend(
        (1 - smooth(widthAt(x) + 0.45, 6.45, d)) *
          smooth(0, 1, Math.min(x - 14, 86 - x)),
        Math.min(h, tunnelY(x) - 0.56),
      )
    blend(
      (1 - smooth(5, 8, Math.abs(x - 98))) *
        (1 - smooth(4.4, 7, Math.abs(z - 2))),
      1.8,
    )
  }
  blend(
    (1 - smooth(2.2, 3.2, Math.abs(x - 8))) *
      (1 - smooth(1.74, 2.92, Math.abs(z - 6.7))),
    1.84,
  )
  if (x < -12 && z > 22 && z < 50)
    blend(
      (1 - smooth(5, 9, Math.abs(x - caveX(z)))) *
        smooth(22, 27, z) *
        smooth(50, 44, z),
      caveFloor(z),
    )
  blend(
    (1 - smooth(4, 9, Math.abs(x - 27))) *
      (1 - smooth(9, 15, Math.abs(z - 42))),
    -12.4 + grain * 0.6,
  )
  blend(
    (1 - smooth(2, 5, Math.abs(x + 23))) *
      smooth(-11, -7, z) *
      smooth(5, -1, z),
    1.05 + 0.06 * z,
  )
  if (x > 99 && x < 110)
    blend(
      (1 - smooth(2, 5, Math.abs(x - 104))) *
        smooth(-3, 1, z) *
        smooth(14, 10, z),
      1.8,
    )
  if (x > 95 && x < 120)
    blend(
      (1 - smooth(2, 5, Math.abs(x - 104))) * smooth(8, 14, z),
      1.15 - 5 * smooth(15, 24, z),
    )
  if (x > 103 && x < 120)
    blend(
      (1 - smooth(3.7, 7, Math.abs(x - 111))) * smooth(15, 19, z),
      Math.min(h, -3.5),
    )
  for (const [a, b, height] of lookouts)
    if (Math.abs(x - a) < 7 && Math.abs(z - b) < 7)
      blend(
        1 - smooth(2.6, 6, Math.max(Math.abs(x - a), Math.abs(z - b))),
        height - 0.32,
      )
  return h
}
export function onPath(x, z) {
  return (
    lookouts.some(([a, b]) => Math.abs(x - a) < 3.6 && Math.abs(z - b) < 4.4) ||
    (Math.abs(x - 8) < 2.6 && Math.abs(z - 7.3) < 2.9) ||
    (z >= 0 && z < 13 && Math.abs(x - pathX(z)) < 1.62) ||
    (x >= 1 && x < 18 && Math.abs(z - 2) < 2.4) ||
    (x > 83 && x < 106 && Math.abs(z - 2) < 4.6) ||
    (Math.abs(x - 104) < 2.8 && z > 2) ||
    (x < -19 && x > -27 && z > -10)
  )
}
export const navigable = (x, z) =>
  x > -79 &&
  x < 155 &&
  Math.abs(z) < 79 &&
  ground(x, z) < -1.25 &&
  !(Math.abs(x - 5) < 2.5 && z < 24 && z > 11) &&
  !(Math.abs(x - 104) < 2.5 && z < 28 && z > 11) &&
  !(Math.abs(z - 2) < 4.1 && (Math.abs(x - 21) < 9 || Math.abs(x - 79) < 9))
export function zone(x, z) {
  if (ground(x, z) > -3) return 'Costa somera'
  if (ground(x, z) < -10) return 'Mar profundo'
  return x < -10
    ? 'Bosque de algas'
    : x > 11 && x < 85
      ? 'Jardín de roca'
      : 'Arrecife de coral'
}
