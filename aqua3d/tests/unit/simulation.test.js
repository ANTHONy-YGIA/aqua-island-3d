import { describe, it, expect } from 'vitest'
import { Group } from 'three'
import { defaults, profiles } from '../../src/config/settings.js'
import {
  Waves,
  Environment,
  advanceHour,
  daylight,
  immersion,
} from '../../src/systems/Environment.js'
import { V } from '../../src/geometries/kit.js'
import { floatBoat } from '../../src/entities/boats/Fleet.js'
import { ground, navigable } from '../../src/world/island/height.js'
import { damp } from '../../src/utils/math.js'
import {
  flock,
  SpatialGrid,
  constrain,
  steer,
} from '../../src/entities/fish/Boids.js'
import { School } from '../../src/entities/fish/School.js'
import { MeshBasicMaterial } from 'three'
describe('Superficie compartida', () => {
  const sea = new Waves()
  sea.update(defaults(), 0.81, 1.5)
  it('suma las tres fases enviadas a GLSL', () => {
    const y = sea.bands.reduce(
      (v, w) => v + w.z * Math.sin(4 * w.x - 3 * w.y - w.w),
      0,
    )
    expect(sea.parametric(4, -3, V()).y).toBeCloseTo(y, 10)
  })
  it('la pendiente analítica coincide con diferencias finitas', () => {
    const n = V(),
      d = 0.00001
    sea.sample(7, 1, n)
    expect(-n.x / n.y).toBeCloseTo(
      (sea.sample(7 + d, 1) - sea.sample(7 - d, 1)) / (2 * d),
      6,
    )
    expect(-n.z / n.y).toBeCloseTo(
      (sea.sample(7, 1 + d) - sea.sample(7, 1 - d)) / (2 * d),
      6,
    )
  })
  it('flota en el centro y orienta el eje vertical según la normal', () => {
    const b = new Group(),
      n = V()
    b.position.set(-10, 8, 21)
    floatBoat(b, sea, 1.2)
    expect(b.position.y).toBeCloseTo(sea.sample(-10, 21, n))
    expect(V(0, 1, 0).applyQuaternion(b.quaternion).distanceTo(n)).toBeLessThan(
      1e-6,
    )
  })
  it('sin amplitud la superficie queda plana', () => {
    const w = new Waves()
    w.update({ ...defaults(), height: 0 }, 1, 6)
    expect(w.sample(10, 18)).toBe(0)
  })
  it('restringe isla, muelle y borde navegable', () => {
    expect(navigable(-10, 21)).toBe(true)
    for (const [x, z] of [
      [-3, 0],
      [5, 21],
      [82, 1],
    ])
      expect(navigable(x, z)).toBe(false)
  })
  it('detecta la profundidad local con transición continua', () => {
    expect(immersion(0.1, -3).depth).toBeCloseTo(3.1)
    expect(immersion(0, 1).wet).toBe(0)
    expect(immersion(0, 0).wet).toBeGreaterThan(0)
    expect(immersion(0, 0).wet).toBeLessThan(1)
  })
})
describe('Entorno', () => {
  it('24 horas y medianoche', () => {
    expect(advanceHour(23.5, 60, 1)).toBeCloseTo(0.5)
    expect(daylight(0)).toBe(0)
    expect(daylight(12)).toBe(1)
    expect(daylight(6)).toBeCloseTo(daylight(18))
  })
  it('interpolación exponencial independiente de la partición del paso', () => {
    expect(damp(0, 5, 1, 0.2)).toBeCloseTo(damp(damp(0, 5, 1, 0.1), 5, 1, 0.1))
  })
  it('transición de clima gradual y pausa sin avance', () => {
    const s = defaults(),
      e = new Environment(s)
    s.weather = 'Tormenta'
    e.update(0.1)
    expect(e.rain).toBeGreaterThan(0)
    expect(e.rain).toBeLessThan(0.2)
    const y = e.waves.sample(1, 2)
    e.update(0)
    expect(e.waves.sample(1, 2)).toBe(y)
    e.update(8)
    expect(e.rain).toBeCloseTo(1, 3)
    expect(e.wind).toBeGreaterThan(1)
  })
  it('perfiles válidos y configuraciones independientes', () => {
    expect(Object.keys(profiles)).toHaveLength(4)
    const s = defaults('desconocida')
    expect(s.quality).toBe('Alto')
    s.fish = 20
    expect(defaults().fish).toBe(116)
  })
})
describe('Peces', () => {
  const fish = (x, v = 0) => ({
    p: V(x, -4, 26),
    v: V(v, 0, 0),
    school: 0,
    home: V(0, -4, 26),
    id: 1,
    force: V(),
  })
  it('separación, cohesión y alineación', () => {
    expect(flock(fish(0), [fish(0.1)], V()).x).toBeLessThan(0)
    expect(flock(fish(0), [fish(2)], V()).x).toBeGreaterThan(0)
    expect(flock(fish(0), [fish(2, 1), fish(-2, 1)], V()).x).toBeCloseTo(0.88)
  })
  it('consulta celdas contiguas incluso con coordenadas negativas', () => {
    const grid = new SpatialGrid(),
      a = fish(-0.1),
      b = fish(0.1)
    grid.rebuild([a, b, fish(30)])
    expect(grid.near(a.p, [])).toEqual([a, b])
  })
  it('el alimento atrae, el visitante repele y se acota la aceleración', () => {
    const f = fish(0),
      grid = new SpatialGrid(),
      goal = V(1, -4, 26)
    steer(f, grid, grid, V(50, 10, 40), goal, 0)
    expect(f.force.x).toBeGreaterThan(0)
    steer(f, grid, grid, goal, null, 0)
    expect(f.force.x).toBeLessThan(0)
    expect(f.force.length()).toBeLessThanOrEqual(4.80001)
  })
  it('impide emerger o tocar la arena', () => {
    const p = V(0, -19, 28),
      v = V(1, -1, 0)
    constrain(p, v)
    expect(p.y).toBeGreaterThan(ground(p.x, p.z))
    p.y = 1
    constrain(p, v)
    expect(p.y).toBeLessThan(0)
  })
  it('simula ocho grupos sin posiciones inválidas', () => {
    const s = defaults()
    s.schools = 8
    s.fish = 240
    const school = new School(
      new Group(),
      { fish: new MeshBasicMaterial() },
      [],
      s,
    )
    for (let i = 0; i < 180; i++)
      school.step(1 / 45, { position: V(2, -4, 26) }, i / 45)
    for (const f of school.fish) {
      expect(f.p.y).toBeGreaterThan(ground(f.p.x, f.p.z))
      expect(f.p.y).toBeLessThan(-0.5)
    }
  })
})
