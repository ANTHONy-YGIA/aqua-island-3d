import { lookouts } from '../../config/places.js'
import noise from '../../shaders/noise.glsl?raw'
import * as T from 'three'
import { Parts, mesh, group } from '../../geometries/kit.js'
import { sign } from '../../world/tunnel/Tunnel.js'
import { ground } from '../../world/island/height.js'
const alloy = '#31616b',
  enamel = '#efebda',
  brass = '#dea75c'
export function station(scene, mat) {
  for (const [x, z, h] of lookouts) {
    const platform = new Parts()
    for (let k = -7; k <= 7; k++)
      platform.box('#ffdba8', 0.328, 0.22, 4.2, k * 0.333, -0.11, 0)
    for (let k = -2; k <= 2; k++) {
      platform.rod('#edcc99', [k * 1.2, -0.53, 2], [k * 1.2, 1, 2], 0.064)
      for (const s of [-1, 1])
        platform.rod('#ffe0ba', [s * 2.45, -0.53, k], [s * 2.45, 1, k], 0.064)
    }
    for (const y of [0.46, 1.02]) {
      platform.box('#edcc99', 5, 0.09, 0.09, 0, y, 2)
      for (const s of [-1, 1])
        platform.box('#edcc99', 0.09, 0.09, 4, 2.45 * s, y, 0)
    }
    platform.finish(scene, mat.wood, x, h, z)
  }
  const s = group(scene, 98, 1.91, 2),
    p = new Parts(),
    glass = new Parts()
  p.box(alloy, 10, 0.26, 8.4, 0, -0.13, 0)
  for (let i = -9; i <= 9; i++)
    p.box('#8da7a4', 0.49, 0.022, 7.91, i * 0.5, 0, 0)
  for (const k of [-1, 1]) {
    p.box(enamel, 9.6, 0.85, 0.16, 0, 0.43, k * 4)
    glass.box('#72d2d7', 9.5, 2.93, 0.055, 0, 2.24, k * 4)
    for (let i = -2; i <= 2; i++)
      p.box(alloy, 0.18, 4.23, 0.23, i * 2.35, 2.1, k * 4)
    for (const j of [-1, 1]) {
      p.box(enamel, 0.22, 4.12, 2.77, k * 4.8, 2.05, j * 2.615)
      p.box(alloy, 0.12, 1.22, 1.92, k * 4.96, 1.73, j * 2.64)
      glass.box('#5e9fbc', 0.14, 1, 1.71, k * 5, 1.73, j * 2.64)
      for (const h of [0.84, 2.61])
        p.box(brass, 0.24, 0.075, 2.24, k * 4.98, h, j * 2.64)
      for (let q = -1; q <= 1; q++)
        p.box(enamel, 0.18, 1.23, 0.035, k * 5.03, 1.73, j * 2.64 + q * 0.51)
      p.box(alloy, 0.48, 3, 0.19, k * 4.8, 1.5, j * 1.24)
      p.box(alloy, 1.45, 0.93, 0.74, k * 2.6, 0.465, j * 3.52)
      p.box('#56cbbd', 1.32, 0.62, 0.11, k * 2.6, 1.28, j * 3.69, -j * 0.28)
    }
    p.box(alloy, 0.49, 1.34, 8, k * 4.8, 3.45, 0)
    sign(
      s,
      k < 0 ? '02    ESTACIÓN DEL ARRECIFE' : '01    GALERÍA   ·   72 m',
      k * 5.06,
      3.29,
      0,
      (k * Math.PI) / 2,
      4.43,
    )
    sign(
      s,
      k < 0
        ? '←  LABORATORIO MARINO   ·   SALIDA  →'
        : '←  MUELLE    /    ACCESO AL TÚNEL  →',
      0,
      2.1,
      k * 3.74,
      k < 0 ? 0 : Math.PI,
      5,
    )
    p.box(brass, 10.63, 0.21, 0.18, 0, 4.11, k * 4.5)
  }
  p.box(enamel, 10.62, 0.25, 9, 0, 4.15, 0)
  for (let i = -2; i <= 2; i++)
    p.box('#223f55', 1.76, 0.13, 6, i * 1.86, 4.65, 0, 0.11)
  p.rod(alloy, [0, 4, 0], [0, 8, 0], 0.11, 0.04)
  p.oval('#fff7dc', 0.81, 0.81, 0.81, 0, 6.4, 0)
  const house = p.finish(s, mat.interior)
  house.userData = {
    name: 'Estación del Arrecife',
    info: 'Observatorio marino. Al oeste queda la galería seca y al sur el segundo embarcadero.',
  }
  glass.finish(
    s,
    new T.MeshStandardMaterial({
      transparent: true,
      opacity: 0.31,
      roughness: 0.17,
      vertexColors: true,
      depthWrite: false,
    }),
  ).castShadow = false
  for (const k of [-1, 1]) p.box(enamel, 0.28, 0.08, 6, k * 2, 3.98, 0)
  p.finish(s, mat.lamp)
  const lamp = new T.PointLight(0xffe4b2, 13, 8)
  lamp.position.y = 3.3
  s.add(lamp)
  const dock = group(scene, 104, 0, 0)
  for (let j = 0; j < 61; j++)
    p.box(
      '#ffefdc',
      j >= 50 ? 5.3 : 2.65,
      0.18,
      0.281,
      0,
      0.92,
      10.35 + j * 0.29,
    )
  for (let i = 0; i < 6; i++)
    for (const k of [-1, 1]) {
      const z = 11.1 + i * 2.94,
        x = k * (i < 5 ? 1.23 : 2.44)
      p.rod('#dec1a0', [x, ground(104 + x, z) - 0.45, z], [x, 1.52, z], 0.16)
      p.tube('#ffffff', 0.18, 0.18, 0.1, 10, x, 1.41, z)
    }
  p.finish(dock, mat.wood)
  const bridge = group(scene, -23, 0, -1)
  for (let j = -15; j <= 15; j++)
    p.box('#ffe3c4', 0.38, 0.18, 2.35, j * 0.4, 2.19, 0)
  for (const k of [-1, 1]) {
    p.box('#ecbc99', 12.4, 0.24, 0.22, 0, 2.01, k)
    p.box('#ffe5d0', 12.4, 0.13, 0.12, 0, 3.27, k * 1.1)
    for (let i = -3; i <= 3; i++)
      p.tube('#fdd9b4', 0.083, 0.11, 3.35, 8, i * 2, 1.73, k * 1.1)
  }
  p.finish(bridge, mat.wood)
  const flow = new T.ShaderMaterial({
    uniforms: { t: mat.uniforms.clock, day: mat.uniforms.solar },
    transparent: true,
    side: T.DoubleSide,
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:
      noise +
      `varying vec2 st;uniform float t,day;void main(){
 float edge=abs(st.x-.5)*2.;
 vec2 uv=vec2(st.x*11.,st.y*5.+t*3.45);
 float flow=fbm(uv+noise2(uv*2.));
 float flecks=noise2(uv*vec2(5.,3.));
 float froth=smoothstep(.39,.79,flow+flecks*.17)+.39*(1.-smoothstep(.02,.22,st.y));
 float alpha=(1.-smoothstep(.69,1.,edge+.16*flow))*(.43+.49*froth);
 gl_FragColor=vec4(mix(vec3(.055,.257,.28),vec3(.91,.98,.97),min(1.,froth))*(.13+day*.81),alpha);
 #include <colorspace_fragment>
 }`,
  })
  const g = new T.PlaneGeometry(3.35, 11, 24, 32),
    v = g.attributes.position
  for (let i = 0; i < v.count; i++) {
    const h = g.attributes.uv.getY(i)
    v.setXYZ(
      i,
      v.getX(i) * (1.25 - 0.32 * h) + 0.11 * Math.cos(13 * h),
      0.65 + 11.8 * h,
      -5.26 - 5.22 * h * h + 0.09 * Math.sin(v.getX(i) * 14),
    )
  }
  mesh(scene, g, flow, -23, 0, 0).castShadow = false
  const pool = new T.MeshStandardMaterial({
    color: 0x327372,
    roughness: 0.28,
    transparent: true,
    opacity: 0.86,
  })
  mesh(
    scene,
    new T.SphereGeometry(1, 40, 14).scale(1.63, 0.16, 5.65),
    pool,
    -23,
    1.13,
    -1.3,
  ).rotation.x = -0.055
  for (let j = 0; j < 42; j++) {
    const a = j * 2.4,
      sign = j % 2 ? 1 : -1
    const x = -23 + sign * (1.57 + 0.37 * Math.sin(a)),
      z = -6.7 + j * 0.25
    const size = 0.29 + 0.19 * Math.cos(a)
    p.add(
      new T.IcosahedronGeometry(size, 1),
      '#bfb6a6',
      x,
      ground(x, z) - 0.032,
      z,
      0,
      a,
    )
  }
  p.finish(scene, mat.rock)
  return lamp
}
