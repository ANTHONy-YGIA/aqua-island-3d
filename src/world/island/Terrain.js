import * as T from 'three'
import { smooth, noise, clamp } from '../../utils/math.js'
import { ground, pathX } from './height.js'
import { mesh } from '../../geometries/kit.js'
// Oclusión estática de contacto. Solo se hornea al terminar el montaje de la escena.
export function bakeContact(scene, mat, obstacles) {
  const scale = 6,
    w = 288 * scale,
    h = 192 * scale
  const data = new Uint8Array(w * h).fill(255)
  function shade(x, z, r, intensity) {
    const u = (x + 96) * scale,
      v = (z + 96) * scale,
      d = Math.max(2, r * scale)
    for (
      let y = Math.max(0, Math.floor(v - d));
      y <= Math.min(h - 1, v + d);
      y++
    )
      for (
        let i = Math.max(0, Math.floor(u - d));
        i <= Math.min(w - 1, u + d);
        i++
      ) {
        const t = Math.max(
          0,
          1 - ((i + 0.5 - u) ** 2 + (y + 0.5 - v) ** 2) / (d * d),
        )
        const index = y * w + i
        data[index] = Math.max(58, data[index] * (1 - intensity * t * t))
      }
  }
  for (const o of obstacles) shade(o.x, o.z, o.r * 1.6 + 0.51, 0.67)
  const matrix = new T.Matrix4(),
    position = new T.Vector3(),
    size = new T.Vector3()
  scene.traverse((obj) => {
    if (
      !obj.isInstancedMesh ||
      ![mat.solid, mat.rock, mat.kelp].includes(obj.material)
    )
      return
    for (let k = 0; k < obj.count; k++) {
      obj.getMatrixAt(k, matrix)
      position.setFromMatrixPosition(matrix)
      size.setFromMatrixScale(matrix)
      const { x, y, z } = position
      if (Math.abs(y - ground(x, z)) > 1.3) continue
      const rock = obj.material === mat.rock
      shade(x, z, (rock ? 1.54 : 0.81) * size.x + 0.12, rock ? 0.77 : 0.47)
    }
  })
  const map = new T.DataTexture(data, w, h, T.RedFormat)
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  mat.textures.maps.contact = { value: map }
  mat.uniforms.contact = mat.textures.maps.contact
}
export function terrain(scene, mat) {
  // Rejilla en teselas con vértices y normales coincidentes en las costuras.
  const n = 48,
    spacing = 32 / n
  for (let xx = -96; xx < 192; xx += 32)
    for (let zz = -96; zz < 96; zz += 32) {
      const g = new T.PlaneGeometry(32, 32, n, n).rotateX(-Math.PI / 2)
      const p = g.attributes.position,
        norm = g.attributes.normal,
        c = []
      for (let i = 0; i < p.count; i++) {
        const x = xx + 16 + p.getX(i),
          z = zz + 16 + p.getZ(i),
          y = ground(x, z),
          d = 0.38
        p.setXYZ(i, x, y, z)
        const nx = ground(x - d, z) - ground(x + d, z),
          nz = ground(x, z - d) - ground(x, z + d)
        const l = Math.hypot(nx, nz, 2 * d)
        norm.setXYZ(i, nx / l, (2 * d) / l, nz / l)
        const f = noise(x * 0.79, z * 0.79)
        const path = Math.min(
          z < 13 && z > 0 ? Math.abs(x - pathX(z)) : 50,
          (x > 1 && x < 15) || (x > 84 && x < 105) ? Math.abs(z - 2) : 50,
          x > 96 && z > 2 ? Math.abs(x - 104) : 50,
        )
        const rock =
          smooth(0.33, 0.93, Math.hypot(nx, nz) + 0.32 * f) *
          (0.42 + 0.58 * smooth(0.51, 2, y))
        const grass =
          smooth(0.41, 1.61, y + f * 0.92) *
          smooth(0.65, 1.29, path + f * 0.3) *
          (1 - rock)
        c.push(grass, rock, 1 - smooth(0.55, 1.6, path))
      }
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      const floor = mesh(scene, g, mat.floor)
      floor.castShadow = false
    }
  const data = new Uint8Array(576 * 384)
  for (let i = 0; i < data.length; i++)
    data[i] = Math.round(
      255 *
        clamp(
          (ground(
            ((i % 576) + 0.5) / 2 - 96,
            (Math.floor(i / 576) + 0.5) / 2 - 96,
          ) +
            16) /
            18,
        ),
    )
  const tex = new T.DataTexture(data, 576, 384, T.RedFormat)
  tex.magFilter = tex.minFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}
