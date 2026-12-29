import { Chart } from './Chart.js'
import { icon } from './icons.js'
import { modes } from '../config/settings.js'
import { clock, sections, controls, tips } from './panels.js'
import { zone } from '../world/island/height.js'
const el = (id) => document.getElementById(id)
const btn = (a, i, t, txt = '') =>
  `<button data-action="${a}" title="${t}" aria-label="${t}">${icon(i)}${txt}</button>`
const update = (id, t) => {
  const n = el(id)
  if (n && n.textContent !== t) n.textContent = t
}
export class Hud {
  constructor(s, bus, keys, signal) {
    this.s = s
    this.bus = bus
    const h = el('hud')
    h.innerHTML = `<header>
   <div class="brand"><img src="./island.svg" alt=""><div>Aqua Island <b>3D</b><small>Ocean Exploration · V2</small></div></div>
   <div class="bar glass">
    ${btn('pause', 'pause', 'Pausar o reanudar (P)')}
    <button data-action="time" title="Hora solar" id="time"></button>
    <button data-action="rate" title="Velocidad del tiempo" id="rate"></button>
    <i></i><button id="climate" data-action="time"></button>
   </div>
   <div class="tools glass">${btn('audio', 'mute', 'Audio')}${btn('photo', 'capture', 'Capturar PNG')}${btn('hide', 'hide', 'Ocultar interfaz (H)')}${btn('full', 'full', 'Pantalla completa')}</div>
  </header>
  <div id="actions" class="glass">${btn('settings', 'tune', 'Configuración del entorno')}${btn('Vida', 'fish', 'Vida marina')}${btn('Técnico', 'stats', 'Modo académico (T)')}${btn('Controles', 'help', 'Controles')}</div>
  <aside class="glass" id="panel" hidden></aside>
  <section class="glass" id="info" hidden></section>
  <div class="readout"><div id="compass"><b>N</b><span></span></div><div><small id="region"></small><strong id="location">Isla del Molino</strong><div>${icon('wind', 16)}<span id="air"></span> ${icon('depth', 16)}<span id="depth"></span></div></div></div>
  <footer><nav class="glass">${modes.map((m, i) => `<button data-mode="${i}" title="${m} (${i + 1})">${icon(m, 23)}${m}</button>`).join('')}</nav><div id="hint"></div></footer>
  <div id="touch" hidden>${['A', 'W', 'S', 'D', 'Q', 'E'].map((k) => `<button data-hold="Key${k}">${k}</button>`).join('')}</div>`
    this.chart = new Chart(h)
    h.addEventListener(
      'click',
      (e) => {
        const b = e.target.closest('button')
        if (!b) return
        const { action, mode, hour, tab } = b.dataset
        if (action) bus.emit('action', action)
        if (tab) this.open(tab)
        if (mode !== undefined) bus.emit('mode', modes[mode])
        if (hour) this.change('hour', Number(hour))
        b.blur()
      },
      { signal },
    )
    h.addEventListener(
      'input',
      (e) => {
        const n = e.target,
          key = n.dataset.setting
        if (key)
          this.change(
            key,
            n.type === 'checkbox'
              ? n.checked
              : typeof s[key] === 'number'
                ? Number(n.value)
                : n.value,
          )
      },
      { signal },
    )
    for (const b of h.querySelectorAll('[data-hold]')) {
      b.onpointerdown = (e) => {
        b.setPointerCapture(e.pointerId)
        keys.add(b.dataset.hold)
      }
      b.onlostpointercapture = () => keys.delete(b.dataset.hold)
    }
    el('restore').onclick = () => this.hide(false)
    this.mode('Orbital')
    this.sync()
  }
  hide(flag = !el('hud').hidden) {
    el('hud').hidden = flag
    el('restore').hidden = !flag
  }
  change(key, value) {
    this.s[key] = value
    this.bus.emit('setting', key)
    this.sync()
  }
  sync() {
    const s = this.s
    this.night = s.hour < 6 || s.hour >= 18
    for (const n of document.querySelectorAll('[data-setting]')) {
      const k = n.dataset.setting
      if (n.type === 'checkbox') n.checked = s[k]
      else n.value = s[k]
      if (n.type === 'range')
        n.previousElementSibling.value = k === 'hour' ? clock(s[k]) : s[k]
    }
    document.querySelector('[data-action="audio"]').innerHTML = icon(
      s.muted ? 'mute' : 'sound',
    )
    document.querySelector('[data-action="pause"]').innerHTML = icon(
      s.paused ? 'play' : 'pause',
      17,
    )
    el('climate').innerHTML =
      icon(
        s.weather === 'Soleado'
          ? s.hour < 6 || s.hour >= 18
            ? 'moon'
            : 'sun'
          : 'cloud',
      ) +
      '<span>' +
      s.weather +
      '</span>' +
      icon('down', 14)
    update('rate', s.rate + '×')
  }
  open(name) {
    const panel = el('panel')
    this.panel = name
    if (name) this.s.chart = false
    panel.hidden = !name
    if (!name) {
      panel.innerHTML = ''
      return
    }
    const help = name === 'Controles'
    panel.innerHTML = `<div class="title"><h2>${help ? name : name === 'Técnico' ? 'Modo académico' : 'Configuración'}</h2>${btn('close', 'close', 'Cerrar')}</div>
  ${
    help
      ? ''
      : '<div class="tabs">' +
        Object.keys(sections)
          .map(
            (k) =>
              `<button data-tab="${k}" class="${name === k ? 'active' : ''}">${k}</button>`,
          )
          .join('') +
        '</div>'
  }
  <div class="fields">${controls(name)}</div>
  ${help ? '' : '<button class="reset" data-action="reset">Restablecer configuración</button>'}`
    this.sync()
  }
  mode(m) {
    this.s.chart = false
    const i = modes.indexOf(m)
    for (const b of document.querySelectorAll('[data-mode]'))
      b.classList.toggle('active', Number(b.dataset.mode) === i)
    el('touch').hidden = ![1, 2, 3, 4].includes(i)
    update(
      'hint',
      m === 'Corte'
        ? 'Corte del océano · Arrastra para girar · Elige una cámara para salir'
        : tips[i] || 'Seguimiento activo · Elige otra cámara para salir',
    )
    this.open(null)
    el('info').hidden = true
  }
  inspect(o) {
    const box = el('info')
    box.hidden = !o
    if (o)
      box.innerHTML = `${btn('dismiss', 'close', 'Cerrar ficha')}<h2>${o.name}</h2><p>${o.info}</p>${o.animal ? '<button class="primary" data-action="follow">Seguir animal</button>' : ''}${o.fish ? '<button class="primary" data-action="follow">Seguir pez</button><button data-action="school">Ver cardumen</button>' : ''}`
  }
  update(w, ex, stats) {
    const e = w.env,
      s = this.s,
      c = ex.camera,
      p = c.position
    update(
      'location',
      w.region.tunnel
        ? 'Túnel · ' + Math.round(p.x - 14) + ' / 72 m'
        : ex.aboard
          ? 'Aurora · Cubierta'
          : w.wet > 0.5
            ? w.region.name === 'Océano abierto'
              ? zone(p.x, p.z)
              : w.region.name
            : ex.mode === 'Velero'
              ? 'Velero · ' + Math.abs(w.fleet.speed * 1.944).toFixed(1) + ' kn'
              : p.x > 80
                ? 'Isla del Arrecife'
                : ex.radius > 100 && ex.mode === 'Orbital'
                  ? 'Archipiélago'
                  : 'Isla del Molino',
    )
    update('depth', w.depth.toFixed(1) + ' m')
    update('air', (e.wind * 16).toFixed(1) + ' km/h')
    const d = c.getWorldDirection((this.direction ??= p.clone()))
    const reg = el('region')
    update('region', w.region.name + (s.torch ? ' · Linterna' : ''))
    Object.assign(reg.dataset, {
      x: p.x.toFixed(2),
      z: p.z.toFixed(2),
      wet: w.wet.toFixed(2),
      port: w.fleet.ship.port,
      time: e.time.toFixed(2),
      mode: ex.mode,
      ready: ex.blend === 1,
    })
    if (ex.mode === 'A pie') {
      const near = Math.min(
        Math.hypot(p.x - 14, p.z - 2),
        Math.hypot(p.x - 86, p.z - 2),
      )
      update(
        'hint',
        ex.aboard
          ? Math.hypot(ex.collision.deck.x, ex.collision.deck.z + 1.68) < 2.65
            ? 'J tomar el timón · WASD caminar'
            : 'WASD caminar · Acércate al timón'
          : w.region.tunnel
            ? 'Galería seca · WASD avanzar · Arrastra para observar'
            : near < 6
              ? 'Entrada al túnel · W avanzar · S retroceder'
              : tips[1],
      )
    }
    if (ex.mode === 'Velero')
      update(
        'hint',
        w.fleet.large
          ? 'W/S acelerar · A/D girar · V cámara · J cubierta · ' +
              (w.fleet.ship.port < 0 ? 'N atracar' : 'En puerto')
          : tips[4],
      )
    if (!el('hud').hidden)
      this.chart.draw(
        s,
        ex.mode === 'Velero' ? w.fleet.boat.position : p,
        d,
        w.fleet,
      )
    el('compass').style.transform = 'rotate(' + Math.atan2(-d.x, -d.z) + 'rad)'
    if (this.last !== clock(s.hour)) {
      this.last = clock(s.hour)
      update('time', this.last)
      if (el('hour')) {
        el('hour').value = s.hour
        el('hour').previousElementSibling.value = this.last
      }
      if (this.night !== (s.hour < 6 || s.hour >= 18)) this.sync()
    }
    if (this.panel === 'Técnico') update('stats', stats)
  }
}
