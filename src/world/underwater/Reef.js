import { tunnelZ, widthAt } from '../../physics/regions.js'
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
        w = 0.105 * Math.sin(t * 3.1) ** 0.6
      for (const s of [-1, 1])
        v.push(
          0.13 * Math.sin(t * 7) + s * w,
          t * (1.4 + i * 0.18),
          t * t * 0.64 + 0.086 * Math.sin(t * 11 + i),
        )
      const b = j * 2
      if (j) idx.push(b - 2, b - 1, b, b, b - 1, b + 1)
    }
    p.add(shape(v, idx), i % 2 ? '#cafa8d' : '#77c281', 0, 0, 0, 0, i * 2.4)
  }
  return p.build()
}
// El relieve de los bloques se evalúa sobre la esfera para conservar las costuras.
function outcrop() {
  const g = new T.IcosahedronGeometry(1, 1)
  const v = g.attributes.position
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i)
    const scale =
      1 +
      0.14 * Math.sin(5 * x + 2 * z) * Math.cos(y * 5 - z) +
      0.07 * Math.sin(7 * z + 4 * y)
    v.setXYZ(i, x * scale, y * scale * 0.84, z * scale)
  }
  return g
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
      0.033 + n * 0.023,
      0.019 + n * 0.021,
      5,
    )
    if (!n) {
      for (const side of [-1, 1])
        p.rod(
          '#fff8df',
          b,
          [b[0] + 0.09 * side, b[1] + 0.105, b[2] + 0.071 * side],
          0.023,
          0.013,
          5,
        )
    }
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
    const v = [],
      idx = []
    const contour = [
      [-0.24, 0.072],
      [0.36, 0.097],
      [0.81, 0.124],
      [0.98, 0.111],
      [1, 0.096],
      [0.959, 0.074],
      [0.67, 0.053],
    ]
    for (let k = 0; k < contour.length; k++)
      for (let j = 0; j < 10; j++) {
        const [t, radius] = contour[k],
          a = (j * tau) / 10,
          b = v.length / 3,
          c = 10 * k + ((j + 1) % 10)
        const rad = radius * (1 + 0.11 * Math.sin(3 * a + i))
        v.push(
          x + t * t * x * 0.43 + rad * Math.sin(a),
          t * h + 0.017 * t * Math.cos(a * 2 + i),
          z + t * t * z * 0.42 + rad * Math.cos(a),
        )
        if (k) idx.push(b - 10, c - 10, b, c - 10, c, b)
      }
    const tube = p.add(shape(v, idx), '#ffdec2')
    const { position, color } = tube.attributes
    for (let j = 0; j < position.count; j++) {
      const f = position.getY(j) / h
      const value = 0.32 + 0.71 * f + 0.25 * Math.pow(f, 8)
      color.setXYZ(j, value, value * 0.88, value * 0.83)
    }
    p.tube('#421832', 0.062, 0.059, 0.02, 10, x * 1.22, h * 0.685, z * 1.22)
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
      if (
        (x > 13 && x < 32 && Math.abs(z - 2) < 5) ||
        (x < -17 && z > 25) ||
        y > -2.3 ||
        Math.hypot(x - 2, z - 32) < 1.85
      )
        continue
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
          r() < 0.6 ? '#c8b897' : '#98ac92',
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
          r() < 0.5 ? '#639957' : '#97a846',
        ])
      } else if (n < 0.53) stars.push([x, y + 0.1, z, s, s, s, a, '#ff6934'])
      else if (b !== 'Mar profundo') {
        const color = ['#ef643c', '#f29940', '#d75970', '#be88cb', '#f1bc66'][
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
    const reefRock = outcrop()
    reefRock.setAttribute(
      'color',
      new T.Float32BufferAttribute(
        new Float32Array(reefRock.attributes.position.count * 3).fill(1),
        3,
      ),
    )
    instances(scene, reefRock, mat.rock, stone, false)
    // Terrazas a ambos lados del observatorio, fuera del volumen de paso.
    const shelves = [],
      plates = [],
      seaweed = [],
      reefFans = []
    const rng = random(282)
    for (let i = 0; i < 90; i++) {
      const x = rng(34, 68),
        side = i % 2 ? 1 : -1
      const z = tunnelZ(x) + side * (widthAt(x) + rng(3.05, 7.6))
      const floor = ground(x, z)
      const cap = Math.max(
        floor + 0.42,
        -9.3 + 2.2 * Math.sin(x * 0.49 + side * 3) + rng(-0.66, 1.1),
      )
      const scaleY = (cap - floor) * 0.72
      shelves.push([
        x,
        floor + scaleY * 0.57,
        z,
        rng(1.19, 2.14),
        scaleY,
        rng(1.1, 1.98),
        rng(0, 6),
        '#bbb99b',
      ])
      const color = ['#f57f55', '#fcad62', '#c57684', '#da99b1'][i % 4]
      for (let j = 0; j < 4; j++)
        plates.push([
          x + rng(-0.37, 0.37),
          cap + 0.12 * j - 0.45,
          z + rng(-0.37, 0.37),
          rng(0.43, 0.77),
          0.139,
          rng(0.38, 0.71),
          rng(0, 6),
          color,
          rng(-0.21, 0.23),
        ])
      reefFans.push([
        x,
        cap - 0.22,
        z,
        0.92,
        rng(0.55, 1.21),
        0.87,
        rng(0, 6),
        color,
      ])
      seaweed.push([
        x + 0.68,
        cap - 0.54,
        z,
        0.91,
        rng(0.56, 1.48),
        0.94,
        rng(0, 6),
        '#8aab54',
      ])
    }
    // Colonias laminares escalonadas entre las esponjas del arrecife principal.
    for (const [x, y, z, s] of sponges.slice(0, 135)) {
      for (let j = 0; j < 6; j++) {
        const a = 2.4 * j + x,
          h = s * (0.44 + 0.09 * Math.sin(a))
        const u = x + h * Math.sin(a),
          v = z + h * Math.cos(a)
        plates.push([
          u,
          Math.min(y + s * (0.19 + j * 0.061), ground(u, v) + s * 0.18),
          v,
          h,
          s * 0.134,
          h * 0.87,
          a,
          j % 2 ? '#edab77' : '#cc714d',
          0.2,
        ])
      }
    }
    instances(scene, reefRock, mat.rock, shelves, false)
    instances(scene, reefRock, mat.solid, plates, false)
    instances(scene, kelp(), mat.kelp, seaweed, false)
    instances(scene, coral(rng), mat.solid, reefFans, false)
    const bell = mat.create('jelly')
    bell.transparent = true
    bell.depthWrite = false
    bell.opacity = 0.38
    bell.forceSinglePass = true
    for (let i = 0; i < 9; i++) {
      const g = group(scene)
      if (i < 3) {
        g.userData = {
          name: 'Tortuga marina',
          info: 'Sus aletas anteriores impulsan el cuerpo mientras las posteriores ayudan a dirigir el nado.',
        }
        p.add(new T.SphereGeometry(1, 24, 16).scale(0.59, 0.28, 0.8), '#69572f')
        for (let k = -2; k <= 2; k++) {
          const z = k * 0.267
          p.oval(
            '#9c803f',
            0.194,
            0.06,
            0.174,
            0,
            0.278 * Math.sqrt(1 - (z * z) / 0.64),
            z,
          )
        }
        p.oval('#ffdc8e', 0.56, 0.13, 0.68, 0, -0.14, 0)
        p.oval('#9b9b5f', 0.22, 0.2, 0.32, 0, 0.015, 0.79)
        for (let j = 0; j < 8; j++)
          p.oval(
            '#8f7337',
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
          const flipper = new T.SphereGeometry(1, 20, 10).scale(
            0.57,
            0.048,
            0.175,
          )
          const verts = flipper.attributes.position
          for (let k = 0; k < verts.count; k++) {
            const u = verts.getX(k) * s + 0.57
            verts.setZ(k, verts.getZ(k) * (1.28 - u * 0.7) - u * u * 0.55)
            verts.setY(k, verts.getY(k) - u * u * 0.13)
          }
          p.add(flipper, '#a29e63', s * 0.72, 0, 0.52)
          p.oval('#67993b', 0.21, 0.046, 0.13, s * 0.46, 0, -0.5)
          p.finish(g, mat.solid)
        }
      } else {
        g.userData = {
          name: 'Medusa',
          info: 'Las contracciones de la campana desplazan agua y generan impulso.',
        }
        const dome = new T.SphereGeometry(0.37, 36, 16, 0, tau, 0, 1.84)
        const v = dome.attributes.position
        for (let j = 0; j < v.count; j++) {
          const a = Math.atan2(v.getX(j), v.getZ(j))
          v.setY(
            j,
            v.getY(j) * 0.69 +
              0.025 * Math.sin(14 * a) * Math.max(0, 1 - v.getY(j) * 5),
          )
        }
        p.add(dome, '#faadf3')
        for (let j = 0; j < 14; j++) {
          const a = (tau * j) / 14,
            dist = j % 3 ? 0.27 : 0.13
          const points = Array.from(
            { length: 10 },
            (_, k) =>
              new T.Vector3(
                dist * Math.sin(a) + 0.026 * Math.sin(1.6 * k + a),
                -0.04 - k * (0.061 + 0.043 * Math.sin(j * 8) ** 2),
                dist * Math.cos(a) + 0.033 * Math.sin(k + a),
              ),
          )
          p.add(
            new T.TubeGeometry(
              new T.CatmullRomCurve3(points),
              12,
              j % 3 ? 0.007 : 0.023,
              5,
              false,
            ),
            '#ffd6eb',
          )
        }
        for (let j = 0; j < 4; j++)
          p.oval(
            '#ff91cb',
            0.074,
            0.046,
            0.081,
            0.102 * Math.sin(j * 1.57),
            0.105,
            0.102 * Math.cos(j * 1.57),
          )
        const jelly = p.finish(g, bell)
        jelly.castShadow = false
        jelly.renderOrder = 1.5
        g.scale.setScalar(0.63 + 0.42 * Math.sin(i * 32) ** 2)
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
        g.scale.y = g.scale.x * (1 + 0.22 * Math.sin(t * 3 + i))
      }
    })
  }
}
