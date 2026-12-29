import * as T from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { profiles } from '../config/settings.js'
import fragmentShader from '../shaders/dive.frag.glsl?raw'
export function initialQuality() {
  if (navigator.hardwareConcurrency <= 4 || innerWidth < 650) return 'Bajo'
  return navigator.hardwareConcurrency < 10 ? 'Medio' : 'Alto'
}
export class Graphics {
  scene = new T.Scene()
  buffer = new T.WebGLRenderTarget(1, 1)
  constructor(canvas) {
    const r = (this.renderer = new T.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    }))
    r.toneMapping = T.ACESFilmicToneMapping
    r.shadowMap.type = T.PCFShadowMap
    r.info.autoReset = false
    this.u = {
      cutaway: {},
      frame: { value: this.buffer.texture },
      wet: {},
      depth: {},
      day: {},
      t: {},
      lightX: {},
    }
    this.quad = new FullScreenQuad(
      new T.ShaderMaterial({
        uniforms: this.u,
        vertexShader:
          'varying vec2 st; void main(){st=uv; gl_Position=vec4(position,1.);}',
        fragmentShader,
      }),
    )
  }
  resize(world, camera) {
    const r = this.renderer,
      w = innerWidth,
      h = innerHeight
    const [pixel, map, ratio, particles, segments] = profiles[world.s.quality]
    this.ratio = particles
    r.setPixelRatio(Math.min(devicePixelRatio, pixel))
    r.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const sh = world.sky.sun.shadow
    if (sh.mapSize.x !== map) {
      sh.map?.dispose()
      sh.map = null
      sh.mapSize.set(map, map)
    }
    world.ocean.resize(w, h, ratio, segments)
    const samples =
      world.s.quality === 'Ultra' ? 4 : world.s.quality === 'Alto' ? 2 : 0
    if (this.buffer.samples !== samples) {
      this.buffer.dispose()
      this.buffer.samples = samples
    }
    this.buffer.setSize(r.domElement.width, r.domElement.height)
  }
  draw(world, camera) {
    const r = this.renderer,
      e = world.env
    r.toneMappingExposure = world.s.exposure * (1 + 0.45 * (1 - e.day))
    r.info.reset()
    r.shadowMap.enabled = world.s.shadows
    world.ocean.water.visible = !world.cut
    if (!world.cut)
      world.ocean.update(r, camera, e, world.wet, world.region.tunnel)
    if (world.wet > 0.001 || world.cut) {
      const u = this.u
      u.cutaway.value = Number(world.cut)
      u.depth.value = world.depth
      u.wet.value = world.wet
      u.day.value = e.day * (1 - e.rain * 0.8)
      u.t.value = e.time
      u.lightX.value = 0.5 + e.sun.x * 0.47
      r.setRenderTarget(this.buffer)
      r.render(this.scene, camera)
      r.setRenderTarget(null)
      this.quad.render(r)
    } else r.render(this.scene, camera)
  }
  capture() {
    this.renderer.domElement.toBlob((blob) => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'Aqua-Island-' + Date.now() + '.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 3000)
    })
  }
  dispose() {
    const resources = new Set()
    this.scene.traverse((o) => {
      if (o.geometry) resources.add(o.geometry)
      if (o.material) {
        resources.add(o.material)
        if (o.material.map) resources.add(o.material.map)
      }
      if (o.isInstancedMesh) resources.add(o)
      if (o.shadow) resources.add(o.shadow)
    })
    for (const r of resources) r.dispose()
    this.buffer.dispose()
    this.quad.material.dispose()
    this.quad.dispose()
    this.renderer.dispose()
  }
}
