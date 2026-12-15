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
        a * s.height * (0.26 + wind * 0.93),
        (w.w + dt * Math.sqrt(9.81 * k) * s.waveSpeed) % tau,
      )
    })
  }
  sample(x, z, n) {
    let y = 0
    if (n) n.set(0, 1, 0)
    for (const w of this.bands) {
      const p = x * w.x + z * w.y - w.w
      y += w.z * Math.sin(p)
      if (n) {
        const d = w.z * Math.cos(p)
        n.x -= d * w.x
        n.z -= d * w.y
      }
    }
    n?.normalize()
    return y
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
