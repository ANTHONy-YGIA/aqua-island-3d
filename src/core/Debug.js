import * as T from 'three'
import { VertexNormalsHelper } from 'three/addons/helpers/VertexNormalsHelper.js'
import { V } from '../geometries/kit.js'
import { clock } from '../ui/panels.js'
export class Debug {
  constructor(world) {
    this.world = world
    const scene = world.scene
    this.tools = {
      axes: new T.AxesHelper(18),
      grid: new T.GridHelper(80, 40),
      lights: new T.DirectionalLightHelper(world.sky.sun, 6),
      bounds: new T.Box3Helper(new T.Box3(), 0x00ffab),
    }
    this.compare = new T.MeshNormalMaterial({ side: T.DoubleSide })
    this.lines = new T.LineSegments(
      new T.BufferGeometry(),
      new T.LineBasicMaterial({ vertexColors: true }),
    )
    this.lines.frustumCulled = false
    scene.add(...Object.values(this.tools), this.lines)
    this.select()
    this.apply()
  }
  select(item) {
    this.selected = item
    const old = this.tools.normals
    if (old) {
      old.removeFromParent()
      old.dispose()
    }
    this.object = item?.object || this.world.land.tower.children[0]
    const o = (this.proxy = new T.Mesh(
      this.object.geometry,
      this.object.material,
    ))
    o.matrixAutoUpdate = false
    const n = (this.tools.normals = new VertexNormalsHelper(o, 0.21, 0x00ff84))
    this.world.scene.add(n)
    n.visible = this.world.s.normals
  }
  apply() {
    const { scene, s } = this.world
    for (const [k, o] of Object.entries(this.tools)) o.visible = s[k]
    scene.traverse((o) => {
      if (o.isMesh && o.material.isMeshLambertMaterial)
        o.material.wireframe = s.wire
    })
    this.compare.wireframe = s.wire
    scene.overrideMaterial = s.material ? this.compare : null
    this.world.sky.dome.visible = !s.material
  }
  update() {
    const { school, s } = this.world
    if (s.lights) this.tools.lights.update()
    if (s.normals || s.bounds) {
      const o = this.object
      o.updateWorldMatrix(true, false)
      this.proxy.matrix.copy(o.matrixWorld)
      if (this.selected?.fish) {
        const m = new T.Matrix4()
        o.getMatrixAt(this.selected.fish.index, m)
        this.proxy.matrix.multiply(m)
      }
      this.proxy.updateMatrixWorld(true)
      if (s.normals) this.tools.normals.update()
      if (s.bounds) this.tools.bounds.box.setFromObject(this.proxy)
    }
    this.lines.visible = s.trails || s.vectors || s.boids
    if (!this.lines.visible) return
    const positions = [],
      colors = [],
      line = (a, b, c) => {
        positions.push(...a, ...b)
        colors.push(...c, ...c)
      }
    for (const f of school.fish) {
      if (s.trails)
        for (let i = 1; i < f.history.length; i++)
          line(f.history[i - 1], f.history[i], [0.2, 0.9, 1])
      if (s.vectors) line(f.p, V().addVectors(f.p, f.v), [0.2, 1, 0.1])
      if (s.boids)
        f.rules.forEach((a, k) =>
          line(
            f.p,
            V().copy(f.p).addScaledVector(a, 0.68),
            [
              [1, 0.12, 0.1],
              [0.96, 0.77, 0.09],
              [0.33, 0.54, 1],
            ][k],
          ),
        )
    }
    const g = this.lines.geometry
    if (!g.attributes.position) {
      for (const key of ['position', 'color'])
        g.setAttribute(
          key,
          new T.BufferAttribute(new Float32Array(240 * 26 * 6), 3),
        )
    }
    g.attributes.position.array.set(positions)
    g.attributes.color.array.set(colors)
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true
    g.setDrawRange(0, positions.length / 3)
  }
  stats(r, cam, ms) {
    const w = this.world,
      e = w.env,
      { memory, render } = r.info
    return [
      `${(1000 / ms).toFixed(1)} FPS   ${ms.toFixed(2)} ms/cuadro`,
      `${render.calls} llamadas · ${render.triangles} triángulos`,
      `${w.school.fish.length} peces · ${w.particles.count + w.fleet.wake.count + (w.school.crumbs.visible ? 48 : 0)} partículas`,
      `${memory.geometries} geometrías · ${memory.textures} texturas`,
      'XYZ  ' +
        cam.position
          .toArray()
          .map((n) => n.toFixed(1))
          .join('  '),
      `${w.depth.toFixed(2)} m · ${clock(e.s.hour)} · ${(e.wind * 16).toFixed(1)} km/h`,
    ].join('\n')
  }
}
