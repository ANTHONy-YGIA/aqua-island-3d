import * as T from 'three'
import { Parts, group, shape, instances } from '../../geometries/kit.js'
import { random, tau } from '../../utils/math.js'
import { ground } from '../island/height.js'
import {
  caveX,
  caveFloor,
  caveWidth,
  tunnelZ,
  widthAt,
} from '../../physics/regions.js'
function cave(scene, mat, r) {
  const p = new Parts(),
    v = [],
    idx = [],
    lights = new Parts()
  for (let i = 0; i <= 48; i++) {
    const z = 27 + (17 * i) / 48,
      x = caveX(z),
      floor = caveFloor(z)
    for (let j = 0; j <= 32; j++) {
      const a = (Math.PI * j) / 32,
        k = v.length / 3
      const rough = r(0, 0.37)
      v.push(
        x + (caveWidth(z) + rough) * Math.cos(a),
        floor +
          (j === 0 || j === 32 ? -0.6 : 1.4 + (3.7 + rough) * Math.sin(a)),
        z,
      )
      if (i && j) idx.push(k - 34, k - 33, k, k, k - 1, k - 34)
      if ((i === 0 || i === 48) && j % 2 === 0) {
        const xx = x + (caveWidth(z) + 0.78) * Math.cos(a),
          yy = floor + 1.4 + 4.55 * Math.sin(a)
        p.add(
          new T.DodecahedronGeometry(1, 1).scale(1.15, 1.32, r(0.8, 1.62)),
          '#dadaca',
          xx,
          yy,
          z,
          0,
          r(0, 5),
        )
      }
    }
    if (i % 2 === 0)
      for (const sign of [-1, 1]) {
        const w = caveWidth(z)
        p.add(
          new T.IcosahedronGeometry(1, 1).scale(1.41, 2.82, 1.44),
          '#ede0cf',
          x + sign * (w + 1),
          floor + 1.7,
          z,
        )
        const u = x + sign * w * 0.57
        p.tube('#eedec7', 0.34, 0.03, r(0.55, 1.67), 7, u, floor + 4.38, z)
        for (let j = 0; j < 5; j++)
          lights.oval(
            '#75ffee',
            0.068,
            0.048,
            0.058,
            x + sign * (w - 0.26) + r(-0.16, 0.1),
            floor + r(0.48, 1.8),
            z + r(-0.14, 0.2),
          )
      }
  }
  p.add(shape(v, idx), '#cac8bf')
  const shell = p.finish(scene, mat.rock)
  shell.userData = {
    name: 'Gruta de las mareas',
    info: 'Dos bocas y una cámara central. Sigue los organismos luminosos para encontrar la salida.',
  }
  lights.finish(
    scene,
    new T.MeshBasicMaterial({ vertexColors: true }),
  ).castShadow = false
}
function wreck(scene, mat, r, corals) {
  const g = group(scene, 27, -12.4, 42),
    p = new Parts()
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      const y = 0.3 * i
      for (const j of [-1, 1])
        p.box(
          i % 2 ? '#b5c399' : '#c7ac8a',
          0.22,
          0.286,
          r(7.24, 8.27),
          s * (2.7 + y * 0.13),
          y,
          j * 4,
          0,
          r(-0.04, 0.04),
          -0.13 * s,
        )
      for (const k of [-1, 1])
        p.box(
          '#b7ab83',
          1.68,
          0.27,
          0.22,
          s * 2.28,
          y,
          k * 8.1,
          0.06,
          0.04,
          r(-0.07, 0.07),
        )
    }
    for (let i = -8; i <= 8; i += 2) {
      p.rod('#ccc2a0', [s * 2.52, 0, i], [s * 3, 3.7, i], 0.155, 0.11)
      p.box('#cfbd91', 1.5, 0.18, 0.27, s * 2.3, 3.51, i)
      if (i % 4 === 0)
        p.rod('#b39e7b', [s * 2.6, 2.3, i], [s * 1.55, 3.57, i], 0.11)
      corals.push([27 + 3.1 * s, -8.68, 42 + i])
    }
    for (let i = 0; i < 9; i++) {
      const x = s * (i + 0.5) * 0.34
      if (i < 4)
        for (const j of [-1, 1])
          p.box(
            '#dfbf9f',
            0.32,
            0.18,
            5.41,
            x,
            3.66,
            j * 5.42,
            0,
            0,
            r(-0.09, 0.09),
          )
      else
        p.box(
          '#c8b185',
          0.32,
          0.18,
          r(14.78, 16.7),
          x,
          3.66,
          0,
          r(-0.009, 0.009),
        )
    }
    p.rod('#afa487', [0, 3.71, s * 5], [s * 1.91, 7 + s, 5.7 * s], 0.24, 0.135)
    p.rod('#dec29a', [-1, 6.34 + s, 5.7 * s], [3.3, 5.6 + s, 5.7 * s], 0.09)
    p.rod('#888667', [s * 1.91, 7 + s, 5.7 * s], [s * 3, 3.59, s * 0.98], 0.029)
    for (let i = 0; i < 5; i++)
      p.tube(
        '#ad8457',
        0.41,
        0.4,
        0.82,
        10,
        s * 1.92,
        0.42,
        r(-6, 6),
        r(-0.63, 0.31),
      )
  }
  const hull = p.finish(g, mat.wood)
  hull.userData = {
    name: 'El naufragio de La Estrella',
    info: 'La popa abierta permite entrar en la bodega. La escotilla central da paso a la cubierta rota.',
  }
  for (let i = 0; i < 19; i++)
    p.oval(
      '#e3c797',
      1.4,
      r(0.15, 0.61),
      1.65,
      (i % 2 ? 1 : -1) * r(2, 4),
      0.07,
      r(-8, 8),
    )
  p.finish(g, mat.solid)
}
export function discoveries(scene, mat) {
  const r = random(508),
    corals = [],
    stones = [],
    tufts = [],
    sprigs = [],
    fans = []
  cave(scene, mat, r)
  wreck(scene, mat, r, corals)
  for (let i = 0; i < 470; i++) {
    const x =
      i < 250
        ? r(28, 73)
        : i < 350
          ? r(82, 112)
          : i < 410
            ? r(-31, -17)
            : r(21, 35)
    const z =
      i < 250
        ? tunnelZ(x) + (i % 2 ? 1 : -1) * (widthAt(x) + r(1.9, 11))
        : i < 350
          ? r(19, 36)
          : i < 410
            ? r(44, 53)
            : r(51, 58)
    const y = ground(x, z)
    if (
      y > -3 ||
      (Math.abs(x + 23) < 2.1 && z > 43) ||
      (Math.abs(x - 27) < 2.3 && z > 50)
    )
      continue
    const s = r(0.34, 1.49),
      h = s * r(0.42, 1.73)
    stones.push([
      x,
      y - 0.19,
      z,
      s,
      h,
      s * 0.87,
      r(0, 6),
      r() > 0.4 ? '#b8b4a1' : '#e4ded0',
    ])
    if (i % 2) corals.push([x, y + h * 0.77 - 0.21, z])
    for (let j = 0; j < 5; j++)
      tufts.push([
        x + r(-1, 1),
        y - 0.11,
        z + r(-1, 1),
        s,
        r(0.72, 2.83),
        s,
        r(0, tau),
        r() > 0.5 ? '#6dd780' : '#a2b938',
      ])
  }
  const p = new Parts()
  for (let i = 0; i < 6; i++)
    p.add(
      shape(
        [0, 0, 0, -0.11, 0.4, 0.04, 0.08, 0.43, 0.06, 0.15, 1, 0.1],
        [0, 1, 2, 1, 3, 2],
      ),
      '#faffdb',
      0,
      0,
      0,
      0,
      i * 1.04,
      r(-0.54, 0.54),
    )
  instances(scene, p.build(), mat.kelp, tufts, false)
  for (let i = 0; i < 5; i++) {
    const a = i * 1.256,
      b = [Math.sin(a) * 0.22, r(0.36, 0.71), Math.cos(a) * 0.22]
    p.rod('#ffffff', [0, 0, 0], b, 0.072, 0.046, 5)
    for (let j = 0; j < 3; j++)
      p.rod(
        '#fff1bf',
        b,
        [b[0] + r(-0.24, 0.24), b[1] + r(0.13, 0.41), b[2] + r(-0.22, 0.22)],
        0.041,
        0.019,
        5,
      )
  }
  for (const [x, y, z] of corals) {
    const color = ['#ec754c', '#d19160', '#e0758a', '#cd8aaa', '#eaa553'][
      Math.floor(r(0, 5))
    ]
    sprigs.push([x, y, z, 1, r(0.64, 1.86), 1, r(0, 6), color])
    for (let j = 0; j < 4; j++)
      fans.push([
        x + r(-0.45, 0.45),
        y + j * 0.083,
        z + r(-0.31, 0.31),
        r(0.24, 0.5),
        0.103,
        0.37,
        r(0, 6),
        color,
      ])
  }
  instances(scene, p.build(), mat.solid, sprigs, false)
  const rock = new T.IcosahedronGeometry(1, 1)
  rock.setAttribute(
    'color',
    new T.Float32BufferAttribute(
      new Float32Array(rock.attributes.position.count * 3).fill(1),
      3,
    ),
  )
  instances(scene, rock, mat.rock, stones, false)
  instances(scene, rock, mat.solid, fans, false)
}
