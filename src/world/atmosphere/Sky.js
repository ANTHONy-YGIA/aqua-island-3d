import * as T from 'three'
import noise from '../../shaders/noise.glsl?raw'
import sky from '../../shaders/sky.frag.glsl?raw'
import { tau, random, noise as relief } from '../../utils/math.js'
import { Parts } from '../../geometries/kit.js'
export class Sky {
  constructor(scene) {
    this.scene = scene
    this.sun = new T.DirectionalLight(0xfff3cb, 2)
    this.sun.castShadow = true
    Object.assign(this.sun.shadow.camera, {
      left: -26,
      right: 26,
      top: 26,
      bottom: -26,
      near: 0.1,
      far: 118,
    })
    this.sun.shadow.camera.updateProjectionMatrix()
    this.sun.shadow.bias = -0.00032
    this.sun.shadow.normalBias = 0.042
    this.fill = new T.HemisphereLight(0xd7efff, 0xfaded2, 1.7)
    scene.add(this.sun, this.fill)
    scene.fog = new T.FogExp2(0xbcedfa, 0.004)
    const u = (this.u = {
      cutaway: { value: 0 },
      wet: { value: 0 },
      seaFog: { value: scene.fog.color },
      moon: { value: new T.Vector3() },
      sun: { value: new T.Vector3() },
      day: { value: 1 },
      cloud: { value: 0 },
      horizon: { value: new T.Color() },
      time: { value: 0 },
      flash: { value: 0 },
    })
    this.dome = new T.Mesh(
      new T.SphereGeometry(315, 40, 24),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: u,
        vertexShader: `varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: noise + sky,
      }),
    )
    this.dome.renderOrder = 5
    scene.add(this.dome)
    const r = random(18),
      p = new Parts()
    for (let j = 0; j < 9; j++) {
      const a = (j * tau) / 9 + 0.29,
        l = r(122, 173),
        x = Math.sin(a) * l,
        z = Math.cos(a) * l
      for (let i = 0; i < 11; i++) {
        const w = r(8, 24),
          height = r(5, 17)
        const g = new T.PlaneGeometry(w * 2, w * 2, 12, 12).rotateX(
            -Math.PI / 2,
          ),
          v = g.attributes.position
        for (let k = 0; k < v.count; k++) {
          const u = v.getX(k) / w,
            b = v.getZ(k) / w
          v.setY(
            k,
            height *
              (1 -
                Math.hypot(u, b) +
                0.41 * relief(u * 3 + i, b * 4 + j) +
                0.18 * relief(u * 9, b * 9)),
          )
        }
        g.computeVertexNormals()
        p.add(g, '#578a91', x + r(-22, 22), -2, z + r(-15, 15), 0, r(0, 5))
      }
    }
    const mountains = p.finish(
      scene,
      new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
    )
    this.mountains = mountains
    mountains.castShadow = false
  }
  update(e, camera, wet, depth, cut) {
    this.u.cutaway.value = Number(cut)
    this.mountains.visible = !cut && wet < 0.95
    const u = this.u,
      day = e.day,
      sunset = 1 - T.MathUtils.smoothstep(Math.abs(e.sun.y), 0.02, 0.28)
    u.moon.value.copy(e.moon)
    u.wet.value = wet
    u.sun.value.copy(e.sun)
    u.time.value = e.time
    u.cloud.value = e.cloud
    u.day.value = day
    u.flash.value = e.flash
    u.horizon.value
      .set(0x1c315e)
      .lerp(new T.Color(0xbcf5ff), day)
      .lerp(new T.Color(0xff9a66), sunset * 0.93)
    this.dome.position.copy(camera.position)
    this.sun.position.copy(e.sun.y > 0 ? e.sun : e.moon).multiplyScalar(54)
    this.sun.color
      .set(0x9fbeff)
      .lerp(new T.Color(0xfff2d4), day)
      .lerp(new T.Color(0xff9451), sunset)
    this.sun.intensity =
      (0.48 + day * 2.13) * (1 - 0.88 * e.cloud) + e.flash * 3
    this.fill.intensity =
      (0.61 + 1.31 * day) * (1 - 0.49 * e.cloud) + e.flash * 1.6
    this.fill.color.set(0x557bc1).lerp(new T.Color(0xd9f3ff), day)
    const f = this.scene.fog
    f.color
      .copy(u.horizon.value)
      .lerp(new T.Color(0x364d68), e.cloud * 0.81)
      .lerp(
        new T.Color(0x017ead).multiplyScalar(
          (0.17 + 0.83 * day) * Math.exp(-0.055 * depth) * (1 - e.rain * 0.6),
        ),
        wet,
      )
    f.density = T.MathUtils.lerp(
      e.fog + 0.002,
      0.071 + depth * 0.002 + e.rain * 0.023,
      wet,
    )
  }
}
