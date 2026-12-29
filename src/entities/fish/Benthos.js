import * as T from 'three'
import { V, group, Parts, mesh } from '../../geometries/kit.js'
import { ground } from '../../world/island/height.js'
import { tau } from '../../utils/math.js'
// Esqueleto de tres articulaciones por brazo. Pesos lineales entre huesos vecinos.
function arm(material) {
  const g = new T.CylinderGeometry(0.094, 0.013, 1.02, 7, 12).translate(
    0,
    -0.51,
    0,
  )
  const ids = [],
    weights = []
  for (let i = 0; i < g.attributes.position.count; i++) {
    const k = T.MathUtils.clamp(
        (-g.attributes.position.getY(i) * 2) / 1.02,
        0,
        1.9999,
      ),
      j = Math.floor(k)
    ids.push(j, j + 1, 0, 0)
    weights.push(1 - (k - j), k - j, 0, 0)
  }
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4))
  const bones = [new T.Bone(), new T.Bone(), new T.Bone()]
  for (let i = 1; i < 3; i++) {
    bones[i - 1].add(bones[i])
    bones[i].position.y = -0.51
    bones[i].name = 'joint' + i
  }
  const m = new T.SkinnedMesh(g, material)
  m.add(bones[0])
  m.bind(new T.Skeleton(bones))
  m.frustumCulled = false
  const mixer = new T.AnimationMixer(m)
  mixer
    .clipAction(
      new T.AnimationClip('Flexión', 3, [
        new T.NumberKeyframeTrack(
          '.bones[joint1].rotation[x]',
          [0, 1.5, 3],
          [-0.92, -0.32, -0.92],
        ),
        new T.NumberKeyframeTrack(
          '.bones[joint2].rotation[x]',
          [0, 1.5, 3],
          [0.19, -0.64, 0.19],
        ),
      ]),
    )
    .play()
  return { m, mixer }
}
export class Benthos {
  mixers = []
  crabs = []
  constructor(scene, mat) {
    const p = new Parts(),
      rubber = new T.MeshStandardMaterial({ color: 0xd46643 })
    for (const [x, z] of [
      [1, 29],
      [26, 48],
      [-23, 39],
    ]) {
      const g = group(scene, x, ground(x, z) + 0.49, z)
      g.userData = {
        name: 'Pulpo',
        info: 'Ocho brazos flexibles exploran el sustrato rocoso. Cada brazo usa una cadena de tres huesos.',
      }
      p.add(
        new T.SphereGeometry(1, 24, 18).scale(0.323, 0.387, 0.33),
        '#b65233',
        0,
        0.113,
        -0.086,
      )
      p.oval('#bc633a', 0.304, 0.169, 0.241, 0, -0.08, 0.091)
      for (const s of [-1, 1]) {
        p.oval('#c66a48', 0.132, 0.129, 0.115, 0.201 * s, 0.064, 0.175)
        p.oval('#e6ad53', 0.079, 0.068, 0.063, 0.225 * s, 0.08, 0.238)
        p.oval('#211823', 0.062, 0.017, 0.049, 0.233 * s, 0.082, 0.261)
        p.oval('#fdf6cf', 0.013, 0.011, 0.014, 0.215 * s, 0.094, 0.308)
        for (let i = 0; i < 17; i++) {
          const a = i * 2.4,
            b = 0.5 + 0.062 * i
          p.oval(
            i % 2 ? '#dd8c5b' : '#9c4229',
            0.027,
            0.022,
            0.024,
            0.318 * s * Math.abs(Math.sin(b) * Math.cos(a)),
            0.113 + 0.385 * Math.cos(b),
            -0.086 + 0.328 * Math.sin(b) * Math.sin(a),
          )
        }
      }
      p.finish(g, mat.solid)
      for (let i = 0; i < 8; i++) {
        const { m, mixer } = arm(rubber)
        g.add(m)
        m.rotation.order = 'YXZ'
        m.rotation.y = (i * tau) / 8
        m.rotation.x = -0.88
        this.mixers.push({ g, mixer, phase: i * 0.24, m })
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = 1 + (i % 5) * 2,
        z = 23 + i * 0.66
      const g = group(scene, x, 0, z)
      p.oval('#ed6437', 0.216, 0.11, 0.16, 0, 0, 0)
      for (let s of [-1, 1]) {
        for (let k = 0; k < 4; k++)
          p.rod(
            '#ef642c',
            [0, 0.02, k * 0.056 - 0.1],
            [s * 0.32, -0.1, k * 0.07 - 0.12],
            0.027,
            0.008,
          )
        p.oval('#201213', 0.024, 0.027, 0.024, s * 0.092, 0.091, 0.11)
        p.oval('#fe7349', 0.073, 0.074, 0.118, s * 0.19, 0.04, 0.18)
      }
      p.finish(g, mat.solid)
      g.userData = {
        name: 'Cangrejo',
        info: 'Recorre lateralmente los claros entre corales.',
      }
      this.crabs.push({ g, x, z })
    }
  }
  update(t, eye) {
    for (const { g, mixer, phase } of this.mixers) {
      g.visible = eye.distanceToSquared(g.position) < 525
      if (g.visible) mixer.setTime(t + phase)
    }
    for (const { g, x, z } of this.crabs) {
      g.visible = eye.distanceToSquared(g.position) < 270
      if (g.visible) {
        const a = x + 0.64 * Math.sin(t * 1.16 + z)
        g.position.set(a, ground(a, z) + 0.105, z)
      }
    }
  }
  dispose() {
    for (const { m, mixer } of this.mixers) {
      mixer.stopAllAction()
      mixer.uncacheRoot(m)
      m.skeleton.dispose()
    }
  }
}
