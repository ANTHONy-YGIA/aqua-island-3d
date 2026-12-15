import * as T from 'three'
import { Parts, instances, shape, group } from '../../geometries/kit.js'
import { ground, zone } from '../island/height.js'
import { random, tau } from '../../utils/math.js'
function kelp() {
  const p = new Parts()
  for (let i = 0; i < 5; i++) {
    const v = [],
      idx = []
    for (let j = 0; j <= 8; j++) {
      const t = j / 8,
        w = 0.155 * Math.sin(t * 3.1) ** 0.6
      for (const s of [-1, 1])
        v.push(0.13 * Math.sin(t * 7) + s * w, t * (1.4 + i * 0.18), t * 0.5)
      const b = j * 2
      if (j) idx.push(b - 2, b - 1, b, b, b - 1, b + 1)
    }
    p.add(shape(v, idx), i % 2 ? '#cafa8d' : '#77c281', 0, 0, 0, 0, i * 2.4)
  }
  return p.build()
}
function coral(r) {
  const p = new Parts()
  function branch(a, angle, len, n) {
    const b = [
      a[0] + len * Math.sin(angle),
      a[1] + len * Math.cos(angle),
      a[2] + r(-0.12, 0.12),
    ]
    p.rod(
      n ? '#ffbeb0' : '#fff8dc',
      a,
      b,
      0.05 + n * 0.022,
      0.025 + n * 0.026,
      5,
    )
    if (n)
      for (const sign of [-1, 1])
        branch(b, angle * 0.68 + sign * r(0.32, 1.04), len * 0.76, n - 1)
  }
  branch([0, 0, 0], 0, 0.55, 3)
  return p.build()
}
function sponge(r) {
  const p = new Parts()
  for (let i = 0; i < 7; i++) {
    const x = r(-0.37, 0.37),
      z = r(-0.34, 0.34),
      h = r(0.36, 1.1)
    p.tube('#ffedce', 0.149, 0.078, h, 9, x, h * 0.5, z)
    p.tube('#61375d', 0.105, 0.105, 0.02, 9, x, h, z)
  }
  return p.build()
}
export class Reef {
  rocks = []
  fauna = []
  constructor(scene, mat) {
    const r = random(934),
      p = new Parts(),
      algae = [],
      fans = [],
      sponges = [],
      stone = [],
      stars = []
    for (let i = 0; i < 1700; i++) {
      const a = r(0, tau),
        l = r(19, 44),
        x = i < 220 ? r(-10, 10) : Math.sin(a) * l,
        z = i < 220 ? r(21, 35) : Math.cos(a) * l
      const y = ground(x, z),
        s = Math.min(r(0.34, 1.29), (-y - 0.72) / 1.88),
        b = zone(x, z)
      if (y > -2.3 || Math.hypot(x - 2, z - 32) < 1.85) continue
      const n = r()
      if (n < 0.21 || (b === 'Jardín de roca' && n < 0.64)) {
        const h = s * r(0.54, b === 'Jardín de roca' ? 1.61 : 1.04)
        stone.push([
          x,
          y - 0.12,
          z,
          s,
          h,
          s * 0.85,
          a,
          r() < 0.6 ? '#467578' : '#658082',
        ])
        if (h > 0.68) this.rocks.push({ x, z, y, r: s, h })
      } else if (n < 0.44 || b === 'Bosque de algas') {
        const h = Math.min(
          (-y - 0.76) / 2.13,
          b === 'Bosque de algas' ? s * 1.74 : s * 0.58,
        )
        algae.push([
          x,
          y - 0.1,
          z,
          s,
          h,
          s,
          a,
          r() < 0.5 ? '#56c988' : '#9bd03f',
        ])
      } else if (n < 0.53) stars.push([x, y + 0.1, z, s, s, s, a, '#ff6934'])
      else if (b !== 'Mar profundo') {
        const color = ['#ff3652', '#ff8e28', '#ed4ab5', '#be68ff', '#ffcf35'][
          i % 5
        ]
        if (n > 0.74) fans.push([x, y - 0.12, z, s, s, s, r(0, 3), color])
        else sponges.push([x, y - 0.09, z, s, s, s, a, color])
      }
    }
    for (let i = 0; i < 5; i++)
      p.rod(
        '#ffcc89',
        [0, 0, 0],
        [0.4 * Math.cos((tau * i) / 5), 0, 0.4 * Math.sin((tau * i) / 5)],
        0.107,
        0.01,
        5,
      )
    instances(scene, p.build(), mat.solid, stars, false)
    instances(scene, kelp(), mat.kelp, algae, false)
    instances(scene, coral(r), mat.solid, fans, false)
    instances(scene, sponge(r), mat.solid, sponges, false)
    p.add(new T.DodecahedronGeometry(1, 0), '#dae5da')
    instances(scene, p.build(), mat.solid, stone, false)
    for (let i = 0; i < 9; i++) {
      const g = group(scene)
      if (i < 3) {
        g.userData = {
          name: 'Tortuga marina',
          info: 'Sus aletas anteriores impulsan el cuerpo mientras las posteriores ayudan a dirigir el nado.',
        }
        p.oval('#7b9835', 0.61, 0.28, 0.75, 0, 0, 0)
        p.oval('#ffdc8e', 0.56, 0.13, 0.68, 0, -0.14, 0)
        p.oval('#84b74a', 0.22, 0.2, 0.32, 0, 0.015, 0.79)
        for (let j = 0; j < 8; j++)
          p.oval(
            '#476334',
            0.158,
            0.082,
            0.175,
            0.36 * Math.cos((j * tau) / 8),
            0.2,
            0.44 * Math.sin((j * tau) / 8),
          )
        for (let s of [-1, 1])
          p.oval('#121933', 0.046, 0.052, 0.049, s * 0.17, 0.084, 0.93)
        p.finish(g, mat.solid)
        for (let s of [-1, 1]) {
          p.oval('#88bb4d', 0.49, 0.057, 0.19, s * 0.66, 0, 0.26, 0, s * 0.52)
          p.oval('#67993b', 0.21, 0.046, 0.13, s * 0.46, 0, -0.5)
          p.finish(g, mat.solid)
        }
      } else {
        g.userData = {
          name: 'Medusa',
          info: 'Las contracciones de la campana desplazan agua y generan impulso.',
        }
        p.oval('#f595fa', 0.39, 0.26, 0.39, 0, 0, 0)
        for (let j = 0; j < 8; j++)
          p.rod(
            '#ffbff1',
            [0.23 * Math.sin(j), 0, 0.23 * Math.cos(j)],
            [0.24 * Math.sin(j), -r(0.44, 1.13), 0.24 * Math.cos(j)],
            0.021,
            0.009,
            4,
          )
        p.finish(g, mat.kelp)
      }
      this.fauna.push(g)
    }
  }
  update(t) {
    this.fauna.forEach((g, i) => {
      const a = t * 0.132 + i * 2.11
      if (i < 3) {
        g.position.set(
          5 * Math.sin(a) + i * 4 - 4,
          -3 + 0.56 * Math.sin(2 * a),
          25.5 + 2 * Math.cos(a),
        )
        g.rotation.y = Math.atan2(5 * Math.cos(a), -2 * Math.sin(a))
        g.children[1].rotation.z = 0.47 * Math.sin(t * 2.5)
        g.children[2].rotation.z = -g.children[1].rotation.z
      } else {
        g.position.set(
          (i - 6) * 3 + Math.sin(a),
          -2.6 + Math.sin(a * 3),
          27 + 2 * Math.sin(i),
        )
        g.scale.y = 1 + 0.22 * Math.sin(t * 3 + i)
      }
    })
  }
}
