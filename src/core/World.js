import { station } from '../entities/structures/Station.js'
import { discoveries } from '../world/underwater/Discoveries.js'
import { Group, SpotLight } from 'three'
import { region } from '../physics/regions.js'
import { Tunnel } from '../world/tunnel/Tunnel.js'
import { Pelagic } from '../entities/fish/Pelagic.js'
import { Benthos } from '../entities/fish/Benthos.js'
import { Environment } from '../systems/Environment.js'
import { Surface } from '../materials/Surface.js'
import { terrain, bakeContact } from '../world/island/Terrain.js'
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
    await mat.init()
    this.sky = new Sky(scene)
    this.ocean = new Ocean(scene, env, terrain(scene, mat))
    await load(32, 'Modelando la isla')
    this.land = new Landmarks(scene, mat)
    this.stationLamp = station(scene, mat)
    this.torch = new SpotLight(0xfff2cf, 180, 25, 0.5, 0.6, 1.45)
    scene.add(this.torch, this.torch.target)
    this.tunnel = new Tunnel(scene, mat)
    this.grass = islandFlora(scene, mat, this.land.obstacles)
    this.fleet = new Fleet(scene, mat)
    await load(57, 'Poblando el arrecife')
    const reefLayer = new Group()
    scene.add(reefLayer)
    this.ocean.reefLayer = reefLayer
    this.reef = new Reef(reefLayer, mat)
    discoveries(reefLayer, mat)
    bakeContact(scene, mat, this.land.obstacles)
    this.school = new School(reefLayer, mat, this.reef.rocks, this.s)
    this.pelagic = new Pelagic(reefLayer, mat)
    this.school.predators = this.pelagic.predators
    this.benthos = new Benthos(reefLayer, mat)
    this.particles = new Particles(scene)
    await load(79, 'Preparando las cámaras')
  }
  update(dt, real, explorer, ratio) {
    const e = this.env,
      cam = explorer.camera
    if (explorer.mode === 'Cine') {
      this.hourBeforeTour ??= this.s.hour
      const t = (explorer.timer % 63) / 63
      this.s.hour =
        this.hourBeforeTour +
        (17.86 - this.hourBeforeTour) *
          Math.min(1, Math.max(0, (t - 0.845) / 0.118))
    } else if (this.hourBeforeTour != null) {
      this.s.hour = this.hourBeforeTour
      this.hourBeforeTour = null
    }
    e.update(dt)
    this.mat.update(e)
    this.land.update(e, dt)
    this.fleet.update(
      e,
      dt,
      explorer.mode === 'Velero' && dt ? explorer.keys : null,
    )
    this.tunnel.update(e.day)
    this.pelagic.update(e.time, cam.position, this.s.quality)
    this.benthos.update(e.time, cam.position)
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
    this.region = region(p, e.waves, explorer.aboard, this.cut)
    const { depth, wet } = this.region
    this.torch.visible = this.s.torch
    if (this.torch.visible) {
      this.torch.position.copy(p)
      cam.getWorldDirection(this.torch.target.position).add(p)
    }
    this.stationLamp.visible =
      p.distanceToSquared(this.stationLamp.parent.position) < 450
    this.stationLamp.intensity = 15 - 9 * e.day
    // La atenuación del océano afecta a la estructura cuando se mira desde el agua.
    for (const material of [this.tunnel.deckMaterial, this.mat.interior]) {
      if (material.fog !== wet > 0.5) {
        material.fog = wet > 0.5
        material.needsUpdate = true
      }
    }
    this.mat.uniforms.airway.value = Number(this.region.tunnel)
    this.mat.uniforms.cutaway.value = Number(this.cut)
    this.depth = depth
    this.wet = wet
    // La atmósfera exterior conserva su color submarino. Los materiales
    // interiores excluyen la niebla y la cámara sigue sin posprocesado.
    this.sky.update(
      e,
      cam,
      this.region.tunnel ? Math.min(1, depth / 2) : wet,
      depth,
      this.cut,
    )
    if (this.region.name === 'Cueva submarina') this.sky.sun.intensity *= 0.14
    this.particles.update(e, cam, wet, ratio, this.region)
    // Sobre el mar opaco no se distingue el detalle del fondo a gran altura.
    this.ocean.reefLayer.visible =
      p.y < 10 || this.s.opacity < 0.8 || this.s.wire || this.s.material
    this.grass.update(p, this.s.quality)
  }
}
