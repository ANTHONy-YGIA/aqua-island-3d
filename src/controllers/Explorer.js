import * as T from 'three'
import { Collision, walkHeight } from '../physics/Collision.js'
import { spots } from '../config/places.js'
import { cinema } from './Tour.js'
import { V } from '../geometries/kit.js'
import { ground } from '../world/island/height.js'
import { clamp, ease } from '../utils/math.js'
const dest = V(),
  look = V(),
  right = V(),
  dir = V(),
  up = V(0, 1, 0),
  goal = new T.Object3D()
export class Explorer {
  collision = new Collision()
  aboard = false
  camera = new T.PerspectiveCamera(45, 1, 0.055, 420)
  mode = 'Orbital'
  focus = V(0, 4.5, 0)
  free = V()
  yaw = -0.36
  pitch = 0.29
  radius = 73
  blend = 1
  timer = 0
  constructor(world, keys) {
    this.world = world
    this.keys = keys
    this.update(0, 0)
  }
  visit(key) {
    const [x, y, z, yaw, pitch] = spots[key]
    this.switch(y < 0 ? 'Buceo' : 'A pie')
    this.free.set(x, y < 0 ? y : walkHeight(x, z) + 1.65, z)
    this.yaw = yaw
    this.pitch = pitch
  }
  board() {
    const ship = this.world.fleet.ship
    this.switch('A pie')
    this.aboard = true
    this.collision.deck = V(0.86, 3.69, -3.65)
    this.free.copy(ship.root.localToWorld(this.collision.deck.clone()))
    this.yaw = ship.yaw + Math.PI
    this.pitch = -0.093
  }
  switch(mode, fish = null) {
    this.aboard = false
    this.collision.deck = null
    const c = this.camera
    this.startFov = c.fov
    this.start = c.position.clone()
    this.startQ = c.quaternion.clone()
    this.blend = 0
    this.mode = mode
    this.fish = fish
    this.timer = 0
    this.deck = false
    globalThis.document?.exitPointerLock?.()
    if (mode === 'Orbital') {
      this.focus.set(0, 4.5, 0)
      this.yaw = -0.36
      this.pitch = 0.29
      this.radius = 73
    }
    if (mode === 'A pie') {
      this.free.set(3.7, walkHeight(3.7, 10.4) + 1.65, 10.4)
      this.yaw = 0.53
      this.pitch = 0.27
    }
    if (mode === 'Buceo') {
      this.free.set(7, -4.36, 34)
      this.yaw = 0.76
      this.pitch = -0.048
    }
    if (mode === 'Corte') this.yaw = 0.038
    if (mode === 'Libre') {
      this.free.copy(c.position)
      c.getWorldDirection(dir)
      this.yaw = Math.atan2(-dir.x, -dir.z)
      this.pitch = Math.asin(dir.y)
    }
  }
  drag(x, y, pan) {
    if (this.mode === 'Orbital') {
      if (pan) {
        this.focus.addScaledVector(
          right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)),
          -x * this.radius * 0.001,
        )
        this.focus.y += y * this.radius * 0.001
        this.focus.clampLength(0, 144)
      } else {
        this.yaw -= x * 0.006
        this.pitch = clamp(this.pitch + y * 0.006, -0.39, 1.49)
      }
    } else {
      this.yaw -= x * 0.004
      this.pitch = clamp(this.pitch - y * 0.004, -1.53, 1.53)
    }
  }
  zoom(y) {
    if (this.mode === 'Orbital')
      this.radius = clamp(this.radius * Math.exp(0.001 * y), 5, 190)
  }
  move(dt) {
    const { s } = this.world,
      p = this.free,
      k = this.keys
    const stride = dt * s.speed * (k.has('ShiftLeft') ? 2.1 : 1)
    const walk = this.mode === 'A pie'
    dir.set(
      -Math.sin(this.yaw) * Math.cos(this.pitch),
      Math.sin(this.pitch),
      -Math.cos(this.yaw) * Math.cos(this.pitch),
    )
    right.crossVectors(dir, up).normalize()
    dest
      .copy(p)
      .addScaledVector(right, stride * (k.has('KeyD') - k.has('KeyA')))
    look.copy(dir)
    if (walk) {
      look.y = 0
      look.normalize()
    }
    dest.addScaledVector(look, stride * (k.has('KeyW') - k.has('KeyS')))
    if (!walk) dest.y += stride * (k.has('KeyE') - k.has('KeyQ'))
    this.collision.resolve(this, p, dest, walk, dt)
    dest.copy(p)
    look.copy(p).add(dir)
  }
  update(dt, sim) {
    const { fleet, school } = this.world,
      cam = this.camera
    this.timer += sim
    if (this.fish) {
      const f = this.fish
      if (this.mode === 'Cardumen') {
        look.set(0, 0, 0)
        let n = 0
        for (const b of school.fish)
          if (b.school === f.school) {
            look.add(b.p)
            n++
          }
        look.divideScalar(n)
        dest.copy(look).add(dir.set(0, 0.76, 6))
      } else {
        look.copy(f.p)
        dest
          .copy(look)
          .addScaledVector(dir.copy(f.v).normalize(), f.animal ? -7.3 : -3.2)
        dest.y += 0.83
        dest.addScaledVector(right.crossVectors(dir, up), f.animal ? 4 : 1.3)
      }
      if (this.blend === 1) dest.lerp(cam.position, Math.exp(-4 * dt))
    } else if (this.mode === 'Orbital') {
      const r = this.radius * Math.max(1, 1.16 / cam.aspect)
      dest
        .setFromSphericalCoords(r, Math.PI / 2 - this.pitch, this.yaw)
        .add(this.focus)
      look.copy(this.focus)
    } else if (this.mode === 'Velero') {
      const a = fleet.yaw,
        p = fleet.boat.position
      dir.set(Math.sin(a), 0, Math.cos(a))
      dest
        .copy(p)
        .addScaledVector(
          dir,
          this.deck ? (fleet.large ? 7.2 : 1.24) : fleet.large ? -12 : -11.8,
        )
      dest.y += this.deck ? (fleet.large ? 3.7 : 1.52) : fleet.large ? 14 : 5.5
      if (!this.deck)
        dest.addScaledVector(
          right.crossVectors(dir, up),
          fleet.large ? -33 : 4.4,
        )
      if (this.blend === 1) dest.lerp(cam.position, Math.exp(-6 * dt))
      look.copy(p).addScaledVector(dir, this.deck ? 11 : 1.35)
      look.y += fleet.large ? (this.deck ? 3.36 : 6.4) : 1.87
    } else if (this.mode === 'Corte') {
      dest.set(1.5, 0, 42)
      look.copy(dest).add(dir.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)))
    } else if (this.mode === 'Cine') {
      const t = (this.timer / 63) % 1
      cinema(t, dest, look)
    } else this.move(dt)
    dest.y = Math.max(dest.y, ground(dest.x, dest.z) + 0.45)
    goal.position.copy(dest)
    goal.lookAt(look)
    // La cámara mira hacia -Z. Object3D usa +Z por defecto.
    goal.rotateY(Math.PI)
    this.blend = Math.min(1, this.blend + dt / 1.12)
    if (this.blend < 1) {
      cam.position.lerpVectors(this.start, dest, ease(this.blend))
      cam.position.y = Math.max(
        cam.position.y,
        ground(cam.position.x, cam.position.z) + 0.5,
      )
      cam.quaternion.slerpQuaternions(
        this.startQ,
        goal.quaternion,
        ease(this.blend),
      )
    } else {
      cam.position.copy(dest)
      cam.quaternion.copy(goal.quaternion)
    }
    const angle = T.MathUtils.lerp(
      this.startFov ?? 45,
      this.mode === 'Corte'
        ? 65
        : this.mode === 'A pie' || this.mode === 'Buceo'
          ? 68
          : 45,
      ease(this.blend),
    )
    if (cam.fov !== angle) {
      cam.fov = angle
      cam.updateProjectionMatrix()
    }
    cam.updateMatrixWorld()
  }
}
