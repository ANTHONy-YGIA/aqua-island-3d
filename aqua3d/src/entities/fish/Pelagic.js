import * as T from 'three'
import { group, Parts, shape, V } from '../../geometries/kit.js'
import { tau } from '../../utils/math.js'
import { ground } from '../../world/island/height.js'
import { roofAt, tunnelZ, widthAt } from '../../physics/regions.js'
// Secciones desde el hocico hasta el pedúnculo. Eje longitudinal +Z.
function body(dolphin) {
  const profile = dolphin
    ? [
        [1.94, 0.014, 0],
        [1.86, 0.096, 0],
        [1.54, 0.124, 0.01],
        [1.37, 0.27, 0.092],
        [1.12, 0.343, 0.12],
        [0.61, 0.381, 0.1],
        [0.06, 0.336, 0.07],
        [-0.76, 0.27, 0.01],
        [-1.43, 0.11, -0.09],
        [-1.75, 0.047, -0.12],
      ]
    : [
        [2.4, 0.016, -0.06],
        [2.3, 0.19, -0.055],
        [2.04, 0.314, -0.04],
        [1.54, 0.424, 0],
        [1.05, 0.468, 0.032],
        [0.4, 0.47, 0.05],
        [-0.22, 0.421, 0.045],
        [-0.86, 0.317, 0.01],
        [-1.52, 0.203, -0.042],
        [-1.96, 0.117, -0.002],
        [-2.26, 0.083, 0.08],
      ]
  const spline = new T.CatmullRomCurve3(profile.map((q) => V(...q))),
    v = [],
    index = []
  for (let i = 0; i <= 40; i++) {
    const { x: z, y: r, z: center } = spline.getPoint(i / 40)
    for (let j = 0; j < 24; j++) {
      const a = (tau * j) / 24,
        k = v.length / 3,
        b = i * 24 + ((j + 1) % 24)
      v.push(0.89 * r * Math.cos(a), r * Math.sin(a) + center, z)
      if (i) index.push(k - 24, b - 24, k, b - 24, b, k)
    }
  }
  const g = shape(v, index)
  // Invertir el orden para mantener normales exteriores.
  g.setIndex(index.reverse())
  g.computeVertexNormals()
  return g
}
function fin(p, color, a, b, c) {
  const mid = V(...a)
    .add(V(...b))
    .add(V(...c))
    .multiplyScalar(1 / 3)
  mid.y += 0.045
  p.add(shape([...a, ...b, ...c, ...mid], [0, 1, 3, 1, 2, 3, 2, 0, 3]), color)
}
export function cetacean(dolphin = false) {
  const p = new Parts(),
    dark = dolphin ? '#4287a0' : '#3b6374',
    skin = p.add(body(dolphin), dark)
  const { position: v, color: c } = skin.attributes
  for (let i = 0; i < v.count; i++) {
    const light = T.MathUtils.smoothstep(-v.getY(i), 0.012, 0.18)
    const tint = new T.Color(dark).lerp(new T.Color('#e1e2cf'), light)
    c.setXYZ(i, tint.r, tint.g, tint.b)
  }
  fin(p, dark, [0, 0.33, 0.58], [0, 1.16, -0.35], [0, 0.29, -0.44])
  fin(p, dark, [0, 0.13, -1.32], [0, 0.37, -1.61], [0, 0.1, -1.64])
  for (const s of [-1, 1]) {
    fin(
      p,
      dark,
      [s * 0.27, -0.12, 0.83],
      [s * 1.32, -0.38, -0.44],
      [s * 0.26, -0.21, -0.13],
    )
    const eye = dolphin ? [s * 0.268, 0.06, 1.23] : [s * 0.32, 0.018, 1.76]
    p.oval('#051623', 0.061, 0.057, 0.071, ...eye)
    p.oval(
      '#a2d2e0',
      0.013,
      0.014,
      0.015,
      eye[0] + s * 0.056,
      eye[1] + 0.012,
      eye[2] + 0.014,
    )
    if (!dolphin) {
      for (let i = 0; i < 5; i++) {
        const z = 1.38 - i * 0.098
        p.rod(
          '#162f40',
          [s * 0.377, 0.138, z],
          [s * 0.404, -0.095, z + 0.045],
          0.013,
          0.007,
          5,
        )
      }
      p.rod(
        '#152332',
        [s * 0.278, -0.162, 1.97],
        [s * 0.14, -0.183, 2.26],
        0.018,
        0.01,
      )
      fin(
        p,
        dark,
        [s * 0.09, -0.06, -1.33],
        [s * 0.44, -0.19, -1.65],
        [s * 0.1, -0.08, -1.56],
      )
    } else
      fin(p, dark, [0, -0.1, -1.34], [s * 0.68, -0.1, -2], [0, -0.1, -1.77])
  }
  if (!dolphin) {
    fin(p, dark, [0, 0.03, -1.9], [0, 1.12, -2.95], [0, -0.01, -2.36])
    fin(p, dark, [0, 0.075, -2.19], [0, -0.69, -2.67], [0, -0.08, -1.98])
  }
  return p.build()
}
function manta() {
  const p = new Parts(),
    v = [],
    idx = []
  for (let j = 0; j <= 16; j++)
    for (let i = 0; i <= 40; i++) {
      const u = i / 20 - 1,
        w = Math.abs(u),
        t = j / 16,
        b = v.length / 3
      v.push(
        2.55 * u,
        0.29 * Math.sin(Math.PI * t) * (1 - w) - 0.12 * w,
        1.08 - 0.99 * w - (2.55 - 2.49 * w) * t,
      )
      if (j && i) idx.push(b - 42, b - 41, b, b - 42, b, b - 1)
    }
  p.add(shape(v, idx), '#213d50')
  p.oval('#2f4a5e', 0.61, 0.22, 1.23, 0, 0.05, -0.08)
  for (const s of [-1, 1]) {
    p.rod(
      '#679199',
      [s * 0.44, 0.02, 0.8],
      [s * 0.32, -0.06, 1.47],
      0.128,
      0.052,
    )
    p.oval('#071624', 0.061, 0.072, 0.101, s * 0.468, 0.046, 0.88)
  }
  p.rod('#152f43', [0, 0, -1.2], [0, -0.18, -3.92], 0.055, 0.006)
  return p.build()
}
const types = [
  [
    'Tiburón de arrecife',
    'Depredador de patrulla. Su aproximación dispersa los cardúmenes próximos.',
  ],
  [
    'Delfín',
    'Mamífero marino. Asciende para respirar y propulsa el cuerpo con batidos verticales.',
  ],
  [
    'Mantarraya',
    'Filtradora. Sus grandes aletas pectorales generan ondas de propulsión.',
  ],
  [
    'Tortuga verde',
    'Alterna el planeo con lentas paladas por encima de la galería.',
  ],
]
export class Pelagic {
  animals = []
  predators = []
  frame = 0
  constructor(scene, mat) {
    const shapes = [cetacean(), cetacean(true), manta()]
    for (const [type, x, z, r, h, phase] of [
      [0, 48, 6, 13, -4.1, 0],
      [0, 55, 6, 14, -4.5, 3.1],
      [2, 50, 6, 10, -3, 1.6],
      [0, 2, 31, 12, -2.35, 3.6],
      [1, 64, 28, 19, -1.8, 1],
      [1, 67, 31, 18, -1.8, 1.4],
      [2, 22, 38, 7, -5, 1.2],
      [0, 93, 29, 10, -4, 1.4],
      [3, 50, 7, 11, -3.3, 2.7],
    ]) {
      const g = group(scene)
      if (type < 3)
        g.add(new T.Mesh(shapes[type], [mat.shark, mat.dolphin, mat.ray][type]))
      else {
        const p = new Parts()
        p.oval('#596b38', 0.56, 0.3, 0.84, 0, 0, 0)
        p.oval('#9eac64', 0.19, 0.18, 0.31, 0, 0, 0.88)
        for (const s of [-1, 1])
          p.oval('#758547', 0.52, 0.051, 0.19, s * 0.61, 0, 0.22, 0, 0.57 * s)
        p.finish(g, mat.solid)
      }
      const a = {
        type,
        x,
        z,
        r,
        h,
        phase,
        g,
        p: g.position,
        v: V(0, 0, 1),
        animal: true,
      }
      g.userData = { name: types[type][0], info: types[type][1], animal: a }
      this.animals.push(a)
      if (!type) this.predators.push(a)
    }
  }
  update(t, camera, quality) {
    this.frame++
    for (const a of this.animals) {
      const { type, x, z, r, h, phase, g, p, v } = a,
        d2 = camera.distanceToSquared(p)
      const interval = d2 > 3600 ? 8 : d2 > 900 ? 3 : 1
      if (this.frame > 1 && this.frame % interval) continue
      const theta = phase + t * [0.198, 0.216, 0.16, 0.108][type]
      const px = x + r * Math.sin(theta),
        pz = z + Math.cos(theta) * r * 0.56
      let py = h + 0.68 * Math.cos(theta * 2.1)
      if (type === 1) py += 2.36 * Math.max(0, Math.sin(theta * 2)) ** 10
      if (px > 14 && px < 86 && Math.abs(pz - tunnelZ(px)) < widthAt(px) + 3)
        py = Math.max(py, roofAt(px, tunnelZ(px)) + 1.35)
      py = Math.max(py, ground(px, pz) + 1.07)
      if (this.frame > 1 && p.distanceToSquared(V(px, py, pz)) > 1e-10)
        v.set(px - p.x, py - p.y, pz - p.z).normalize()
      p.set(px, py, pz)
      g.lookAt(p.x + v.x, p.y + v.y, p.z + v.z)
      g.visible =
        d2 < (quality === 'Bajo' ? 1300 : quality === 'Medio' ? 2800 : 5400)
    }
  }
}
