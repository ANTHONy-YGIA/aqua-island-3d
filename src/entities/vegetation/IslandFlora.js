import { tunnelZ, widthAt } from '../../physics/regions.js'
import * as T from 'three'
import { Parts, shape, instances } from '../../geometries/kit.js'
import { ground, pathX, onPath, islets } from '../../world/island/height.js'
import { random, tau, noise } from '../../utils/math.js'
// Tres columnas como en PalmFrondGeometry. Pares de segmentos forman cortes en el borde.
// Ramas recortadas en dos planos cruzados. El mapa se genera una sola vez.
function spraysMesh(scene, items, material) {
  const canvas = globalThis.document?.createElement('canvas')
  if (!canvas)
    return instances(
      scene,
      new T.IcosahedronGeometry(1),
      material,
      items,
      false,
    )
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d'),
    r = random(9311)
  function twig(x, y, angle, len, depth) {
    const u = x + Math.cos(angle) * len,
      v = y + Math.sin(angle) * len
    ctx.strokeStyle = '#715834'
    ctx.lineWidth = depth + 1
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(u, v)
    ctx.stroke()
    if (depth) {
      for (let i = -1; i <= 1; i++)
        twig(
          u,
          v,
          angle + i * 0.81 + r(-0.28, 0.28),
          len * r(0.51, 0.81),
          depth - 1,
        )
    } else {
      for (let j = 0; j < 8; j++) {
        ctx.save()
        ctx.translate(u + r(-8, 8), v + r(-11, 11))
        ctx.rotate(j * 0.79 + angle)
        ctx.fillStyle = ['#aac487', '#f1fabc', '#cada93', '#9daf71'][j % 4]
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(10, -13, 0, -24)
        ctx.quadraticCurveTo(-10, -13, 0, 0)
        ctx.fill()
        ctx.restore()
      }
    }
  }
  twig(128, 224, -Math.PI / 2, 61, 3)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const leaves = material.clone()
  leaves.onBeforeCompile = material.onBeforeCompile
  leaves.map = map
  leaves.side = T.DoubleSide
  leaves.alphaTest = 0.41
  leaves.alphaToCoverage = true
  const planes = new Parts()
  for (let i = 0; i < 2; i++) {
    const plane = new T.PlaneGeometry(2.85, 2.82)
    const uv = plane.toNonIndexed().attributes.uv
    planes
      .add(plane, '#ffffff', 0, 0.35, 0, 0.2, i * Math.PI * 0.5)
      .setAttribute('uv', uv)
  }
  const geometry = planes.build()
  geometry.deleteAttribute('color')
  return instances(scene, geometry, leaves, items, false)
}
function frond() {
  const p = [],
    ii = [],
    colors = []
  for (let i = 0; i <= 48; i++) {
    const t = i / 48,
      w = Math.sin(Math.PI * t) ** 0.65 * 0.205
    for (let j = -1; j <= 1; j++) {
      const cut = i % 2 === 1 ? 1.04 : i % 4 === 0 ? 0.14 : 0.38
      p.push(
        j * w * cut,
        0.49 * t - 0.76 * t * t - Math.abs(j) * w * 0.34,
        t + Math.abs(j) * w * 0.42,
      )
      const c = new T.Color(
        j === 0 ? '#a4ba67' : j === 1 ? '#467737' : '#286341',
      ).multiplyScalar(0.68 + 0.48 * t)
      colors.push(c.r, c.g, c.b)
    }
    const b = i * 3
    if (i > 0)
      for (let j = b; j < b + 2; j++) ii.push(j - 3, j, j - 2, j - 2, j, j + 1)
  }
  const g = shape(p, ii)
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  return g
}
export function islandFlora(scene, mat, obstacles) {
  const r = random(451),
    p = new Parts(),
    leaves = [],
    crowns = [],
    rocks = [],
    herb = [],
    flowers = []
  const open = (x, z) =>
    !onPath(x, z) &&
    !(x > 10 && x < 89 && Math.abs(z - tunnelZ(x)) < widthAt(x) + 2) &&
    !(Math.abs(x - 5) < 1.9 && z > 9) &&
    !(x > -31 && x < -15 && Math.abs(z + 1) < 1.4) &&
    obstacles.every((o) => Math.hypot(o.x - x, o.z - z) > o.r + 0.72)
  const palms = [
    [-15, 3],
    [-13, 6],
    [-9, 9],
    [-6, 8],
    [12, 6],
    [10, 8],
    [7, 10],
    [15, 1],
    [3, 5],
    [-14, -3],
    [-6, -5],
    [5, -2],
  ]
  for (let i = 0; i < 58; i++) palms.push([r(-16, 16), r(-13, 8)])
  for (let i = 0; i < 145; i++)
    palms.push(i % 2 ? [r(-36, -5), r(-31, 1)] : [r(84, 123), r(-24, 16)])
  for (const [a, b, size] of islets)
    for (let j = 0; j < 6; j++)
      palms.push([a + r(-0.6, 0.6) * size, b + r(-0.6, 0.6) * size])
  for (const [x, z] of palms) {
    const y = ground(x, z)
    if (y < 0.33 || !open(x, z)) continue
    if (x > 97 && x < 118 && z > -16 && z < 1 && y > 7) continue
    const h = r(4.2, 8.2),
      lean = r(-2.23, 2.23),
      pt = (t) => [
        x + lean * t * t,
        y - 0.73 + t * h,
        z + 0.4 * Math.sin(t * 3),
      ]
    obstacles.push({ x, z, r: 0.35 })
    if (z < 0 && r() < 0.69) {
      p.rod('#9b7557', pt(0), pt(0.64), 0.31, 0.13)
      for (let j = 0; j < 5; j++) {
        const a = j * 2.4 + x
        p.rod(
          '#a4845b',
          pt(0.28 + 0.045 * j),
          [x + 1.24 * Math.sin(a), y + h * 0.63, z + 1.16 * Math.cos(a)],
          0.132,
          0.047,
        )
      }
      for (let j = 0; j < 8; j++)
        crowns.push([
          x + r(-1.1, 1.1),
          y + h * 0.62 + r(-0.5, 1.12),
          z + r(-1.1, 1.1),
          1.55,
          1.34,
          1.65,
          r(0, 6),
          r() < 0.55 ? '#326634' : '#4f853b',
        ])
      continue
    }
    for (let j = 0; j < 13; j++)
      p.rod(
        j % 2 ? '#a46129' : '#995428',
        pt(j / 13),
        pt((j + 1) / 13),
        0.26 - j * 0.009,
        0.217 - j * 0.009,
        8,
      )
    const [a, b, c] = pt(1)
    for (let j = 0; j < 5; j++)
      p.oval(
        '#806027',
        0.18,
        0.25,
        0.18,
        a + 0.25 * Math.sin(j * 1.257),
        b - 0.16,
        c + 0.25 * Math.cos(j * 1.257),
      )
    for (let j = 0; j < 15; j++) {
      const size = (r(2.38, 3.34) * h) / 5.9
      leaves.push([
        a,
        b,
        c,
        size,
        size,
        size,
        j * 2.4 + r(-0.25, 0.25),
        new T.Color().setScalar(r(0.7, 1.16)),
        j * 0.069 - 0.66,
      ])
    }
  }
  p.finish(scene, mat.wood)
  const foliage = instances(scene, frond(), mat.leaf, leaves)
  const boulder = new T.DodecahedronGeometry(1, 1),
    v = boulder.attributes.position
  for (let i = 0; i < v.count; i++)
    v.setY(i, v.getY(i) * (0.95 + 0.36 * noise(v.getX(i) * 2, v.getZ(i) * 2)))
  boulder.computeVertexNormals()
  boulder.setAttribute(
    'color',
    new T.Float32BufferAttribute(new Float32Array(v.count * 3).fill(1), 3),
  )
  for (let i = 0; i < 8200; i++) {
    const x = i % 3 === 1 ? r(82, 124) : r(-38, 21),
      z = r(-31, 16),
      y = ground(x, z)
    if (y < -1.25 || !open(x, z)) continue
    if (i < 980 && (z < 1 || Math.abs(x) > 10 || y < 0.78)) {
      const s = r(0.23, 1.54) * (z < 0 ? 1.46 : 1)
      rocks.push([
        x,
        y - 0.46 * s,
        z,
        s,
        r(0.55, 1.24) * s,
        s * 0.86,
        r(0, 6),
        new T.Color(
          ['#ffe5d3', '#d3d5d1', '#ffecdc', '#ced6cd', '#ece8db'][i % 5],
        ).multiplyScalar(1.38),
        r(-0.5, 0.5),
      ])
      if (s > 1) obstacles.push({ x, z, r: s * 0.55 })
    } else if (y > 0.9) {
      const s = r(0.26, 0.86),
        color = new T.Color().setHSL(
          r(0.218, 0.345),
          r(0.52, 0.8),
          r(0.22, 0.33),
        )
      if (i < 2700) crowns.push([x, y, z, s, s * 0.89, s, r(0, 6), color])
      else herb.push([x, y - 0.08, z, s, s, s, r(0, 6), color])
      if (r() < 0.13)
        flowers.push([
          x,
          y + 0.41,
          z,
          0.12,
          0.105,
          0.132,
          0,
          ['#ffcf22', '#ff6029', '#fff9dd', '#f26b97'][i % 4],
        ])
    }
  }
  const plain = new T.MeshStandardMaterial({ roughness: 0.86 })
  const leafy = plain.clone()
  leafy.onBeforeCompile = (shader) => {
    shader.uniforms.wind = mat.uniforms.breeze
    shader.uniforms.elapsed = mat.uniforms.clock
    shader.vertexShader =
      'uniform float wind,elapsed;varying vec3 worldLeaf;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    worldLeaf=(instanceMatrix*vec4(position,1.)).xyz;
    transformed.x+=.053*wind*(.61+position.y)*sin(elapsed*2.4+worldLeaf.x+worldLeaf.z);
    `,
      )
    shader.fragmentShader =
      'varying vec3 worldLeaf;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    vec3 pos=worldLeaf*vec3(17.,25.,20.);
    float cluster=sin(pos.x+1.3*sin(pos.z))*cos(pos.y+.65*sin(pos.x));
    diffuseColor.rgb*=.89+.11*cluster+.12*sin(worldLeaf.y*5.+worldLeaf.x);
    `,
      )
  }
  const stones = instances(scene, boulder, mat.rock, rocks)
  const bush = new T.IcosahedronGeometry(1, 1),
    bv = bush.attributes.position
  for (let i = 0; i < bv.count; i++) {
    const a = 1 + noise(bv.getX(i) * 6, bv.getZ(i) * 6) * 0.23
    bv.setXYZ(i, a * bv.getX(i), a * bv.getY(i), a * bv.getZ(i))
  }
  // Follaje interior sombreado bajo el estrato de ramillas.
  for (let i = 0; i < bv.count; i++) {
    const u = new T.Vector3().fromBufferAttribute(bv, i).normalize()
    bush.attributes.normal.setXYZ(i, u.x, u.y, u.z)
  }
  const sprays = []
  for (const [x, y, z, s, , , a, c] of crowns)
    for (let j = 0; j < 14; j++) {
      const angle = a + j * 2.4
      sprays.push([
        x + s * 0.81 * Math.sin(angle),
        y + s * r(-0.63, 0.58),
        z + s * 0.81 * Math.cos(angle),
        s * 0.59,
        s * 0.84,
        s * 0.81,
        angle,
        new T.Color(c).multiplyScalar(r(0.78, 1.6)),
        r(-0.89, 0.2),
      ])
    }
  const tips = spraysMesh(scene, sprays, leafy)
  const canopy = instances(
    scene,
    bush,
    leafy,
    crowns.map(([x, y, z, w, h, d, a, c]) => [
      x,
      y,
      z,
      w * 0.81,
      h * 0.66,
      d * 0.81,
      a,
      new T.Color(c).multiplyScalar(0.53),
    ]),
  )
  instances(scene, new T.IcosahedronGeometry(1, 0), plain, flowers, false)
  for (let k = 0; k < 6; k++)
    p.add(
      shape([-0.08, 0, 0, 0.08, 0, 0, 0.02, r(0.38, 0.8), 0.28], [0, 2, 1]),
      '#f2ffbc',
      0,
      0,
      0,
      0,
      (k * tau) / 6,
    )
  const grass = instances(scene, p.build(), mat.kelp, herb, false)
  return {
    update(p, q) {
      const factor = { Bajo: 0.44, Medio: 0.68, Alto: 0.92, Ultra: 1 }[q]
      tips.visible = p.y > -2 && q !== 'Bajo'
      grass.visible = p.y > -2 && p.y < 25 * factor
      grass.count = Math.floor(herb.length * factor)
      canopy.count = Math.floor(crowns.length * (0.4 + 0.6 * factor))
      foliage.castShadow = stones.castShadow = q !== 'Bajo'
    },
  }
}
