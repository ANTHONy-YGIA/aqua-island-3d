import * as T from 'three'
import { smooth, noise } from '../../utils/math.js'
import { ground, pathX } from './height.js'
import { mesh } from '../../geometries/kit.js'
export function terrain(scene, mat) {
  const n = 232,
    g = new T.PlaneGeometry(112, 112, n, n).rotateX(-Math.PI / 2),
    p = g.attributes.position
  const c = [],
    data = new Uint8Array((n + 1) ** 2)
  const sand = new T.Color('#ffdf9f'),
    grass = new T.Color('#65aa31'),
    rock = new T.Color('#867267'),
    trail = new T.Color('#dfa964')
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i),
      z = p.getZ(i)
    const spread = (v) =>
      v + Math.sign(v) * Math.max(0, Math.abs(v) - 43) ** 2 * 0.61
    x = spread(x)
    z = spread(z)
    const y = ground(x, z),
      f = noise(x * 0.8, z * 0.8)
    p.setXYZ(i, x, y, z)
    data[i] = Math.round(255 * smooth(-14, 1, y))
    const path =
      (1 - smooth(0.55, 0.99, Math.abs(x - pathX(z)) + f * 0.45)) *
      smooth(-1, 1, z) *
      (1 - smooth(11, 14, z))
    const col = sand
      .clone()
      .lerp(grass, smooth(0.65, 1.32, y + f * 0.52))
      .lerp(
        rock,
        smooth(
          0.23,
          0.66,
          Math.abs(ground(x + 0.46, z) - y) + Math.abs(ground(x, z + 0.46) - y),
        ) * smooth(1, 2, y),
      )
      .lerp(trail, path)
      .multiplyScalar(1 + f * 0.26 + 0.36 * noise(x * 0.26, z * 0.26))
    if (y < 0) col.lerp(new T.Color('#169497'), smooth(0, 10, -y) * 0.81)
    c.push(col.r, col.g, col.b)
  }
  g.computeVertexNormals()
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  const floor = mesh(scene, g, mat.floor)
  floor.castShadow = false
  const tex = new T.DataTexture(data, n + 1, n + 1, T.RedFormat)
  tex.magFilter = tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}
