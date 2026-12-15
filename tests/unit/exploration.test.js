import { describe, it, expect } from 'vitest'
import { Explorer } from '../../src/controllers/Explorer.js'
import { ground } from '../../src/world/island/height.js'
import { Environment } from '../../src/systems/Environment.js'
import { defaults } from '../../src/config/settings.js'

describe('Exploración', () => {
  it('cierra los 63 segundos de cine sobre el terreno, con inmersión y salida', () => {
    const ex = new Explorer({}, new Set())
    ex.mode = 'Cine'
    ex.update(0, 0)
    const start = ex.camera.position.clone()
    let min = Infinity,
      clearance = Infinity
    for (let i = 0; i < 630; i++) {
      ex.update(0.1, 0.1)
      const { x, y, z } = ex.camera.position
      min = Math.min(min, y)
      clearance = Math.min(clearance, y - ground(x, z))
    }
    expect(clearance).toBeGreaterThan(0.4)
    expect(min).toBeLessThan(-4)
    expect(ex.camera.position.distanceTo(start)).toBeLessThan(0.001)
  })
  it('mantiene altura peatonal y bloquea un obstáculo en la dirección de marcha', () => {
    const world = { s: defaults(), land: { obstacles: [{ x: 0, z: 8, r: 1 }] } }
    const ex = new Explorer(world, new Set(['KeyW']))
    ex.mode = 'A pie'
    ex.free.set(0, 5, 10)
    ex.yaw = 0
    ex.pitch = 0
    for (let i = 0; i < 6; i++) ex.update(0.1, 0.1)
    expect(ex.free.z).toBe(9)
    expect(ex.free.y).toBeCloseTo(ground(0, 9) + 1.65)
  })
  it('la cámara manual puede emerger durante la pausa', () => {
    const ex = new Explorer(
      { s: defaults(), land: { obstacles: [] } },
      new Set(['KeyE']),
    )
    ex.mode = 'Libre'
    ex.free.set(0, -4, 31)
    for (let i = 0; i < 10; i++) ex.update(0.1, 0)
    expect(ex.camera.position.y).toBeCloseTo(1)
    expect(ex.timer).toBe(0)
  })
  it('restituye el clima y las fases de las ondas tras la tormenta', () => {
    const s = defaults(),
      e = new Environment(s)
    const y = e.waves.sample(4, 8)
    s.weather = 'Tormenta'
    e.update(6)
    Object.assign(s, defaults())
    e.reset()
    expect(e.time).toBe(0)
    expect(e.rain).toBe(0)
    expect(e.waves.sample(4, 8)).toBeCloseTo(y, 9)
  })
})
