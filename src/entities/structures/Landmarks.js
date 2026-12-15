import * as T from 'three'
import { group, Parts, mesh } from '../../geometries/kit.js'
import { ground, pathX } from '../../world/island/height.js'
import { tau, random } from '../../utils/math.js'
const wood = '#713b24',
  trim = '#452924',
  tile = '#c64323',
  white = '#fff0cf',
  glass = '#244556'
export class Landmarks {
  obstacles = []
  birds = []
  constructor(scene, mat) {
    this.scene = scene
    this.mat = mat
    this.mill()
    this.dock()
    this.cabin(8, 4, -0.46)
    this.cabin(-10, 4, 0.61)
    this.beacon(13, -4)
    this.fence()
    const p = new Parts()
    for (let i = 0; i < 11; i++) {
      const bird = group(scene)
      p.oval(white, 0.087, 0.075, 0.31, 0, 0, 0)
      p.rod('#ffaf31', [0, 0, 0.25], [0, 0, 0.42], 0.05, 0.001)
      p.finish(bird, mat.solid)
      for (const sign of [-1, 1]) {
        p.rod(white, [0, 0, 0], [sign * 0.41, 0.18, 0], 0.089, 0.062, 4)
        p.rod(
          '#dfe6ed',
          [sign * 0.41, 0.18, 0],
          [sign * 0.84, 0.07, -0.22],
          0.068,
          0.005,
          4,
        )
        p.finish(bird, mat.solid)
      }
      this.birds.push(bird)
    }
  }
  base(x, z, r, name, info, angle = 0) {
    const g = group(this.scene, x, ground(x, z), z)
    g.rotation.y = angle
    g.userData = { name, info }
    this.obstacles.push({ x, z, r })
    return g
  }
  mill() {
    const g = this.base(
      -3,
      0,
      2.35,
      'Molino de viento',
      'El eje transmite el giro a cuatro bastidores. Su velocidad responde a la intensidad del viento.',
      0.36,
    )
    this.tower = g
    const p = new Parts()
    p.tube(white, 1.42, 2.28, 9.2, 36, 0, 3.6, 0)
    for (let i = 0; i < 4; i++)
      p.tube(
        i === 0 ? '#90725e' : wood,
        2.19 - i * 0.195,
        2.21 - i * 0.195,
        i === 0 ? 0.62 : 0.15,
        36,
        0,
        0.26 + i * 2.54,
        0,
      )
    p.tube(trim, 1.8, 1.79, 0.26, 32, 0, 8.1, 0)
    for (let i = 0; i < 9; i++) {
      const b = 1.98 - i * 0.207
      p.tube(
        i % 2 ? tile : '#db5028',
        b - 0.26,
        b,
        0.34,
        32,
        0,
        8.36 + i * 0.288,
        0,
      )
    }
    p.rod(trim, [0, 10.6, 0], [0, 11.8, 0], 0.065)
    p.box('#fa532a', 1.37, 0.49, 0.045, 0.7, 11.51, 0, 0, 0, 0.08)
    p.box(wood, 1.2, 2, 0.22, 0, 1, 2.1)
    p.oval(wood, 0.6, 0.55, 0.11, 0, 2, 2.1)
    for (let k = -2; k <= 2; k++)
      p.box(trim, 0.023, 1.95, 0.03, k * 0.21, 1, 2.22)
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16,
        x = Math.sin(a),
        z = Math.cos(a)
      p.rod(wood, [x * 1.87, 4, z * 1.87], [x * 2.52, 5.21, z * 2.52], 0.077)
      p.rod(wood, [x * 2.5, 5.19, z * 2.5], [x * 2.5, 6.09, z * 2.5], 0.05)
      if (i % 2 === 1) {
        p.box(wood, 0.72, 1.32, 0.18, x * 1.87, 3.47, z * 1.87, 0, a)
        p.box(glass, 0.53, 1.09, 0.18, x * 1.9, 3.47, z * 1.9, 0, a)
        p.box(white, 0.06, 1.1, 0.12, x * 1.96, 3.47, z * 1.96, 0, a)
        p.box(white, 0.55, 0.07, 0.12, x * 1.96, 3.47, z * 1.96, 0, a)
      }
    }
    for (const y of [5.24, 5.71, 6.08])
      p.add(new T.TorusGeometry(2.51, 0.059, 5, 36), wood, 0, y, 0, Math.PI / 2)
    p.tube(wood, 2.62, 2.56, 0.2, 32, 0, 5.21, 0)
    p.rod(trim, [0, 7.7, 1.3], [0, 7.7, 3.15], 0.27)
    p.finish(g, this.mat.solid)
    this.porch = new T.PointLight(0xffa654, 0, 10)
    this.porch.position.set(0, 3.12, 3.5)
    g.add(this.porch)
    mesh(g, new T.SphereGeometry(0.155, 10, 6), this.mat.lamp, 0, 2.92, 2.06)
    this.rotor = group(g, 0, 7.7, 3.08)
    for (let k = 0; k < 4; k++) {
      const arm = group(this.rotor)
      arm.rotation.z = (k * Math.PI) / 2
      p.box(trim, 0.18, 6.27, 0.17, 0, 3.1, 0)
      p.box('#fff1cc', 1.01, 4.47, 0.055, 0.52, 3.91, -0.02)
      p.box(wood, 0.095, 4.64, 0.12, 1.04, 3.92, 0)
      p.box('#d56b35', 1, 0.46, 0.03, 0.53, 5.77, 0.03)
      for (let j = 0; j < 10; j++)
        p.box(wood, 1.27, 0.062, 0.1, 0.51, 1.66 + j * 0.498, 0.06)
      p.finish(arm, this.mat.solid)
    }
    p.rod(wood, [0, 0, -0.2], [0, 0, 0.3], 0.5, 0.44, 20)
    p.oval('#edab4c', 0.32, 0.32, 0.21, 0, 0, 0.32)
    p.finish(this.rotor, this.mat.solid)
  }
  cabin(x, z, a) {
    const g = this.base(
        x,
        z,
        2.5,
        'Casa del puerto',
        'Refugio de madera con tejado de terracota y ventanas iluminadas al anochecer.',
        a,
      ),
      p = new Parts()
    p.box('#ffdf9c', 4, 3.7, 3, 0, 0.6, 0)
    for (let i = 0; i < 9; i++)
      p.box('#e3a65d', 4.02, 0.032, 3.03, 0, 0.15 + i * 0.28, 0)
    p.box(wood, 0.93, 1.94, 0.16, 0, 0.97, 1.53)
    for (const s of [-1, 1]) {
      p.box(tile, 2.94, 0.23, 3.96, s * 1.23, 3.02, 0, 0, 0, -s * 0.54)
      p.box(trim, 0.93, 1.08, 0.11, s * 1.21, 1.41, 1.56)
      mesh(
        g,
        new T.BoxGeometry(0.73, 0.85, 0.12),
        this.mat.lamp,
        s * 1.21,
        1.41,
        1.59,
      )
      p.box(wood, 0.056, 0.85, 0.13, s * 1.21, 1.41, 1.62)
      p.box(wood, 0.12, 2.83, 0.16, s * 1.89, 0.96, 1.56)
    }
    p.box('#fff1ce', 0.58, 1.9, 0.6, 1.22, 3.3, -0.6)
    p.box(trim, 0.72, 0.18, 0.74, 1.22, 4.22, -0.6)
    p.add(
      new T.CylinderGeometry(2.4, 2.4, 3, 3)
        .rotateX(Math.PI / 2)
        .scale(1, 0.43, 1),
      '#ffd890',
      0,
      2.66,
      0,
    )
    p.finish(g, this.mat.solid)
  }
  beacon(x, z) {
    const g = this.base(
        x,
        z,
        1.52,
        'Faro del este',
        'La linterna marca la entrada a la bahía durante la noche.',
      ),
      p = new Parts()
    for (let j = 0; j < 5; j++)
      p.tube(
        j % 2 ? tile : white,
        1.24 - (j + 1) * 0.125,
        1.24 - j * 0.125,
        1.57,
        20,
        0,
        j * 1.55,
        0,
      )
    p.tube(trim, 1.17, 1.11, 0.21, 24, 0, 6.97, 0)
    mesh(
      g,
      new T.CylinderGeometry(0.62, 0.62, 1.19, 16),
      this.mat.lamp,
      0,
      7.61,
      0,
    )
    for (let j = 0; j < 8; j++)
      p.rod(trim, [0, 0, 0], [0, 1.24, 0], 0.044).translate(
        0.66 * Math.cos((j * tau) / 8),
        7,
        0.66 * Math.sin((j * tau) / 8),
      )
    p.tube(tile, 0.04, 1.05, 0.99, 24, 0, 8.66, 0)
    p.finish(g, this.mat.solid)
    this.light = new T.PointLight(0xffaa44, 0, 18)
    g.add(this.light)
    this.light.position.set(0, 7.62, 0.9)
  }
  dock() {
    const g = group(this.scene, 5, 0, 0),
      p = new Parts(),
      r = random(85)
    g.userData = {
      name: 'Muelle de madera',
      info: 'Las tablas descansan en pilotes fijos. El velero cercano se inclina con el oleaje.',
    }
    for (let i = 0; i <= 32; i++)
      p.box(
        i % 3 ? '#b77442' : '#d79351',
        i > 25 ? 5.2 : r(2.5, 2.61),
        0.17,
        0.343,
        0,
        0.92,
        10.5 + i * 0.36,
      )
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 5; i++) {
        const x = 1.2 * s,
          z = 11 + i * 2.12
        p.tube(wood, 0.132, 0.15, 6.3, 9, x, -1.45, z)
        p.tube('#ffe3a6', 0.145, 0.145, 0.14, 9, x, 1.51, z)
        if (i < 4)
          for (let j = 0; j < 6; j++) {
            const pt = (k) => [
              x,
              1.51 - 0.24 * Math.sin((k * Math.PI) / 6),
              z + (k * 2.12) / 6,
            ]
            p.rod('#cb995b', pt(j), pt(j + 1), 0.032)
          }
      }
      for (const z of [20, 22])
        p.tube(wood, 0.15, 0.17, 6.9, 9, s * 2.39, -1.82, z)
      p.box(wood, 0.18, 0.2, 11.96, s * 0.93, 0.77, 16.23)
    }
    for (const x of [-2.39, 2.39]) {
      mesh(
        g,
        new T.CylinderGeometry(0.115, 0.115, 0.31, 8),
        this.mat.lamp,
        x,
        1.77,
        22,
      )
      p.tube(trim, 0.05, 0.19, 0.15, 8, x, 1.99, 22)
    }
    p.finish(g, this.mat.solid)
  }
  fence() {
    const p = new Parts()
    for (const sign of [-1, 1]) {
      let last
      for (let i = 0; i <= 7; i++) {
        const z = 2 + i * 1.22,
          x = pathX(z) + sign * 1.48,
          y = ground(x, z)
        p.box('#ad6436', 0.135, 1.02, 0.135, x, y + 0.43, z)
        for (const h of [0.41, 0.78])
          if (last)
            p.rod('#d69855', [last.x, last.y + h, last.z], [x, y + h, z], 0.074)
        last = { x, y, z }
      }
    }
    p.finish(this.scene, this.mat.solid)
  }
  update(e, dt) {
    this.rotor.rotation.z -= e.wind * dt * 0.9
    this.porch.intensity = (1 - e.day) * 14
    this.light.intensity = (1 - e.day) * 36
    this.birds.forEach((b, i) => {
      const a = e.time * 0.119 + i * 2.33,
        r = 15 + i
      b.position.set(
        Math.cos(a) * r,
        10 + (i % 6) + 1.2 * Math.sin(a * 4),
        Math.sin(a) * r * 0.68 - 3,
      )
      b.rotation.y = -a
      b.children[1].rotation.z = 0.35 * Math.sin(e.time * 4 + i)
      b.children[2].rotation.z = -b.children[1].rotation.z
    })
  }
}
