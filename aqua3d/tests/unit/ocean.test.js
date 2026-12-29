import { describe, it, expect } from 'vitest'
import { islandFlora } from '../../src/entities/vegetation/IslandFlora.js'
import { Landmarks } from '../../src/entities/structures/Landmarks.js'
import { Group, MeshBasicMaterial } from 'three'
import { V } from '../../src/geometries/kit.js'
import {
  Collision,
  walkHeight,
  diveBlocked,
  stationWall,
  deckHeight,
} from '../../src/physics/Collision.js'
import {
  tunnelZ,
  tunnelY,
  inTube,
  roofAt,
  region,
  caveFloor,
  caveX,
} from '../../src/physics/regions.js'
import {
  Frigate,
  canSail,
  floatShip,
} from '../../src/entities/boats/Frigate.js'
import { ports } from '../../src/config/places.js'
import { defaults } from '../../src/config/settings.js'
import { Environment } from '../../src/systems/Environment.js'
import { avoidPredators } from '../../src/entities/fish/Boids.js'
import { cinema } from '../../src/controllers/Tour.js'
const env = new Environment(defaults()),
  waves = env.waves
const make = () => ({
  world: { land: { obstacles: [] }, fleet: {} },
  mode: 'A pie',
})
describe('Galería seca y exploración', () => {
  it('mantiene libre el recorrido con los edificios y las rocas reales', () => {
    const scene = new Group(),
      m = new MeshBasicMaterial()
    const mats = { solid: m, rock: m, leaf: m, kelp: m, wood: m, lamp: m }
    const land = new Landmarks(scene, mats)
    islandFlora(scene, mats, land.obstacles)
    const ex = make(),
      p = V(9, walkHeight(9, 2) + 1.65, 2),
      c = new Collision()
    ex.world.land = land
    for (let i = 0; i < 950; i++)
      c.resolve(ex, p, p.clone().add(V(0.1, 0, 0)), true, 0.02)
    expect(p.x).toBeCloseTo(104)
    for (let i = 0; i < 230; i++)
      c.resolve(ex, p, p.clone().add(V(0, 0, 0.1)), true, 0.02)
    expect(p.z).toBeCloseTo(25)
    for (const { x, z, r } of land.obstacles)
      if (x > 14 && x < 86)
        expect(Math.abs(z - tunnelZ(x))).toBeGreaterThan(2.32 + r)
  })
  it('conserva una sección seca bajo las crestas con dos extremos emergidos', () => {
    expect(tunnelY(14)).toBeCloseTo(1.8)
    expect(tunnelY(86)).toBeCloseTo(1.8)
    for (let x = 14; x <= 86; x += 0.125) {
      const z = tunnelZ(x),
        p = V(x, walkHeight(x, z) + 1.65, z)
      expect(inTube(p)).toBe(true)
      expect(region(p, waves).wet).toBe(0)
      expect(roofAt(x, z) - p.y).toBeGreaterThan(2)
      expect(Math.abs(tunnelY(x) - tunnelY(x - 0.125))).toBeLessThan(0.1)
    }
  })
  it('distingue aire, agua y la cubierta a igual profundidad', () => {
    const p = V(50, -8, 6.3)
    expect(region(p, waves).name).toBe('Interior submarino seco')
    p.z = 12
    expect(region(p, waves).wet).toBe(1)
    expect(region(p, waves, true).wet).toBe(0)
    expect(region(V(98, 3, 2), waves).dry).toBe(true)
  })
  it('cruza caminando en ambas direcciones incluso con pasos largos', () => {
    const c = new Collision(),
      p = V(10, 3.45, 2)
    for (const d of [1, -1]) {
      for (let i = 0; i < 80; i++)
        c.resolve(make(), p, p.clone().add(V(d, 0, 0)), true, 0.12)
      expect(p.x).toBeCloseTo(d === 1 ? 90 : 10)
      expect(p.z).toBeCloseTo(2)
    }
  })
  it('detiene la marcha lateral y el buceo contra el cristal', () => {
    const c = new Collision(),
      p = V(50, -8, 6.3)
    c.resolve(make(), p, V(50, -8, 25), true, 0.1)
    expect(inTube(p)).toBe(true)
    expect(diveBlocked(p)).toBe(true)
    expect(diveBlocked(V(50, -4, 6.3))).toBe(false)
  })
  it('deja libres las puertas y bloquea los mamparos', () => {
    expect(stationWall(93.2, 2)).toBe(false)
    expect(stationWall(93.2, 4)).toBe(true)
    expect(diveBlocked(V(27, -10, 50))).toBe(false)
    expect(diveBlocked(V(29, -10, 50))).toBe(true)
    expect(diveBlocked(V(27, -8.76, 42))).toBe(false)
    expect(diveBlocked(V(27, -8.76, 46))).toBe(true)
  })
  it('la gruta tiene un pasadizo entre las dos bocas', () => {
    for (let z = 27; z <= 44; z += 0.5) {
      expect(diveBlocked(V(caveX(z), -9, z))).toBe(false)
      expect(diveBlocked(V(caveX(z), caveFloor(z) + 5.6, z))).toBe(true)
    }
  })
  it('la cámara de cine queda dentro durante el tramo del túnel', () => {
    for (let t = 0.32; t < 0.57; t += 0.002) {
      const p = V()
      cinema(t, p, V())
      expect(inTube(p)).toBe(true)
    }
  })
})
describe('Navegación, ondas y fauna', () => {
  it('invierte Gerstner incluso con tormenta', () => {
    const e = new Environment({
      ...defaults(),
      height: 2,
      frequency: 2,
      weather: 'Tormenta',
      wind: 2,
    })
    for (let i = 0; i < 70; i++) {
      e.update(0.09)
      const n = V(),
        p = e.waves.parametric(i * 0.7, i * 0.3, V(), n)
      expect(e.waves.sample(p.x, p.z)).toBeCloseTo(p.y, 3)
      expect(n.length()).toBeCloseTo(1)
    }
  })
  it('permite salir de ambos amarres y rechaza tierra, rampas y bordes', () => {
    for (const [x, z] of ports)
      for (let j = 0; j < 8; j++) expect(canSail(x, z + j, 0)).toBe(true)
    for (const [x, z] of [
      [-3, 0],
      [19, 2],
      [160, 0],
    ])
      expect(canSail(x, z, 0)).toBe(false)
  })
  it('valida distancia, velocidad y ángulo al atracar', () => {
    const ship = {
      root: new Group(),
      yaw: 0,
      speed: 0,
      dock: Frigate.prototype.dock,
    }
    expect(ship.dock()).toBe(false)
    ship.root.position.set(110, 0, 30)
    ship.speed = 4
    expect(ship.dock()).toBe(false)
    ship.speed = 0
    ship.yaw = 1
    expect(ship.dock()).toBe(false)
    ship.yaw = 0.12
    expect(ship.dock()).toBe(true)
    expect(ship.port).toBe(1)
  })
  it('el cuerpo flota sobre cuatro apoyos y transporta al pasajero', () => {
    const c = new Collision(),
      ex = make(),
      p = V(),
      ship = { root: new Group(), port: -1 },
      points = [V(), V(), V(), V()]
    ex.world.fleet.ship = ship
    c.deck = V(1, 3.69, -3.6)
    for (let i = 0; i < 32; i++) {
      ship.root.position.set(i, 0, 30)
      floatShip(ship.root, waves, i * 0.08, points)
      expect(ship.root.position.y).toBeCloseTo(
        points.reduce((y, q) => y + q.y / 4, 0),
      )
      c.resolve(ex, p, p.clone(), true, 0.01)
      expect(ship.root.worldToLocal(p.clone()).distanceTo(c.deck)).toBeLessThan(
        1e-6,
      )
    }
  })
  it('limita bordes, escalera, acceso y puerta de cabina', () => {
    expect(deckHeight(3.5, 2)).toBeNull()
    expect(deckHeight(2.32, -7.7)).toBeGreaterThan(4)
    expect(deckHeight(0, -5.16)).toBe(2.04)
    expect(deckHeight(1, -5.16)).toBeNull()
  })
  it('la fuerza de evasión apunta en dirección opuesta y disminuye con la distancia', () => {
    const force = (x) => avoidPredators(V(), [{ p: V(x, 0, 0) }]).x
    expect(force(1)).toBeLessThan(force(4))
    expect(force(4)).toBeLessThan(0)
    expect(force(7)).toBe(0)
  })
})
