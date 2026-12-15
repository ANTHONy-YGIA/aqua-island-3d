import { noise, smooth } from '../../utils/math.js'
export const pathX = (z) => -3 + z * 0.52 + 1.15 * Math.sin(z * 0.5)
export function ground(x, z) {
  const r =
    Math.hypot(x * 0.84, z) +
    noise(x * 0.16, z * 0.16) * 2.15 +
    Math.sin(x * 0.48 + z * 0.28) * 0.62
  const detail =
    noise(x * 0.46, z * 0.46) * 0.46 + noise(x * 1.32, z * 1.32) * 0.14
  if (r > 20)
    return (
      -3 -
      4.6 * smooth(20, 26, r) -
      10 * smooth(31, 55, r) +
      noise(x * 0.23, z * 0.23) * 1.55 * smooth(20, 24, r) +
      detail
    )
  const hill = (a, b, s) => Math.exp(-((x - a) ** 2 + (z - b) ** 2) / s)
  let h =
    1.5 +
    4.45 * hill(-3, -1, 70) +
    2.9 * hill(8, -6, 34) +
    1.8 * hill(-12, -5, 28) +
    detail
  h += 3.2 * smooth(-6, -11, z) + noise(x * 0.18, z * 0.19) * 1.2
  h *= 1 - smooth(10, 15.8, r)
  h -= 3 * smooth(15, 20, r)
  return h + detail * 0.65
}
export const navigable = (x, z) =>
  Math.hypot(x, z) < 79 &&
  ground(x, z) < -1.25 &&
  !(Math.abs(x - 5) < 2.5 && z < 24 && z > 11)
export function zone(x, z) {
  if (ground(x, z) > -3) return 'Costa somera'
  if (ground(x, z) < -10) return 'Mar profundo'
  return x < -10
    ? 'Bosque de algas'
    : x > 11
      ? 'Jardín de roca'
      : 'Arrecife de coral'
}
