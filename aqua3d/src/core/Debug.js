import {
  tunnelY,
  tunnelZ,
  widthAt,
  caveX,
  caveWidth,
  caveFloor,
} from '../physics/regions.js'
import { ground } from '../world/island/height.js'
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
    this.basic = new T.MeshBasicMaterial({
      side: T.DoubleSide,
      color: 0xc5d5d7,
    })
    this.compare = new T.MeshNormalMaterial({ side: T.DoubleSide })
    this.lines = new T.LineSegments(
      new T.BufferGeometry(),
      new T.LineBasicMaterial({ vertexColors: true }),
    )
    this.lines.frustumCulled = false
    this.lines.material.depthTest = false
    this.lines.renderOrder = 10
    this.lines.material.transparent = true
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
      if (
        o.isMesh &&
        (o.material.isMeshLambertMaterial || o.material.isMeshStandardMaterial)
      )
        o.material.wireframe = s.wire
    })
    this.compare.wireframe = s.wire
    scene.overrideMaterial = s.material
      ? this.compare
      : s.simple
        ? this.basic
        : null
    this.world.sky.dome.visible = !s.material && !s.simple
  }
  update(cam) {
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
    this.lines.visible =
      s.trails ||
      s.vectors ||
      s.boids ||
      s.buoys ||
      s.curve ||
      s.colliders ||
      s.waveView ||
      s.regions ||
      s.lod ||
      s.forces
    if (!this.lines.visible) return
    const positions = [],
      colors = [],
      line = (a, b, c) => {
        positions.push(...a, ...b)
        colors.push(...c, ...c)
      }
    const w = this.world,
      o = cam.position
    const teal = [0, 1, 0.72],
      orange = [1, 0.54, 0.095],
      pink = [1, 0.07, 0.69]
    const ring = (x, y, z, r, color) => {
      const pt = (i) =>
        V(
          x + Math.cos((i * Math.PI) / 10) * r,
          y,
          z + Math.sin((i * Math.PI) / 10) * r,
        )
      for (let i = 0; i < 20; i++) line(pt(i), pt(i + 1), color)
    }
    if (s.colliders) {
      for (const b of w.land.obstacles)
        ring(b.x, ground(b.x, b.z) + 0.5, b.z, b.r, orange)
      for (let z = 27; z < 44; z++)
        for (const k of [-1, 1]) {
          const at = (t) =>
            V(caveX(t) + k * (caveWidth(t) - 0.36), caveFloor(t) + 1, t)
          line(at(z), at(z + 1), pink)
        }
    }
    if (s.curve || s.regions || s.colliders) {
      const curve = w.tunnel.path.getPoints(144)
      for (let i = 1; i < curve.length; i++) {
        if (s.curve) line(curve[i - 1], curve[i], orange)
        if (s.regions || s.colliders)
          for (const k of [-1, 1]) {
            const pt = (x) =>
              V(
                x,
                tunnelY(x) + 1,
                tunnelZ(x) + k * (widthAt(x) - (s.colliders ? 0.57 : 0)),
              )
            line(pt(curve[i - 1].x), pt(curve[i].x), teal)
          }
      }
    }
    if (s.regions) {
      for (const [x, y, z, r] of [
        [-8, 1, -7, 28],
        [104, 1, -4, 22],
        [27, -8, 42, 8],
        [-23, -7, 36, 9],
        [98, 2, 2, 5],
      ])
        ring(x, y, z, r, pink)
    }
    if (s.lod)
      for (const r of [30, 60]) ring(o.x, 0, o.z, r, r === 30 ? teal : orange)
    if (s.buoys)
      for (const p of w.fleet.ship.points) {
        ring(p.x, p.y, p.z, 0.54, orange)
        line(p, V(p.x, p.y + 3, p.z), teal)
      }
    if (s.waveView) {
      const wave = (x) => V(x, w.env.waves.sample(x, 19), 19)
      for (let x = -26; x < 60; x += 0.125) line(wave(x), wave(x + 0.125), pink)
    }
    for (const f of school.fish) {
      if (s.forces && f.escape.lengthSq() > 0.01)
        line(f.p, V().copy(f.p).addScaledVector(f.escape, 0.76), pink)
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
          new T.BufferAttribute(new Float32Array(240 * 100 * 6), 3),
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
    if (!this.gpu) {
      const gl = r.getContext(),
        ext = gl.getExtension('WEBGL_debug_renderer_info')
      this.gpu = ext
        ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        : 'GPU no expuesta'
    }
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
      w.region.name + ' · ' + w.s.quality,
      w.pelagic.animals.length +
        w.benthos.mixers.length / 8 +
        w.reef.fauna.length +
        w.benthos.crabs.length +
        w.school.fish.length +
        3 +
        ' entidades de fauna y flota activa',
      this.gpu,
    ].join('\n')
  }
}
