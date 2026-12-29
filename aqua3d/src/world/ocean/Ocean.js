import * as T from 'three'
import vertexShader from '../../shaders/water.vert.glsl?raw'
import frag from '../../shaders/water.frag.glsl?raw'
import noise from '../../shaders/noise.glsl?raw'
import { V } from '../../geometries/kit.js'
export class Ocean {
  mirror = new T.PerspectiveCamera()
  clip = [new T.Plane(V(0, 1, 0), 0.05)]
  target = new T.WebGLRenderTarget(1, 1)
  constructor(scene, env, bathy) {
    this.scene = scene
    this.u = {
      bands: { value: env.waves.bands },
      chop: { value: 0 },
      time: {},
      day: {},
      moon: { value: env.moon },
      sun: { value: env.sun },
      cloud: {},
      opacity: {},
      wind: {},
      wet: {},
      fog: {},
      tint: { value: new T.Color() },
      bathy: { value: bathy },
      horizon: { value: scene.fog.color },
      reflection: { value: this.target.texture },
      mirrorVP: { value: new T.Matrix4() },
      mirrorOn: {},
    }
    const material = new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader,
      fragmentShader: noise + frag,
      transparent: true,
      side: T.DoubleSide,
      forceSinglePass: true,
      depthWrite: false,
    })
    this.advanced = material
    this.basic = new T.MeshStandardMaterial({
      color: 0x197d99,
      transparent: true,
      opacity: 0.85,
      side: T.DoubleSide,
    })
    this.water = new T.Mesh(undefined, material)
    this.water.frustumCulled = false
    this.water.renderOrder = 1
    scene.add(this.water)
  }
  resize(w, h, ratio, segments) {
    this.saved = false
    this.ratio = ratio
    this.target.setSize(
      Math.max(1, Math.round(w * ratio)),
      Math.max(1, Math.round(h * ratio)),
    )
    this.water.geometry.dispose()
    const g = new T.PlaneGeometry(120, 120, segments, segments).rotateX(
        -Math.PI / 2,
      ),
      p = g.attributes.position
    const stretch = (x) =>
      x + Math.sign(x) * Math.max(0, Math.abs(x) - 43) ** 2 * 0.86
    for (let i = 0; i < p.count; i++)
      p.setXYZ(i, stretch(p.getX(i)), 0, stretch(p.getZ(i)))
    this.water.geometry = g
  }
  update(renderer, cam, e, wet, tunnel) {
    const u = this.u
    this.water.material =
      e.s.advancedWater || tunnel ? this.advanced : this.basic
    this.water.position.set(
      Math.round(cam.position.x / 8) * 8,
      0,
      Math.round(cam.position.z / 8) * 8,
    )
    u.chop.value = e.waves.chop
    u.time.value = e.time
    u.wind.value = e.wind
    u.cloud.value = e.cloud
    u.day.value = e.day
    u.wet.value = wet
    u.fog.value = e.fog
    u.tint.value.set(e.s.color)
    u.opacity.value = e.s.opacity
    u.mirrorOn.value = 0
    if (
      !e.s.advancedWater ||
      !this.ratio ||
      !e.s.reflection ||
      cam.position.y < 0.32 ||
      e.s.material
    ) {
      this.saved = false
      return
    }
    if (
      this.ratio < 0.5 &&
      this.saved &&
      this.previous.equals(cam.matrixWorld)
    ) {
      this.saved = false
      u.mirrorOn.value = 1
      return
    }
    this.previous ??= new T.Matrix4()
    this.previous.copy(cam.matrixWorld)
    this.saved = true
    const m = this.mirror
    m.copy(cam)
    m.position.y *= -1
    const d = cam.getWorldDirection(V())
    d.y *= -1
    m.up.set(0, -1, 0)
    m.lookAt(d.add(m.position))
    m.updateMatrixWorld()
    u.mirrorVP.value.multiplyMatrices(m.projectionMatrix, m.matrixWorldInverse)
    const wasVisible = this.reefLayer.visible
    this.reefLayer.visible = false
    this.water.visible = false
    renderer.setRenderTarget(this.target)
    renderer.clippingPlanes = this.clip
    renderer.shadowMap.autoUpdate = false
    renderer.render(this.scene, m)
    renderer.shadowMap.autoUpdate = true
    renderer.clippingPlanes = []
    renderer.setRenderTarget(null)
    this.reefLayer.visible = wasVisible
    this.water.visible = true
    u.mirrorOn.value = 1
  }
  dispose() {
    this.advanced.dispose()
    this.basic.dispose()
    this.target.dispose()
    this.u.bathy.value.dispose()
  }
}
