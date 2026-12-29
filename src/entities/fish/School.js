import * as T from 'three'
import { Parts, shape, V } from '../../geometries/kit.js'
import { random } from '../../utils/math.js'
import { SpatialGrid, steer, constrain } from './Boids.js'
import { ground } from '../../world/island/height.js'
const species = [
  [
    'Pez payaso',
    'Franjas blancas y cuerpo naranja. Busca refugio entre las anémonas del arrecife.',
    '#ff7216',
    '#fff5cb',
    0.56,
    1.28,
  ],
  [
    'Cirujano azul',
    'Nada en grupo y se alimenta de algas. Su cola amarilla contrasta con el lomo azul.',
    '#2166ec',
    '#ffda12',
    0.76,
    1.65,
  ],
  [
    'Pez mariposa',
    'Cuerpo comprimido y bandas verticales que disimulan el contorno del ojo.',
    '#ffce19',
    '#25213a',
    0.64,
    1.06,
  ],
  [
    'Antia',
    'Pequeño pez de arrecife que se agrupa para capturar plancton en suspensión.',
    '#f43879',
    '#ffab34',
    0.43,
    1.84,
  ],
  [
    'Jurel',
    'Cazador de aguas abiertas, de cuerpo plateado y aleta caudal bifurcada.',
    '#70d7d4',
    '#244b69',
    1.09,
    2.1,
  ],
  [
    'Pez linterna',
    'Habita en aguas profundas. Los fotóforos se distribuyen a lo largo del vientre.',
    '#376088',
    '#8effde',
    0.56,
    1.05,
  ],
]
const homes = [
  [0, -4.56, 26],
  [3, -3, 24],
  [-2, -5.3, 28],
  [-12, -3, 23],
  [28, -7.34, 44],
  [47, -6.7, 12.4],
  [53, -6.3, 0.4],
  [49, -3.6, 6],
  [25, -6.5, 47],
  [97, -4, 27],
  [-23, -8.35, 37],
  [38, -13, 34],
]
function fishGeometry(k) {
  const p = new Parts(),
    [, , base, accent] = species[k],
    h = k === 4 ? 0.24 : 0.34
  if (k === 5)
    for (let j = 0; j < 6; j++)
      for (const s of [-1, 1])
        p.oval(
          '#92fff6',
          0.031,
          0.034,
          0.03,
          s * 0.136,
          -0.106,
          0.34 - j * 0.116,
        )
  const body = p.add(
    new T.SphereGeometry(1, 18, 32).rotateX(Math.PI / 2).scale(0.165, h, 0.76),
    base,
  )
  const v = body.attributes.position,
    c = body.attributes.color
  for (let i = 0; i < v.count; i++) {
    const z = v.getZ(i),
      y = v.getY(i)
    v.setX(i, v.getX(i) * (1 + z * 0.54))
    v.setY(i, y * (1 + z * 0.44))
    const tone = new T.Color(base).lerp(
      new T.Color('#fff5d1'),
      Math.max(0, -y - 0.08) * 1.35,
    )
    c.setXYZ(i, tone.r, tone.g, tone.b)
    const nx = v.getX(i) / 0.027,
      ny = v.getY(i) / (h * h),
      nz = z / 0.577
    const length = Math.hypot(nx, ny, nz)
    body.attributes.normal.setXYZ(i, nx / length, ny / length, nz / length)
  }
  // Aleta caudal de dos lóbulos y muesca central, orientada hacia -Z.
  p.add(
    shape(
      [0, 0, -0.58, 0, 0.32, -1.04, 0, 0, -0.88, 0, -0.32, -1.04],
      [0, 1, 2, 0, 2, 3],
    ),
    accent,
  )
  p.add(
    shape(
      [0, h * 0.72, 0.22, 0, h * 1.45, -0.24, 0, h * 0.45, -0.48],
      [0, 1, 2],
    ),
    base,
  )
  for (const s of [-1, 1]) {
    p.add(
      new T.SphereGeometry(1, 7, 5).scale(0.052, 0.066, 0.066),
      '#fff7cb',
      0.128 * s,
      0.078,
      0.473,
    )
    p.add(
      new T.SphereGeometry(1, 7, 5).scale(0.033, 0.055, 0.055),
      '#112036',
      0.167 * s,
      0.078,
      0.483,
    )
    p.oval('#f1faff', 0.009, 0.012, 0.013, 0.198 * s, 0.095, 0.496)
    p.rod(
      '#4e392c',
      [s * 0.055, -0.046, 0.721],
      [s * 0.008, -0.045, 0.756],
      0.009,
    )
    p.add(
      shape(
        [s * 0.155, 0.03, 0.19, s * 0.17, -0.13, 0, s * 0.37, -0.14, -0.29],
        [0, 1, 2],
      ),
      accent,
    )
  }
  const geometry = p.build()
  const markings = new Float32Array(geometry.attributes.position.count)
  // Las aletas, ojos y boca conservan su color propio.
  if (k < 3) markings.fill(k + 1, 0, v.count)
  geometry.setAttribute('marking', new T.BufferAttribute(markings, 1))
  return geometry
}
export class School {
  grid = new SpatialGrid()
  obstacles = new SpatialGrid()
  fish = []
  timer = 0
  foodTime = 0
  dummy = new T.Object3D()
  constructor(scene, mat, rocks, s) {
    this.s = s
    this.models = species.map((spec, k) => {
      const m = new T.InstancedMesh(fishGeometry(k), mat.fish, 240)
      m.frustumCulled = false
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      m.userData = { name: spec[0], info: spec[1], members: [] }
      scene.add(m)
      return m
    })
    this.obstacles.rebuild(rocks)
    this.crumbs = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.046),
      new T.MeshBasicMaterial({ color: 0xffbb3a }),
      48,
    )
    this.crumbs.frustumCulled = false
    scene.add(this.crumbs)
    this.crumbs.visible = false
    this.populate()
  }
  populate() {
    this.fish = []
    this.timer = 0
    for (const m of this.models) {
      m.count = 0
      m.userData.members = []
    }
    const r = random(982)
    for (let i = 0; i < this.s.fish; i++) {
      const school = i % this.s.schools,
        k = school >= 10 ? 5 : school % 5,
        home = V(...homes[school])
      const p = home.clone().add(V(r(-4, 4), r(-1.3, 1.3), r(-1.8, 1.8))),
        v = V(r(0.6, 1.3) * (school % 2 ? -1 : 1), 0, r(-0.5, 0.5))
      if (ground(p.x, p.z) > -1.75) p.copy(home)
      constrain(p, v)
      const m = this.models[k],
        f = {
          id: i,
          school,
          p,
          v,
          home,
          force: V(),
          rules: [V(), V(), V()],
          escape: V(),
          prior: V(),
          scale: r(0.77, 1.22) * species[k][4],
          speed: r(0.79, 1.24) * species[k][5],
          m,
          index: m.count++,
          history: [],
        }
      this.fish.push(f)
      m.userData.members.push(f)
    }
    this.draw()
  }
  feed(camera) {
    this.food = camera
      .getWorldDirection(V())
      .multiplyScalar(4.6)
      .add(camera.position)
    if (ground(this.food.x, this.food.z) > -2 || camera.position.y > 1)
      this.food.copy(this.fish[0].p)
    this.food.y = Math.min(-1, this.food.y + 0.7)
    this.foodTime = 8
    this.crumbs.visible = true
  }
  step(dt, camera, t) {
    const player = camera.position
    if (this.foodTime > 0) {
      this.foodTime -= dt
      this.food.y = Math.max(
        ground(this.food.x, this.food.z) + 0.5,
        this.food.y - dt * 0.22,
      )
      this.crumbs.visible = this.foodTime > 0
    }
    this.grid.rebuild(this.fish)
    for (const f of this.fish)
      steer(
        f,
        this.grid,
        this.obstacles,
        player,
        this.foodTime > 0 ? this.food : null,
        t,
        this.predators,
        this.s.schooling,
      )
    this.timer += dt
    for (const f of this.fish) {
      f.v
        .addScaledVector(f.force, dt)
        .clampLength(f.speed * 0.52, f.speed * 1.34)
      f.prior.copy(f.p)
      f.p.addScaledVector(f.v, dt)
      constrain(f.p, f.v)
      if (ground(f.p.x, f.p.z) > -1.5) {
        f.p.copy(f.prior)
        f.v.negate()
      }
      if (this.s.trails && this.timer > 0.16) {
        f.history.push(f.p.clone())
        if (f.history.length > 22) f.history.shift()
      }
    }
    if (this.timer > 0.16) this.timer = 0
  }
  draw() {
    const d = this.dummy
    for (const { p, v, scale, m, index } of this.fish) {
      d.position.copy(p)
      d.scale.setScalar(scale)
      d.lookAt(p.x + v.x, p.y + v.y, p.z + v.z)
      d.updateMatrix()
      m.setMatrixAt(index, d.matrix)
    }
    for (const m of this.models) {
      m.instanceMatrix.needsUpdate = true
      m.boundingSphere = null
    }
    if (this.crumbs.visible) {
      for (let i = 0; i < 48; i++) {
        d.position.copy(this.food)
        d.position.x += 0.56 * Math.sin(7 * i)
        d.position.y += 0.42 * Math.sin(i * 2 + this.foodTime)
        d.position.z += 0.49 * Math.cos(i)
        d.scale.setScalar(Math.min(1, this.foodTime * 0.5))
        d.updateMatrix()
        this.crumbs.setMatrixAt(i, d.matrix)
      }
      this.crumbs.instanceMatrix.needsUpdate = true
    }
  }
}
