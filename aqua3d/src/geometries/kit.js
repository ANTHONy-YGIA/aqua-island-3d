import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export const V = (x, y, z) => new T.Vector3(x, y, z)
export function shape(points, indices) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geometry, material)
  o.position.set(x, y, z)
  o.castShadow = o.receiveShadow = true
  parent.add(o)
  return o
}
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
// Compactar piezas rígidas de un mismo nodo en una sola malla con color por vértice.
export class Parts {
  pieces = []
  add(geometry, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry

    g.rotateX(rx)
    g.rotateY(ry)
    g.rotateZ(rz)
    g.translate(x, y, z)
    // Proyección local por cara sobre el plano dominante para módulos de madera.
    const uv = [],
      pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const n = g.attributes.normal,
        j = i - (i % 3)
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      if (Math.abs(n.getY(j)) > 0.65) uv.push(x / 3, z / 3)
      else uv.push((Math.abs(n.getX(j)) > 0.65 ? z : x) / 3, y / 3)
    }
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const a = g.attributes.position,
      c = new T.Color(color),
      colors = []
    for (let i = 0; i < a.count; i++) colors.push(c.r, c.g, c.b)
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    this.pieces.push(g)
    return g
  }
  box(c, w, h, d, ...p) {
    return this.add(new T.BoxGeometry(w, h, d), c, ...p)
  }
  tube(c, r, b, h, n, ...p) {
    return this.add(new T.CylinderGeometry(r, b, h, n), c, ...p)
  }
  oval(c, w, h, d, ...p) {
    return this.add(new T.SphereGeometry(1, 10, 7).scale(w, h, d), c, ...p)
  }
  rod(c, a, b, r, end = r, n = 7) {
    const dir = V(...b).sub(V(...a)),
      center = V(...a).lerp(V(...b), 0.5)
    return this.add(
      new T.CylinderGeometry(end, r, dir.length(), n).applyQuaternion(
        new T.Quaternion().setFromUnitVectors(V(0, 1, 0), dir.normalize()),
      ),
      c,
      ...center,
    )
  }
  build() {
    const g = mergeGeometries(this.pieces)
    this.pieces = []
    return g
  }
  finish(parent, mat, ...pos) {
    return mesh(parent, this.build(), mat, ...pos)
  }
}
export function instances(parent, geo, mat, items, shadow = true) {
  const obj = new T.InstancedMesh(geo, mat, items.length),
    temp = new T.Object3D()
  items.forEach(([x, y, z, sx, sy, sz, angle, c, tilt = 0], i) => {
    temp.position.set(x, y, z)
    temp.scale.set(sx, sy, sz)
    temp.rotation.set(tilt, angle, 0, 'YXZ')
    temp.updateMatrix()
    obj.setMatrixAt(i, temp.matrix)
    if (c !== undefined) obj.setColorAt(i, new T.Color(c))
  })
  obj.receiveShadow = true
  obj.castShadow = shadow
  parent.add(obj)
  return obj
}
