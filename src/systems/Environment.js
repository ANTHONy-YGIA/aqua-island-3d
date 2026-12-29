import { Vector3, Vector4 } from 'three'
import { tau, smooth, damp } from '../utils/math.js'
import { climates } from '../config/settings.js'
export const advanceHour = (h, dt, rate) => (h + (dt * rate) / 60) % 24
export const daylight = (h) =>
  smooth(-0.16, 0.24, Math.sin(((h - 6) * tau) / 24))
export const immersion = (level, y) => ({
  depth: Math.max(0, level - y),
  wet: smooth(-0.22, 0.32, level - y),
})
// Direcciones y longitudes de Isla del Molino. Cada vector transporta kx, kz, amplitud y fase temporal.
const spectrum = [
  [1, 0.15, 0.18, 11],
  [0.55, 0.82, 0.09, 5.5],
  [-0.35, 0.9, 0.045, 2.8],
]
export class Waves {
  bands = spectrum.map(() => new Vector4(0, 0, 0, 0))
  update(s, wind, dt) {
    spectrum.forEach(([x, z, a, len], i) => {
      const k = (tau * s.frequency) / len,
        angle = Math.atan2(z, x) + (s.direction * Math.PI) / 180
      const w = this.bands[i]
      w.set(
        k * Math.cos(angle),
        k * Math.sin(angle),
        a * (s.advancedWater === false ? 0 : s.height) * (0.26 + wind * 0.93),
        (w.w + dt * Math.sqrt(9.81 * k) * s.waveSpeed) % tau,
      )
    })
    // Cota de pendiente horizontal para asegurar que la superficie tenga inversa.
    const slope = this.bands.reduce((s, w) => s + w.z * Math.hypot(w.x, w.y), 0)
    this.chop = Math.min(0.65, 0.52 / Math.max(0.01, slope))
  }
  parametric(x, z, out, n) {
    let y = 0,
      xx = 1,
      zz = 1,
      xz = 0,
      yx = 0,
      yz = 0
    out.set(x, 0, z)
    for (const w of this.bands) {
      const p = x * w.x + z * w.y - w.w
      const a = w.z * Math.sin(p),
        d = w.z * Math.cos(p),
        q = this.chop / Math.hypot(w.x, w.y)
      y += a
      out.x += q * w.x * d
      out.z += q * w.y * d
      if (n) {
        xx -= q * w.x * w.x * a
        zz -= q * w.y * w.y * a
        xz -= q * w.x * w.y * a
        yx += w.x * d
        yz += w.y * d
      }
    }
    n?.set(yz * xz - zz * yx, zz * xx - xz * xz, xz * yx - yz * xx).normalize()
    out.y = y
    return out
  }
  point = new Vector3()
  sample(x, z, n) {
    let u = x,
      v = z
    for (let i = 0; i < 10; i++) {
      const p = this.parametric(u, v, this.point)
      const dx = x - p.x,
        dz = z - p.z
      u += dx
      v += dz
      if (Math.abs(dx) + Math.abs(dz) < 1e-10) break
    }
    return this.parametric(u, v, this.point, n).y
  }
}
export class Environment {
  time = 0
  moon = new Vector3()
  sun = new Vector3()
  waves = new Waves()
  flash = 0
  constructor(s) {
    this.s = s
    this.reset()
  }
  reset() {
    this.time = 0
    this.weather = [...climates[this.s.weather]]
    for (const w of this.waves.bands) w.w = 0
    this.update(0)
  }
  update(dt) {
    const s = this.s
    this.time += dt
    if (s.cycle) s.hour = advanceHour(s.hour, dt, s.rate)
    const a = ((s.hour - 6) * tau) / 24
    this.day = daylight(s.hour)
    this.sun
      .set(Math.cos(a) * 0.35, Math.sin(a), -0.85 + Math.sin(a) * 1.55)
      .normalize()
    this.moon
      .set(-0.65 - 0.39 * Math.cos(a), -Math.sin(a) * 0.101, -1)
      .normalize()
    const target = climates[s.weather]
    for (let i = 0; i < 4; i++)
      this.weather[i] = damp(this.weather[i], target[i], 1.25, dt)
    const [cloud, fog, base, rain] = this.weather
    this.cloud = cloud
    this.fog = fog
    this.rain = rain
    this.wind =
      base *
      s.wind *
      (1 + 0.1 * Math.sin(this.time * 0.7) + 0.08 * Math.sin(this.time * 1.9))
    this.waves.update(s, this.wind, dt)
    const strike = this.time % 7
    this.flash =
      rain > 0.87 && strike < 0.42 ? Math.exp(-10 * (strike % 0.21)) : 0
  }
}
