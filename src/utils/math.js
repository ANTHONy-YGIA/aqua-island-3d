export const tau = Math.PI * 2
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const mix = (a, b, t) => a + (b - a) * t
export const ease = (t) => t * t * (3 - 2 * t)
export const smooth = (a, b, x) => ease(clamp((x - a) / (b - a)))
export const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt))
export function random(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return mix(a, b, seed / 4294967296)
  }
}
function hash(x, z) {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    a = ease(x - i),
    b = ease(z - j)
  return (
    mix(
      mix(hash(i, j), hash(i + 1, j), a),
      mix(hash(i, j + 1), hash(i + 1, j + 1), a),
      b,
    ) - 0.5
  )
}
