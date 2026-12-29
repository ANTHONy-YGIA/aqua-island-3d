import * as T from 'three'
import { V, Parts, shape, mesh, group } from '../../geometries/kit.js'
import { ports } from '../../config/places.js'
import { ground } from '../../world/island/height.js'
import { clamp, damp } from '../../utils/math.js'
const timber = '#d1ae7a',
  gold = '#dca958',
  rope = '#594635',
  pitch = '#2b3437'
export const beam = (z) =>
  3.04 *
  Math.sqrt(Math.max(0.005, 1 - (z / 10.6) ** 4)) *
  (1 - 0.22 * Math.max(0, z / 10.6))
function hull() {
  const p = new Parts()
  for (let j = 0; j < 14; j++) {
    const t = j / 14,
      q = (j + 1) / 14
    const points = [],
      idx = []
    for (let i = 0; i <= 40; i++) {
      const z = -10.6 + i * 0.53
      for (let side of [-1, 1])
        for (const u of [t, q])
          points.push(side * beam(z) * Math.sin(u * 1.77), -1.84 + u * 3.84, z)
      const b = i * 4
      if (i)
        for (const k of [b, b + 2]) idx.push(k - 4, k, k - 3, k - 3, k, k + 1)
    }
    p.add(
      shape(points, idx),
      j === 11 || j === 13
        ? gold
        : j > 8
          ? '#45362e'
          : j % 2
            ? '#754831'
            : '#865641',
    )
  }
  return p.build()
}
function rig(root, mat) {
  const p = new Parts(),
    sails = new Parts(),
    metal = new Parts()
  // Jarcia longitudinal y obenques con una flecha leve por peso propio.
  for (const side of [-1, 1]) {
    const eyes = [
      [side * 2.38, 2.7, -7.8],
      [0, 14.6, -7],
      [0, 18, 0.24],
      [0, 14.5, 6.35],
      [side * 0.08, 3.94, 13.58],
    ]
    for (let j = 1; j < eyes.length; j++) {
      const a = V(...eyes[j - 1]),
        b = V(...eyes[j])
      let from = a
      for (let k = 1; k <= 10; k++) {
        const to = a.clone().lerp(b, k / 10)
        to.y -= Math.sin((k * Math.PI) / 10) * 0.31
        if (side === 1 || j === 1)
          p.rod(rope, from.toArray(), to.toArray(), 0.029)
        from = to
      }
    }
    for (const [z, h] of [
      [-7, 13],
      [0.24, 16.4],
      [6.35, 12.8],
    ]) {
      p.rod(rope, [side * 2.53, 2.67, z - 1.31], [0, h + 1, z], 0.024)
      p.rod(rope, [side * 2.53, 2.67, z + 1.21], [0, h + 1, z], 0.024)
    }
    for (let i = -7; i < 8; i++) {
      const z = i * 1.1,
        x = side * beam(z)
      metal.add(
        new T.TorusGeometry(0.18, 0.027, 6, 18),
        gold,
        x,
        1.45,
        z,
        0,
        Math.PI / 2,
      )
    }
  }
  for (let i = -19; i <= 19; i++) {
    const z = i * 0.53,
      b = beam(z)
    p.box(i % 3 ? timber : '#c29d72', b * 1.96, 0.15, 0.525, 0, 1.965, z)
    for (const s of [-1, 1]) {
      const x = b * 0.965 * s
      if (i >= -9 && i <= -6 && s < 0) continue
      p.box('#84543b', 0.13, 0.92, 0.105, x, 2.47, z)
      const next = beam(z + 0.53) * 0.965 * s
      for (const y of [2.25, 2.91])
        p.rod(y > 2.5 ? gold : rope, [x, y, z], [next, y, z + 0.53], 0.069)
      if (i % 3 === 0)
        metal.rod(
          pitch,
          [x * 0.97, 1.45, z],
          [x * 1.036, 1.45, z],
          0.173,
          0.173,
          12,
        )
    }
  }
  // Cabina con apertura real en el mamparo de proa.
  for (const s of [-1, 1]) {
    p.box(timber, 0.17, 2.72, 3.2, s * 2.04, 3.39, -6.76)
    p.box(timber, 1.27, 2.72, 0.17, s * 1.44, 3.39, -5.16)
    p.box('#643b21', 0.15, 2.74, 0.22, s * 0.78, 3.39, -5.06)
    mesh(
      root,
      new T.BoxGeometry(0.47, 0.57, 0.08),
      mat.lamp,
      s * 1.47,
      3.48,
      -5.035,
    )
    for (let i = 0; i < 4; i++)
      p.box(rope, 0.036, 0.6, 0.11, s * 1.47 + i * 0.125 - 0.19, 3.48, -4.99)
  }
  p.box(rope, 4.22, 2.7, 0.2, 0, 3.38, -8.32)
  p.box(timber, 4.68, 0.19, 3.88, 0, 4.79, -6.73)
  p.box(rope, 1.36, 0.87, 1.4, -1, 2.46, -7.2)
  p.box('#eee2ba', 0.82, 0.024, 0.63, -0.94, 2.92, -7.2)
  for (let i = 0; i < 8; i++)
    p.box(timber, 0.75, 0.12, 0.32, 2.46, 2.23 + i * 0.32, -4.9 - i * 0.39)
  for (const [z, h] of [
    [-7, 13],
    [0.24, 16.4],
    [6.35, 12.8],
  ]) {
    p.rod(
      '#845336',
      [0, z === -7 ? 4.84 : 2, z],
      [0, h + 2, z],
      0.224,
      0.075,
      12,
    )
    for (const s of [-1, 1]) {
      p.rod(rope, [s * 2.6, 2.4, z + 0.53], [0, h, z], 0.036)
      p.rod(rope, [s * 2.61, 2.4, z - 0.49], [0, h, z], 0.033)
      for (let k = 1; k < 16; k++) {
        const u = k / 16
        p.rod(
          rope,
          [s * 2.6 * (1 - u), 2.4 + (h - 2.4) * u, z + 0.53 * (1 - u)],
          [s * 2.6 * (1 - u), 2.4 + (h - 2.4) * u, z - 0.49 * (1 - u)],
          0.017,
        )
      }
    }
    for (let j = 0; j < 2; j++) {
      const y = h - j * 4.08,
        w = (j ? 3.69 : 2.97) * (h / 16.4)
      p.rod(rope, [-w - 0.31, y, z], [w + 0.31, y, z], 0.074)
      const vs = [],
        ii = []
      for (let a = 0; a <= 14; a++)
        for (let b = 0; b <= 18; b++) {
          const u = b / 9 - 1,
            t = a / 14,
            n = vs.length / 3
          vs.push(
            u * w * (1 + 0.07 * t),
            y - t * (3.62 - 0.42 * (1 - u * u)),
            z +
              0.13 +
              0.97 * Math.sin(t * 2.85) * (1 - 0.46 * u * u) +
              0.038 * Math.cos(u * 28),
          )
          if (a && b) ii.push(n - 20, n - 19, n, n - 20, n, n - 1)
        }
      const cloth = sails.add(shape(vs, ii), '#efe4c4')
      const pos = cloth.attributes.position,
        col = cloth.attributes.color
      for (let a = 0; a < pos.count; a++) {
        const u = Math.abs(pos.getX(a) / w)
        if (u > 0.95 || Math.abs(pos.getY(a) - y + 2.84) < 0.1)
          col.setXYZ(a, 0.37, 0.083, 0.036)
      }
    }
    sails.add(
      shape([0, h + 2, z, 0, h + 1.32, z, 0, h + 1.69, z - 2.4], [0, 1, 2]),
      '#b53620',
    )
  }
  p.rod(rope, [0, 2, 8], [0, 3.9, 14], 0.146, 0.064)
  p.rod(rope, [0, 3.91, 14], [0, 13, 6.35], 0.038)
  sails.add(
    shape([0, 4, 13.79, 0, 12.7, 6.6, 0, 4.4, 7.2], [0, 1, 2]),
    '#ebddb5',
  )
  p.rod(timber, [0, 2, -1.68], [0, 3.18, -1.68], 0.111)
  metal.add(new T.TorusGeometry(0.55, 0.052, 8, 32), gold, 0, 3.22, -1.68)
  for (let i = 0; i < 10; i++)
    p.rod(
      rope,
      [0, 3.22, -1.68],
      [0.68 * Math.cos(i * 0.628), 3.22 + 0.68 * Math.sin(i * 0.628), -1.68],
      0.037,
    )
  metal.rod(pitch, [2.65, 2.39, 6], [2.65, 0.58, 6], 0.09)
  for (const s of [-1, 1])
    metal.rod(pitch, [2.65, 0.58, 6], [2.65, 1, 6 + s * 0.57], 0.063)
  p.finish(root, mat.wood)
  metal.finish(root, mat.solid)
  sails.finish(root, mat.canvas)
}
export function floatShip(g, waves, yaw, points) {
  const p = g.position
  let y = 0
  for (let i = 0; i < 4; i++) {
    const a = points[i],
      x = [-2.54, 2.54, 0, 0][i],
      z = [0, 0, -7, 7][i]
    a.set(
      p.x + x * Math.cos(yaw) + z * Math.sin(yaw),
      0,
      p.z + z * Math.cos(yaw) - x * Math.sin(yaw),
    )
    a.y = waves.sample(a.x, a.z)
    y += a.y * 0.25
  }
  p.y = y
  g.rotation.set(
    -Math.atan2(points[3].y - points[2].y, 14),
    yaw,
    Math.atan2(points[1].y - points[0].y, 5.08),
    'YXZ',
  )
  g.updateMatrixWorld()
}
export function canSail(x, z, yaw) {
  for (const u of [-8.6, 0, 8.6])
    for (const side of [-2.7, 2.7]) {
      const px = x + u * Math.sin(yaw) + side * Math.cos(yaw),
        pz = z + u * Math.cos(yaw) - side * Math.sin(yaw)
      if (
        px < -79 ||
        px > 155 ||
        Math.abs(pz) > 79 ||
        ground(px, pz) > -1.55 ||
        (Math.abs(pz - 2) < 4 &&
          Math.abs(px - 50) > 19 &&
          px > 12 &&
          px < 88) ||
        ports.some(
          ([a, b]) => Math.abs(px - a + 7) < 3 && pz < b - 2 && pz > 11,
        )
      )
        return false
    }
  return true
}
export class Frigate {
  points = [V(), V(), V(), V()]
  constructor(scene, mat) {
    const g = (this.root = group(scene))
    g.userData = {
      name: 'Aurora · Velero de tres mástiles',
      info: 'Una pasarela une el costado de babor con el muelle. Camina hasta la rueda y pulsa J para navegar.',
    }
    mesh(g, hull(), mat.wood)
    rig(g, mat)
    const p = new Parts()
    p.box(timber, 1, 1, 0.12, 0, 0, 0)
    this.bridge = p.finish(scene, mat.wood)
    this.reset()
  }
  reset() {
    this.port = 0
    this.yaw = 0
    this.turn = 0
    this.speed = 0
    this.root.position.set(12, 0, 25)
  }
  nearHull(x, z, yaw = this.yaw, center = this.root.position) {
    const dx = x - center.x,
      dz = z - center.z
    return (
      Math.abs(dx * Math.cos(yaw) - dz * Math.sin(yaw)) < 4.15 &&
      Math.abs(dz * Math.cos(yaw) + dx * Math.sin(yaw)) < 11.8
    )
  }
  dock() {
    const p = this.root.position
    const i = ports.findIndex(
      ([x, z]) =>
        Math.hypot(p.x - x, p.z - z) < 5 &&
        Math.abs(this.speed) < 2.2 &&
        Math.cos(this.yaw) > 0.86,
    )
    if (i < 0) return false
    this.port = i
    this.speed = this.yaw = this.turn = 0
    p.x = ports[i][0]
    p.z = ports[i][1]
    return true
  }
  update(e, dt, keys) {
    const g = this.root,
      p = g.position
    if (keys) {
      const steer = keys.has('KeyA') - keys.has('KeyD'),
        gas = keys.has('KeyW') - keys.has('KeyS')
      if (steer || gas) this.port = -1
      this.speed = keys.has('Space')
        ? 0
        : clamp(this.speed + gas * dt * 3, -3, 10)
      this.turn = damp(this.turn, steer * 0.47, 3, dt)
      const a = this.yaw + this.turn * dt
      if (canSail(p.x, p.z, a)) this.yaw = a
    }
    this.speed = damp(this.speed, 0, 0.21, dt)
    const x = p.x + Math.sin(this.yaw) * this.speed * dt,
      z = p.z + Math.cos(this.yaw) * this.speed * dt
    if (
      this.speed &&
      canSail(x, z, this.yaw) &&
      !this.neighbors?.some((p) => this.nearHull(p.x, p.z, this.yaw, { x, z }))
    ) {
      p.x = x
      p.z = z
    } else this.speed = 0
    floatShip(g, e.waves, this.yaw, this.points)
    this.bridge.visible = this.port >= 0
    if (this.port >= 0) {
      const [x, z] = ports[this.port],
        a = V(x - 4.57, 1.04, z - 4),
        b = g.localToWorld(V(-2.72, 2.05, -4))
      this.bridge.position.lerpVectors(a, b, 0.5)
      this.bridge.scale.set(a.distanceTo(b) + 0.18, 1.28, 1)
      this.bridge.rotation.set(Math.PI / 2, 0, 0)
      this.bridge.rotateY(Math.atan2(b.y - a.y, b.x - a.x))
    }
  }
}
