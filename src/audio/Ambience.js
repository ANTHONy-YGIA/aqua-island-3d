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
      this.channels = [260, 750, 4400, 120, 67].map((f, i) => {
        const src = ctx.createBufferSource(),
          filter = ctx.createBiquadFilter(),
          gain = ctx.createGain()
        src.buffer = b
        src.loop = true
        filter.type = i === 2 ? 'highpass' : 'lowpass'
        filter.frequency.value = f
        gain.gain.value = 0
        src.connect(filter).connect(gain).connect(master)
        src.start()
        return gain.gain
      })
      this.chirpAt = 0
    }
    await this.ctx.resume()
  }
  update(w) {
    if (!this.ctx) return
    const { wet, s, env: e } = w,
      now = this.ctx.currentTime
    this.master.gain.setTargetAtTime(
      s.muted || s.paused ? 0 : s.volume,
      now,
      0.12,
    )
    const land = 1 - wet
    const gains = [
      land * (0.36 + 0.2 * Math.sin(e.time * 1.4)),
      land * e.wind * 0.27,
      land * e.rain * 0.13,
      wet * 0.75,
      (e.flash * 3 + Math.abs(w.fleet.speed) * 0.08) * land,
    ]
    this.channels.forEach((g, i) =>
      g.setTargetAtTime(gains[i], now, i === 4 ? 0.23 : 0.095),
    )
    if (
      now > this.chirpAt &&
      !s.muted &&
      !s.paused &&
      (wet > 0.6 || (e.day > 0.5 && e.rain < 0.2))
    ) {
      this.chirpAt = now + (wet > 0.6 ? 0.32 : 4) + Math.random()
      const o = this.ctx.createOscillator(),
        g = this.ctx.createGain()
      const f = wet > 0.6 ? 400 + Math.random() * 500 : 1760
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
