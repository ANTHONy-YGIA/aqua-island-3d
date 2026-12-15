import * as T from 'three'
import { V } from '../geometries/kit.js'
import { ground } from '../world/island/height.js'
import { clamp, ease } from '../utils/math.js'
const dest = V(),
  look = V(),
  right = V(),
  dir = V(),
  up = V(0, 1, 0),
  goal = new T.Object3D()
const tour = new T.CatmullRomCurve3(
  [
    V(18, 14, 48),
    V(-21, 12, 30),
    V(-10, 13, 13),
    V(4, 11, 11),
    V(20, 7, 18),
    V(13, 2, 31),
    V(2, -3, 32),
    V(-4, -4.6, 27),
    V(-14, -2, 27),
    V(-29, 5, 25),
  ],
  true,
)
export class Explorer {
  camera = new T.PerspectiveCamera(45, 1, 0.055, 420)
  mode = 'Orbital'
  focus = V(0, 4.5, 0)
  free = V()
  yaw = 0.13
  pitch = 0.215
  radius = 54
  blend = 1
  timer = 0
  constructor(world, keys) {
    this.world = world
    this.keys = keys
    this.update(0, 0)
  }
  switch(mode, fish = null) {
    const c = this.camera
    this.startFov = c.fov
    this.start = c.position.clone()
    this.startQ = c.quaternion.clone()
    this.blend = 0
    this.mode = mode
    this.fish = fish
    this.timer = 0
    this.deck = false
    document.exitPointerLock?.()
    if (mode === 'Orbital') {
      this.focus.set(0, 4.5, 0)
      this.yaw = 0.13
      this.pitch = 0.215
      this.radius = 54
    }
    if (mode === 'A pie') {
      this.free.set(3.7, 3, 10.4)
      this.yaw = 0.53
      this.pitch = 0.46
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
        this.focus.clampLength(0, 42)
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
      this.radius = clamp(this.radius * Math.exp(0.001 * y), 5, 100)
  }
  move(dt) {
    const { s, land } = this.world,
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
    const floor = ground(dest.x, dest.z)
    const hit = land.obstacles.some(
      (o) => (dest.x - o.x) ** 2 + (dest.z - o.z) ** 2 < o.r * o.r,
    )
    if (!walk || !hit) p.copy(dest)
    p.x = clamp(p.x, -85, 85)
    p.z = clamp(p.z, -85, 85)
    if (walk) {
      const pier =
        Math.abs(p.x - 5) < (p.z > 19.6 ? 2.6 : 1.29) &&
        p.z > 10.3 &&
        p.z < 22.2
      p.y = Math.max(ground(p.x, p.z) + 1.65, pier ? 2.65 : -30)
    } else p.y = clamp(p.y, floor + 0.54, 80)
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
        dest.copy(look).addScaledVector(dir.copy(f.v).normalize(), -3.2)
        dest.y += 0.83
        dest.addScaledVector(right.crossVectors(dir, up), 1.3)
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
      dest.copy(p).addScaledVector(dir, this.deck ? 1.24 : -11.8)
      dest.y += this.deck ? 1.52 : 5.5
      if (!this.deck) dest.addScaledVector(right.crossVectors(dir, up), 4.4)
      if (this.blend === 1) dest.lerp(cam.position, Math.exp(-6 * dt))
      look.copy(p).addScaledVector(dir, this.deck ? 11 : 1.35)
      look.y += 1.87
    } else if (this.mode === 'Corte') {
      dest.set(1.5, 0, 42)
      look.copy(dest).add(dir.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)))
    } else if (this.mode === 'Cine') {
      const t = (this.timer / 63) % 1
      tour.getPointAt(t, dest)
      look
        .set(-3, 8, 1)
        .lerp(
          dir.set(0, -3.9, 24),
          T.MathUtils.smoothstep(t, 0.39, 0.61) *
            (1 - T.MathUtils.smoothstep(t, 0.78, 0.97)),
        )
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
      this.mode === 'Corte' ? 65 : 45,
      ease(this.blend),
    )
    if (cam.fov !== angle) {
      cam.fov = angle
      cam.updateProjectionMatrix()
    }
    cam.updateMatrixWorld()
  }
}
