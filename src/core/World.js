import { Group } from 'three'
import { Environment, immersion } from '../systems/Environment.js'
import { Surface } from '../materials/Surface.js'
import { terrain } from '../world/island/Terrain.js'
import { Landmarks } from '../entities/structures/Landmarks.js'
import { islandFlora } from '../entities/vegetation/IslandFlora.js'
import { Ocean } from '../world/ocean/Ocean.js'
import { Sky } from '../world/atmosphere/Sky.js'
import { Reef } from '../world/underwater/Reef.js'
import { School } from '../entities/fish/School.js'
import { Fleet } from '../entities/boats/Fleet.js'
import { Particles } from '../effects/Particles.js'
export class World {
  accumulator = 0
  constructor(scene, s) {
    this.scene = scene
    this.s = s
    this.env = new Environment(s)
    this.mat = new Surface()
  }
  async init(load) {
    const { scene, env, mat } = this
    this.sky = new Sky(scene)
    this.ocean = new Ocean(scene, env, terrain(scene, mat))
    await load(32, 'Modelando la isla')
    this.land = new Landmarks(scene, mat)
    this.grass = islandFlora(scene, mat, this.land.obstacles)
    this.fleet = new Fleet(scene, mat)
    await load(57, 'Poblando el arrecife')
    const reefLayer = new Group()
    scene.add(reefLayer)
    this.ocean.reefLayer = reefLayer
    this.reef = new Reef(reefLayer, mat)
    this.school = new School(reefLayer, mat, this.reef.rocks, this.s)
    this.particles = new Particles(scene)
    await load(79, 'Preparando las cámaras')
  }
  update(dt, real, explorer, ratio) {
    const e = this.env,
      cam = explorer.camera
    e.update(dt)
    this.mat.update(e)
    this.land.update(e, dt)
    this.fleet.update(
      e,
      dt,
      explorer.mode === 'Velero' && dt ? explorer.keys : null,
    )
    this.reef.update(e.time)
    this.accumulator += dt
    while (this.accumulator >= 1 / 45) {
      this.school.step(1 / 45, cam, e.time)
      this.accumulator -= 1 / 45
    }
    this.school.draw()
    explorer.update(real, dt)
    const p = cam.position
    this.cut = explorer.mode === 'Corte' && explorer.blend === 1
    const { depth, wet } = this.cut
      ? { depth: 0, wet: 0 }
      : immersion(e.waves.sample(p.x, p.z), p.y)
    this.mat.uniforms.cutaway.value = Number(this.cut)
    this.depth = depth
    this.wet = wet
    this.sky.update(e, cam, wet, depth, this.cut)
    this.particles.update(e, cam, wet, ratio)
    // Sobre el mar opaco no se distingue el detalle del fondo a gran altura.
    this.ocean.reefLayer.visible =
      p.y < 10 || this.s.opacity < 0.8 || this.s.wire || this.s.material
    this.grass.visible = p.lengthSq() < 45 * 45
  }
}
