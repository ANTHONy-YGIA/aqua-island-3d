import { defaults, modes, profiles } from '../config/settings.js'
import { Graphics, initialQuality } from './Graphics.js'
import { World } from './World.js'
import { Input, Interaction } from '../controllers/Input.js'
import { Explorer } from '../controllers/Explorer.js'
import { Hud } from '../ui/Hud.js'
import { Debug } from './Debug.js'
import { Ambience } from '../audio/Ambience.js'
class Bus extends EventTarget {
  on(k, fn) {
    this.addEventListener(k, (e) => fn(e.detail))
  }
  emit(k, detail) {
    this.dispatchEvent(new CustomEvent(k, { detail }))
  }
}
export class Application {
  bus = new Bus()
  life = new AbortController()
  audio = new Ambience()
  s = defaults(initialQuality())
  last = 0
  ms = 16
  adaptAt = 0
  async start(load) {
    const { s, bus } = this,
      canvas = document.querySelector('#sea'),
      signal = this.life.signal
    const gfx = (this.gfx = new Graphics(canvas))
    await load(12, 'Trazando la costa')
    const w = (this.world = new World(gfx.scene, s))
    await w.init(load)
    this.input = new Input(canvas, bus, signal)
    this.ex = new Explorer(w, this.input.keys)
    this.pick = new Interaction(w.scene)
    this.debug = new Debug(w)
    const h = (this.hud = new Hud(s, bus, this.input.keys, signal))
    this.resize = () => gfx.resize(w, this.ex.camera)
    window.addEventListener('resize', this.resize, { signal })
    this.resize()
    bus.on('mode', (m) => this.mode(m))
    bus.on('setting', (k) => this.setting(k))
    bus.on('action', (a) => this.action(a))
    bus.on('drag', (a) => this.ex.drag(...a))
    bus.on('zoom', (a) => this.ex.zoom(a))
    bus.on('lock', () => {
      if (['A pie', 'Libre', 'Buceo'].includes(this.ex.mode))
        canvas.requestPointerLock()?.catch(() => {})
    })
    bus.on('pick', (p) => {
      const hit = this.pick.pick(p, this.ex.camera)
      this.debug.select(hit)
      h.inspect(hit)
    })
    bus.on('key', (k) => {
      const a = {
        KeyP: 'pause',
        KeyL: 'torch',
        KeyG: 'go-tunel',
        KeyB: 'go-puerto',
        KeyK: 'ship',
        KeyJ: 'helm',
        KeyN: 'dock',
        KeyM: 'map',
        KeyI: 'go-isla',
        KeyC: 'go-cueva',
        KeyO: 'go-pecio',
        KeyZ: 'aerial',
        KeyT: 'Técnico',
        KeyH: 'hide',
        KeyR: 'reset',
        KeyF: 'feed',
        Escape: 'close',
        KeyV: 'deck',
        KeyX: 'cut',
      }[k]
      if (a) this.action(a)
      if (/^Digit[1-6]$/.test(k)) this.mode(modes[+k[5] - 1])
    })
    await load(91, 'Compilando shaders')
    this.frame(performance.now())
    h.hide(false)
    await load(100, 'Listo')
    document.querySelector('#loading').hidden = true
  }
  mode(m, f) {
    this.ex.switch(m, f)
    this.hud.mode(m)
  }
  setting(k) {
    const w = this.world
    if (k === 'fish' || k === 'schools') {
      if (this.ex.fish) this.mode('Buceo')
      this.hud.inspect(null)
      this.debug.select()
      w.school.populate()
    }
    if (k === 'quality') this.resize()
    if (k === 'trails' && !this.s.trails)
      for (const f of w.school.fish) f.history.length = 0
    if (k === 'muted' && !this.s.muted) this.audio.enable()
    this.debug.apply()
  }
  action(a) {
    const { s, world: w, hud: h, ex } = this
    const selected =
      this.debug.selected?.animal ||
      this.debug.selected?.fish ||
      w.school.fish[0]
    if (a.startsWith('go-')) {
      ex.visit(a.slice(3))
      h.mode(ex.mode)
      return
    }
    switch (a) {
      case 'aerial':
        this.mode('Orbital')
        ex.focus.set(44, 1, 0)
        ex.radius = 126
        ex.yaw = 0.03
        ex.pitch = 0.55
        break
      case 'torch':
        s.torch = !s.torch
        break
      case 'ship':
        w.fleet.large = true
        this.mode('Velero')
        break
      case 'sloop':
        w.fleet.large = false
        this.mode('Velero')
        break
      case 'helm':
        if (
          ex.aboard &&
          Math.hypot(ex.collision.deck.x, ex.collision.deck.z + 1.68) < 2.65
        ) {
          w.fleet.large = true
          this.mode('Velero')
        } else if (ex.mode === 'Velero' && w.fleet.large) {
          ex.board()
          h.mode('A pie')
        }
        break
      case 'dock':
        w.fleet.ship.dock()
        break
      case 'map':
        h.open(null)
        s.chart = !s.chart
        break
      case 'pause':
        s.paused = !s.paused
        break
      case 'rate': {
        const rates = [1, 2, 5, 10, 30, 60]
        s.rate = rates[(rates.indexOf(s.rate) + 1) % rates.length]
        s.cycle = true
        break
      }
      case 'audio':
        h.change('muted', !s.muted)
        break
      case 'photo':
        this.photo = true
        break
      case 'full':
        if (document.fullscreenElement) document.exitFullscreen()
        else document.documentElement.requestFullscreen()
        break
      case 'hide':
        h.hide()
        break
      case 'close':
        s.chart = false
        h.open(null)
        h.inspect(null)
        break
      case 'dismiss':
        h.inspect(null)
        break
      case 'deck':
        ex.deck = !ex.deck
        break
      case 'follow':
        this.mode('Seguimiento', selected)
        break
      case 'cut':
        this.mode('Corte')
        break
      case 'school':
        this.mode('Cardumen', selected)
        break
      case 'feed':
        w.school.feed(ex.camera)
        if (w.wet < 0.5) this.mode('Buceo')
        break
      case 'reset':
        Object.assign(s, defaults(initialQuality()))
        w.school.crumbs.visible = false
        w.school.foodTime = 0
        w.fleet.reset()
        w.hourBeforeTour = null
        w.env.reset()
        w.land.rotor.rotation.z = 0
        w.accumulator = 0
        this.input.keys.clear()
        this.setting('fish')
        this.mode('Orbital')
        this.resize()
        break
      default: {
        const pane = ['settings', 'time'].includes(a) ? 'Entorno' : a
        h.open(h.panel === pane ? null : pane)
      }
    }
    h.sync()
  }
  frame = (now) => {
    const real = this.last ? Math.max(0, (now - this.last) * 0.001) : 0,
      dt = Math.min(real, 0.12)
    this.last = now
    const { world: w, gfx, ex, s } = this
    if (real > 0) this.ms += 0.09 * (real * 1000 - this.ms)
    w.update(s.paused ? 0 : dt, dt, ex, gfx.ratio)
    this.audio.update(w, ex.camera)
    this.debug.update(ex.camera)
    gfx.draw(w, ex.camera)
    if (this.photo) {
      gfx.capture()
      this.photo = false
    }
    this.hud.update(
      w,
      ex,
      this.hud.panel === 'Técnico'
        ? this.debug.stats(gfx.renderer, ex.camera, this.ms)
        : '',
    )
    if (s.adaptive && now - this.adaptAt > 5200) {
      this.adaptAt = now
      const a = Object.keys(profiles),
        idx = a.indexOf(s.quality)
      const next = a[idx + (this.ms > 26 ? -1 : this.ms < 15 ? 1 : 0)]
      if (next && next !== s.quality) this.hud.change('quality', next)
    }
    this.frameId = requestAnimationFrame(this.frame)
  }
  dispose() {
    cancelAnimationFrame(this.frameId)
    this.life.abort()
    this.audio.dispose()
    this.world.benthos.dispose()
    this.world.mat.textures.dispose()
    this.world.ocean.dispose()
    this.debug.basic.dispose()
    this.debug.compare.dispose()
    this.gfx.dispose()
  }
}
