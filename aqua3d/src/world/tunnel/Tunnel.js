import * as T from 'three'
import { group, Parts, shape, mesh, V } from '../../geometries/kit.js'
import { tunnelY, tunnelZ, widthAt, west, east } from '../../physics/regions.js'
import { ground } from '../island/height.js'
import glassFragment from '../../shaders/glass.frag.glsl?raw'
const frame = '#274453',
  bolt = '#c3d1ce',
  light = '#88ffef'
export function sign(parent, text, x, y, z, yaw, size = 3) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 160
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#0b2735'
  ctx.fillRect(0, 0, 1024, 160)
  ctx.strokeStyle = '#70dacb'
  ctx.lineWidth = 6
  ctx.strokeRect(8, 8, 1008, 144)
  ctx.fillStyle = '#eef4e4'
  ctx.font = 'bold 56px Segoe UI'
  ctx.textAlign = 'center'
  ctx.fillText(text, 512, 99, 952)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const s = mesh(
    parent,
    new T.PlaneGeometry(size, size / 6.4),
    new T.MeshBasicMaterial({ map, toneMapped: false, fog: false }),
    x,
    y,
    z,
  )
  s.rotation.y = yaw
  s.castShadow = false
  return s
}
function arch(x, t) {
  const a = t * Math.PI
  return [
    x,
    tunnelY(x) + 1.45 + 2.35 * Math.sin(a),
    tunnelZ(x) - widthAt(x) * Math.cos(a),
  ]
}
function sweep(section, steps = 144) {
  const vertices = [],
    indices = []
  for (let i = 0; i <= steps; i++) {
    const ring = section(west + ((east - west) * i) / steps)
    for (let j = 0; j < ring.length; j++) {
      const b = vertices.length / 3,
        k = b - ring.length
      vertices.push(...ring[j])
      if (i && j) indices.push(k - 1, b - 1, k, b - 1, b, k)
    }
  }
  return shape(vertices, indices)
}
function edge(x, s, height = 0, inset = 0) {
  return [x, tunnelY(x) + height, tunnelZ(x) + s * (widthAt(x) - inset)]
}
export class Tunnel {
  constructor(scene, mat) {
    const g = (this.root = group(scene)),
      p = new Parts(),
      lightParts = new Parts()
    const glass = new T.ShaderMaterial({
      uniforms: { solar: mat.uniforms.solar },
      vertexShader: `varying vec3 N,P;void main(){vec4 v=modelViewMatrix*vec4(position,1.);P=-v.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*v;}`,
      fragmentShader: glassFragment,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
      forceSinglePass: true,
    })
    const pane = mesh(
      g,
      sweep((x) => [
        edge(x, -1),
        ...Array.from({ length: 33 }, (_, j) => arch(x, j / 32)),
        edge(x, 1),
      ]),
      glass,
    )
    pane.castShadow = false
    pane.renderOrder = 2
    // Revestimiento con coordenadas continuas que siguen la curva y sus ensanches.
    const deck = sweep((x) => [edge(x, -1), edge(x, 1)])
    const uv = []
    for (let i = 0; i <= 144; i++) {
      const x = west + i * 0.5
      for (const sign of [-1, 1])
        uv.push((x - west) * 0.38, sign * widthAt(x) * 0.38)
    }
    deck.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const floorMat = new T.MeshStandardMaterial({
      ...mat.textures.pbr('wood'),
      color: 0xe6ded1,
      roughness: 0.73,
      side: T.DoubleSide,
      fog: false,
      emissive: 0x231e19,
    })
    floorMat.normalScale.setScalar(0.27)
    floorMat.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying vec2 stripUV;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
       #include <begin_vertex>
       stripUV=uv;
      `,
        )
      shader.fragmentShader =
        'varying vec2 stripUV;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
       float pools=pow(.5+.5*cos(6.283185*stripUV.x/1.52),4.);
       outgoingLight*=1.31+.48*pools;
       outgoingLight+=vec3(.016,.052,.054)*smoothstep(.4,.93,abs(stripUV.y))*(.58+pools);
       #include <opaque_fragment>
      `,
        )
    }
    mesh(g, deck, floorMat)
    p.add(
      sweep((x) => [
        edge(x, -1),
        edge(x, -1, -0.35),
        edge(x, 1, -0.35),
        edge(x, 1),
      ]),
      frame,
    )
    for (let i = 0; i < 144; i++) {
      const x = west + i * 0.5,
        b = x + 0.5
      for (const s of [-1, 1]) {
        p.rod('#b8c4bd', edge(x, s, 0.97, 0.25), edge(b, s, 0.97, 0.25), 0.039)
        p.rod(
          frame,
          edge(x, s, 0.18, 0.14),
          edge(b, s, 0.18, 0.14),
          0.15,
          0.15,
          6,
        )
        lightParts.rod(
          light,
          edge(x, s, 0.244, 0.27),
          edge(b, s, 0.244, 0.27),
          0.027,
        )
        lightParts.rod(
          '#ffce87',
          edge(x, s, 0.018, 0.57),
          edge(b, s, 0.018, 0.57),
          0.019,
        )
        if (i % 3 === 0)
          p.rod(frame, edge(x, s, 0, 0.25), edge(x, s, 0.99, 0.25), 0.04)
        for (let h = 1; h < 3; h++)
          p.rod(
            bolt,
            edge(x, s, 0.31 * h, 0.25),
            edge(b, s, 0.31 * h, 0.25),
            0.01,
          )
      }
      if (i % 2 === 0)
        p.rod(frame, edge(x, -1, 0.004), edge(x, 1, 0.004), 0.007)
    }
    for (let x = west; x <= east; x += 4) {
      const gate = x === west || x === east,
        r = gate ? 0.27 : 0.073
      for (let j = 0; j < 32; j++) {
        const a = arch(x, j / 32),
          b = arch(x, (j + 1) / 32)
        p.rod(gate ? '#d2cabc' : frame, a, b, r, r, 8)
        if (j === 6 || j === 25) lightParts.rod(light, a, b, r + 0.009)
      }
      for (const s of [-1, 1]) {
        p.rod(frame, edge(x, s, -0.31), edge(x, s, 1.45), r)
        const a = edge(x, s, -0.27, 0.46),
          bottom = ground(a[0], a[2])
        if (bottom < a[1])
          p.rod('#37505c', a, [a[0], bottom - 0.5, a[2]], 0.23, 0.38, 12)
        if (x >= 48 && x <= 52) {
          p.box(
            '#835233',
            2.6,
            0.12,
            0.54,
            x,
            tunnelY(x) + 0.46,
            tunnelZ(x) + s * 2.7,
          )
          for (const a of [-1, 1])
            p.box(
              frame,
              0.1,
              0.47,
              0.45,
              x + a,
              tunnelY(x) + 0.22,
              tunnelZ(x) + s * 2.7,
            )
        }
      }
      if (gate || x === 46 || x === 54)
        for (const s of [-1, 1])
          sign(
            g,
            s < 0
              ? 'ARRECIFE   →    ' + (86 - x) + ' m'
              : x - 14 + ' m    ←   MOLINO',
            x + s * (r + 0.018),
            tunnelY(x) + 3.14,
            tunnelZ(x),
            (s * Math.PI) / 2,
            3.1,
          )
    }
    this.structure = p.finish(g, mat.interior)
    this.deckMaterial = floorMat
    this.structure.userData = {
      name: 'Galería del canal',
      info: 'El paseo desciende hasta 9,65 m bajo el nivel medio. El observatorio central ensancha la sección de cristal.',
    }
    this.strip = lightParts.finish(
      g,
      new T.MeshBasicMaterial({
        vertexColors: true,
        fog: false,
        toneMapped: false,
      }),
    )
    this.strip.castShadow = false
    this.path = new T.CatmullRomCurve3(
      Array.from({ length: 73 }, (_, i) =>
        V(i + 14, tunnelY(i + 14) + 1.65, tunnelZ(i + 14)),
      ),
    )
  }
  update(day) {
    this.strip.material.color.setScalar(1.24 - day * 0.46)
  }
}
