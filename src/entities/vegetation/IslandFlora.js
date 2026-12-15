import * as T from 'three'
import { Parts, shape, instances } from '../../geometries/kit.js'
import { ground, pathX } from '../../world/island/height.js'
import { random, tau, noise } from '../../utils/math.js'
// Tres columnas como en PalmFrondGeometry. Pares de segmentos forman cortes en el borde.
function frond() {
  const p = [],
    ii = [],
    colors = []
  for (let i = 0; i <= 32; i++) {
    const t = i / 32,
      w = Math.sin(Math.PI * t) ** 0.65 * 0.205
    for (let j = -1; j <= 1; j++) {
      const cut = i % 2 === 1 ? 0.94 : i % 4 === 0 ? 0.48 : 0.73
      p.push(
        j * w * cut,
        0.49 * t - 0.76 * t * t - Math.abs(j) * w * 0.34,
        t + Math.abs(j) * w * 0.42,
      )
      const c = new T.Color(
        j === 0 ? '#b6d74b' : j === 1 ? '#62b72b' : '#349139',
      ).multiplyScalar(0.68 + 0.48 * t)
      colors.push(c.r, c.g, c.b)
    }
    const b = i * 3
    if (i > 0)
      for (let j = b; j < b + 2; j++) ii.push(j - 3, j, j - 2, j - 2, j, j + 1)
  }
  const g = shape(p, ii)
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return g
}
export function islandFlora(scene, mat, obstacles) {
  const r = random(451),
    p = new Parts(),
    leaves = [],
    crowns = [],
    rocks = [],
    herb = [],
    flowers = []
  const open = (x, z) =>
    !(z > 0 && Math.abs(x - pathX(z)) < 1.58) &&
    obstacles.every((o) => Math.hypot(o.x - x, o.z - z) > o.r + 0.72)
  const palms = [
    [-15, 3],
    [-13, 6],
    [-9, 9],
    [-6, 8],
    [12, 6],
    [10, 8],
    [7, 10],
    [15, 1],
    [3, 5],
    [-14, -3],
    [-6, -5],
    [5, -2],
  ]
  for (let i = 0; i < 58; i++) palms.push([r(-16, 16), r(-13, 8)])
  for (const [x, z] of palms) {
    const y = ground(x, z)
    if (y < 0.33 || !open(x, z)) continue
    const h = r(3.7, 7.3),
      lean = r(-1.55, 1.55),
      pt = (t) => [
        x + lean * t * t,
        y - 0.23 + t * h,
        z + 0.4 * Math.sin(t * 3),
      ]
    obstacles.push({ x, z, r: 0.35 })
    if (z < 0 && r() < 0.6) {
      p.rod('#794528', pt(0), pt(0.64), 0.29, 0.13)
      for (let j = 0; j < 8; j++)
        crowns.push([
          x + r(-1.1, 1.1),
          y + h * 0.62 + r(-0.5, 1.12),
          z + r(-1.1, 1.1),
          1.55,
          1.34,
          1.65,
          r(0, 6),
          r() < 0.55 ? '#469430' : '#68a72d',
        ])
      continue
    }
    for (let j = 0; j < 13; j++)
      p.rod(
        j % 2 ? '#a46129' : '#995428',
        pt(j / 13),
        pt((j + 1) / 13),
        0.26 - j * 0.009,
        0.217 - j * 0.009,
        8,
      )
    const [a, b, c] = pt(1)
    for (let j = 0; j < 5; j++)
      p.oval(
        '#806027',
        0.18,
        0.25,
        0.18,
        a + 0.25 * Math.sin(j * 1.257),
        b - 0.16,
        c + 0.25 * Math.cos(j * 1.257),
      )
    for (let j = 0; j < 15; j++) {
      const size = (r(2.38, 3.34) * h) / 5.9
      leaves.push([
        a,
        b,
        c,
        size,
        size,
        size,
        j * 2.4 + r(-0.25, 0.25),
        new T.Color().setScalar(r(0.7, 1.16)),
        j * 0.069 - 0.66,
      ])
    }
  }
  p.finish(scene, mat.solid)
  instances(scene, frond(), mat.leaf, leaves)
  const boulder = new T.DodecahedronGeometry(1, 0),
    v = boulder.attributes.position
  for (let i = 0; i < v.count; i++)
    v.setY(i, v.getY(i) * (0.95 + 0.36 * noise(v.getX(i) * 2, v.getZ(i) * 2)))
  boulder.computeVertexNormals()
  for (let i = 0; i < 4800; i++) {
    const x = r(-21, 21),
      z = r(-18, 16),
      y = ground(x, z)
    if (y < -1.25 || !open(x, z)) continue
    if (i < 630 && (z < 1 || Math.abs(x) > 10 || y < 0.78)) {
      const s = r(0.23, 1.54) * (z < 0 ? 1.46 : 1)
      rocks.push([
        x,
        y - 0.2 * s,
        z,
        s,
        r(0.55, 1.24) * s,
        s * 0.86,
        r(0, 6),
        ['#756150', '#948271', '#7c6e65', '#b2a18b', '#685953'][i % 5],
        r(-0.5, 0.5),
      ])
      if (s > 1) obstacles.push({ x, z, r: s * 0.55 })
    } else if (y > 0.9) {
      const s = r(0.26, 0.86),
        color = new T.Color().setHSL(
          r(0.205, 0.31),
          r(0.52, 0.8),
          r(0.28, 0.47),
        )
      if (i < 1400) crowns.push([x, y, z, s, s * 0.89, s, r(0, 6), color])
      else herb.push([x, y - 0.08, z, s, s, s, r(0, 6), color])
      if (r() < 0.13)
        flowers.push([
          x,
          y + 0.41,
          z,
          0.12,
          0.105,
          0.132,
          0,
          ['#ffcf22', '#ff6029', '#fff9dd', '#f26b97'][i % 4],
        ])
    }
  }
  const plain = new T.MeshLambertMaterial({ flatShading: true })
  instances(scene, boulder, plain, rocks)
  instances(scene, new T.IcosahedronGeometry(1, 0), plain, crowns)
  instances(scene, new T.IcosahedronGeometry(1, 0), plain, flowers, false)
  for (let k = 0; k < 6; k++)
    p.add(
      shape([-0.08, 0, 0, 0.08, 0, 0, 0.02, r(0.38, 0.8), 0.28], [0, 2, 1]),
      '#f2ffbc',
      0,
      0,
      0,
      0,
      (k * tau) / 6,
    )
  return instances(scene, p.build(), mat.kelp, herb, false)
}
