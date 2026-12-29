import { Frigate } from './Frigate.js'
import * as T from 'three'
import { group, Parts, shape, V } from '../../geometries/kit.js'
import { navigable } from '../../world/island/height.js'
import { clamp, damp } from '../../utils/math.js'
const up = V(0, 1, 0),
  normal = V(),
  tilt = new T.Quaternion()
export function floatBoat(boat, waves, yaw) {
  const p = boat.position
  p.y = waves.sample(p.x, p.z, normal)
  boat.quaternion
    .setFromAxisAngle(up, yaw)
    .premultiply(tilt.setFromUnitVectors(up, normal))
}
function sailboat(scene, mat, x, z, color) {
  const g = group(scene, x, 0, z),
    p = new Parts(),
    wood = '#914321'
  g.userData = {
    name: 'Velero',
    info: 'La elevación y las dos inclinaciones se calculan con la misma fase que mueve la superficie.',
  }
  for (let j = 0; j < 4; j++) {
    const hull = new T.CylinderGeometry(
      1 + j * 0.069,
      0.87 + j * 0.078,
      0.22,
      20,
      1,
      j === 3,
    ).scale(0.86, 1, 2.02)
    const v = hull.attributes.position
    for (let i = 0; i < v.count; i++) {
      const t = v.getZ(i) / 2.4
      v.setXYZ(
        i,
        v.getX(i) * (1 - t * 0.32),
        v.getY(i) + 0.29 * t * t,
        v.getZ(i),
      )
    }
    p.add(hull, [wood, color, '#fff6e3', wood][j], 0, -0.32 + j * 0.197, 0)
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 14; j++) {
      const point = (k) => {
        const a = (Math.PI * k) / 14,
          t = Math.cos(a)
        return [
          s * 0.995 * Math.sin(a) * (1 - t * 0.32),
          0.414 + 0.29 * t * t,
          2.32 * t,
        ]
      }
      p.rod('#ecb96e', point(j), point(j + 1), 0.047)
    }
  }
  for (let j = -8; j < 9; j++) {
    const z = j * 0.24,
      t = z / 2.4
    p.box(
      j % 2 ? '#b3743b' : '#bf8248',
      1.86 * Math.sqrt(1 - t * t) * (1 - 0.32 * t),
      0.046,
      0.225,
      0,
      0.388 + 0.29 * t * t,
      z,
      -t * 0.24,
    )
  }
  p.rod(wood, [0, 0.34, 0], [0, 5.48, 0], 0.068, 0.045)
  p.rod(wood, [0, 0.98, 0], [0, 0.98, -2.02], 0.046)
  for (let i = 0; i < 2; i++) {
    const v = [],
      idx = [],
      length = i ? 1.85 : -2.01
    for (let j = 0; j <= 12; j++) {
      const t = j / 12
      v.push(
        0.32 * Math.sin(t * Math.PI),
        1 + t * 0.16,
        length * t,
        0.32 * Math.sin(t * Math.PI),
        1 + t * 0.16 + (i ? 3.19 : 4.18) * (1 - t),
        length * t,
      )
      let b = j * 2
      if (j) idx.push(b - 2, b - 1, b, b, b - 1, b + 1)
    }
    const cloth = p.add(shape(v, idx), '#fffae6')
    const pos = cloth.attributes.position,
      c = cloth.attributes.color,
      stripe = new T.Color(color)
    for (let n = 0; n < pos.count; n++)
      if (n >= 14 && n <= 17) c.setXYZ(n, stripe.r, stripe.g, stripe.b)
  }
  p.add(shape([0, 5.5, 0, 0, 5.06, 0, 0, 5.24, -1], [0, 1, 2]), '#ed4223')
  p.finish(g, mat.solid)
  return g
}
export class Fleet {
  large = false
  get boat() {
    return this.large ? this.ship.root : this.small
  }
  get speed() {
    return this.large ? this.ship.speed : this.drift
  }
  get yaw() {
    return this.large ? this.ship.yaw : this.heading
  }
  reset() {
    this.large = false
    this.heading = 1.98
    this.drift = 0
    this.small.position.set(-10, 0, 21)
    this.ship.reset()
  }
  constructor(scene, mat) {
    this.ship = new Frigate(scene, mat)
    this.small = sailboat(scene, mat, -10, 21, '#fd5522')
    this.other = sailboat(scene, mat, 20, 16, '#07649a')
    this.other.scale.setScalar(0.71)
    this.reset()
    this.wake = new T.InstancedMesh(
      new T.CircleGeometry(0.16, 7).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({
        color: 0xb9ffff,
        transparent: true,
        opacity: 0.67,
        depthWrite: false,
      }),
      90,
    )
    this.wake.renderOrder = 3
    this.wake.frustumCulled = false
    scene.add(this.wake)
    this.dummy = new T.Object3D()
  }
  updateSmall(e, dt, keys) {
    const p = this.small.position
    if (keys) {
      this.heading +=
        dt * 1.14 * (Number(keys.has('KeyA')) - Number(keys.has('KeyD')))
      this.drift = keys.has('Space')
        ? 0
        : clamp(
            this.drift +
              4 * dt * (Number(keys.has('KeyW')) - Number(keys.has('KeyS'))),
            -3.4,
            9,
          )
    }
    this.drift = damp(this.drift, 0, 0.33, dt)
    const dx = Math.sin(this.heading),
      dz = Math.cos(this.heading),
      x = p.x + dx * dt * this.drift,
      z = p.z + dz * dt * this.drift
    if (
      navigable(x, z) &&
      !this.ship.nearHull(x, z) &&
      navigable(
        x + dx * Math.sign(this.drift) * 1.6,
        z + dz * Math.sign(this.drift) * 1.6,
      )
    )
      p.set(x, 0, z)
    else this.drift = 0
    floatBoat(this.small, e.waves, this.heading)
  }
  update(e, dt, keys) {
    this.updateSmall(e, dt, this.large ? null : keys)
    this.ship.neighbors = [this.small.position, this.other.position]
    this.ship.update(e, dt, this.large ? keys : null)
    const dx = Math.sin(this.yaw),
      dz = Math.cos(this.yaw),
      { x, z } = this.boat.position
    floatBoat(this.other, e.waves, -1.22 + 0.1 * Math.sin(e.time))
    this.wake.count = Math.min(90, Math.round(Math.abs(this.speed) * 10))
    for (let i = 0; i < this.wake.count; i++) {
      const a = (i * 0.37 + e.time * 1.9) % 6,
        b =
          (i % 2 ? 1 : -1) *
          ((this.large ? 1.69 : 0.57) + a * 0.19 + 0.18 * Math.cos(i)),
        d = (a + (this.large ? 9.4 : 1.74)) * Math.sign(this.speed)
      const w = this.dummy
      w.position.set(x - dx * d + dz * b, 0, z - dz * d - dx * b)
      w.position.y = e.waves.sample(w.position.x, w.position.z) + 0.046
      w.scale.setScalar((1 - a / 6) * 1.5)
      w.updateMatrix()
      this.wake.setMatrixAt(i, w.matrix)
    }
    this.wake.instanceMatrix.needsUpdate = true
  }
}
