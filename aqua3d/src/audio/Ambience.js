export class Ambience {
  async enable() {
    if (!this.ctx) {
      const ctx = (this.ctx = new AudioContext()),
        master = (this.master = ctx.createGain())
      master.gain.value = 0
      master.connect(ctx.destination)
      const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
      const samples = b.getChannelData(0)
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1
      this.channels = [
        260, 750, 4400, 120, 67, 1750, 320, 96, 150, 1950, 360,
      ].map((f, i) => {
        const src = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          gain = ctx.createGain()
        src.buffer = b
        src.loop = true
        filter.type = i >= 5 ? 'bandpass' : i === 2 ? 'highpass' : 'lowpass'
        filter.frequency.value = f
        gain.gain.value = 0
        src.connect(filter).connect(gain)
        if (i === 6 || i === 8) {
          const pan = ctx.createStereoPanner()
          gain.connect(pan).connect(master)
          if (i === 6) this.mill = pan.pan
          else this.ship = pan.pan
        } else gain.connect(master)
        src.start()
        return gain.gain
      })
      this.chirpAt = 0
    }
    await this.ctx.resume()
  }
  update(w, cam) {
    if (!this.ctx) return
    const { wet, s, env: e } = w,
      now = this.ctx.currentTime
    this.master.gain.setTargetAtTime(
      s.muted || s.paused ? 0 : s.volume,
      now,
      0.12,
    )
    const p = cam.position,
      boat = w.fleet.ship.root.position
    const { tunnel, dry, name } = w.region
    const cave = name === 'Cueva submarina'
    const ship = name === 'Interior de embarcación'
    const land = (1 - wet) * (dry ? 0.085 : 1)
    const dist = (x, z) => Math.hypot(p.x - x, p.z - z)
    const coast = Math.max(
      0,
      1 - Math.abs(Math.min(dist(-7, -4) - 19, dist(104, -4) - 21)) / 14,
    )
    const pan = (x, z) =>
      ((x - p.x) * cam.matrixWorld.elements[0] +
        (z - p.z) * cam.matrixWorld.elements[2]) /
      Math.max(1, dist(x, z))
    this.mill.setTargetAtTime(pan(-3, 0), now, 0.2)
    this.ship.setTargetAtTime(pan(boat.x, boat.z), now, 0.2)
    const nearMill = Math.max(0, 1 - dist(-3, 0) / 23)
    const hull = ship ? 1 : Math.max(0, 1 - dist(boat.x, boat.z) / 26) * land
    const gains = [
      land * (0.36 + 0.2 * Math.sin(e.time * 1.4)),
      land * e.wind * 0.27,
      land * e.rain * 0.13,
      wet * (cave ? 0.28 : 0.75),
      (e.flash * 3 + Math.abs(w.fleet.speed) * 0.08) * land,
      land * e.wind * 0.095 * nearMill,
      land *
        nearMill *
        e.wind *
        (0.18 + 0.32 * Math.pow(Math.sin(w.land.rotor.rotation.z * 2), 12)),
      tunnel ? 0.56 + 0.12 * Math.sin(e.time * 1.63) : dry ? 0.27 : 0,
      hull * (0.34 + 0.35 * Math.pow(Math.sin(e.time * 1.1), 8)),
      land * coast * (0.1 + 0.09 * Math.sin(e.time * 0.8)),
      cave ? 0.45 : 0,
    ]
    this.channels.forEach((g, i) =>
      g.setTargetAtTime(gains[i], now, i === 4 ? 0.23 : 0.095),
    )
    if (
      now > this.chirpAt &&
      !dry &&
      !s.muted &&
      !s.paused &&
      (wet > 0.6 || (e.day > 0.5 && e.rain < 0.2))
    ) {
      this.chirpAt = now + (wet > 0.6 ? 0.32 : 4) + Math.random()
      const o = this.ctx.createOscillator(),
        g = this.ctx.createGain()
      const f = cave ? 186 : wet > 0.6 ? 400 + Math.random() * 500 : 1760
      o.frequency.setValueAtTime(f, now)
      o.frequency.linearRampToValueAtTime(
        f * (wet > 0.6 ? 1.8 : 0.66),
        now + 0.16,
      )
      g.gain.setValueAtTime(0.027, now)
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.23)
      o.connect(g).connect(this.master)
      o.start(now)
      o.stop(now + 0.25)
    }
  }
  dispose() {
    this.ctx?.close()
  }
}
