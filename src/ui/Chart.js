import { places } from '../config/places.js'
import { ground } from '../world/island/height.js'
import { tunnelZ } from '../physics/regions.js'
const X = (x) => 2 * (x + 90),
  Y = (z) => 2 * (z + 90)
export class Chart {
  constructor(parent) {
    parent.insertAdjacentHTML(
      'beforeend',
      `<div class="glass" id="chart">
  <button id="map" data-action="map" aria-label="Mapa del archipiélago (M)"><canvas width="520" height="360"></canvas><span>Mapa · M</span></button>
  <div id="destinations"><h2>Explorar el archipiélago</h2><div>${Object.entries(
    places,
  )
    .map(
      ([id, [label]], i) =>
        `<button data-action="${id === 'fragata' ? 'ship' : 'go-' + id}"><b>${i + 1}</b>${label}</button>`,
    )
    .join('')}<button data-action="aerial">Vista aérea</button></div>
  <h2>Navegación</h2><div><button data-action="sloop">Brisa · Velero</button><button data-action="ship">Aurora · Fragata</button></div></div></div>`,
    )
    this.root = document.getElementById('chart')
    this.ctx = this.root.querySelector('canvas').getContext('2d')
    const base = (this.base = document.createElement('canvas'))
    base.width = 260
    base.height = 180
    const ctx = base.getContext('2d')
    for (let j = 0; j < 180; j++)
      for (let i = 0; i < 260; i++) {
        const y = ground(i - 90, j - 90)
        ctx.fillStyle =
          y > 9
            ? '#87a876'
            : y > 1
              ? '#479579'
              : y > 0
                ? '#eed9a3'
                : y > -4
                  ? '#1e9193'
                  : y > -9
                    ? '#14566a'
                    : '#0a374d'
        ctx.fillRect(i, j, 1, 1)
      }
    ctx.strokeStyle = '#bffafc16'
    for (let i = 10; i < 260; i += 20) {
      ctx.strokeRect(i, 0, 20, 180)
      ctx.strokeRect(0, i, 260, 20)
    }
    ctx.strokeStyle = '#afffee'
    ctx.setLineDash([3, 2])
    ctx.beginPath()
    for (let x = 14; x <= 86; x++) ctx.lineTo(x + 90, tunnelZ(x) + 90)
    ctx.stroke()
  }
  draw(s, p, d, fleet) {
    const { ctx: c, root } = this
    if (this.expanded !== s.chart) {
      this.expanded = s.chart
      root.classList.toggle('expanded', s.chart)
      root.querySelector('span').textContent = s.chart
        ? 'Cerrar · M'
        : 'Mapa · M'
    }
    c.drawImage(this.base, 0, 0, 520, 360)
    c.textAlign = 'center'
    c.font = 'bold 13px Segoe UI'
    c.lineWidth = 2
    const boat = fleet.ship.root.position
    Object.entries(places).forEach(([id, [label, x, z]], i) => {
      if (id === 'fragata') {
        x = boat.x
        z = boat.z
      }
      if (s.chart) {
        c.beginPath()
        c.moveTo(X(x), Y(z))
        if (id === 'casa') {
          x += 14
          z += 6
        }
        if (id === 'faro') z -= 6
        if (id === 'tunel') x += 9
        if (id === 'puerto') x -= 8
        if (id === 'estacion') z += 4
        if (id === 'coral') x -= 18
        c.lineTo(X(x), Y(z))
        c.strokeStyle = '#ffe5a4'
        c.stroke()
      }
      c.beginPath()
      c.arc(X(x), Y(z), s.chart ? 10 : 6, 0, Math.PI * 2)
      c.fillStyle = id === 'fragata' ? '#ffad53' : '#ffe5a4'
      c.fill()
      c.strokeStyle = '#002537'
      c.stroke()
      if (s.chart) {
        c.fillStyle = '#062b36'
        c.fillText(i + 1, X(x), Y(z) + 4)
      }
    })
    c.save()
    c.translate(X(p.x), Y(p.z))
    c.rotate(Math.atan2(d.x, -d.z))
    c.beginPath()
    c.moveTo(0, -19)
    c.lineTo(-12, 13)
    c.lineTo(0, 9)
    c.lineTo(12, 13)
    c.closePath()
    c.fillStyle = '#63ffdf'
    c.fill()
    c.strokeStyle = '#031626'
    c.lineWidth = 3
    c.stroke()
    c.restore()
  }
}
