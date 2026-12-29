import * as T from 'three'
export class Input {
  keys = new Set()
  pointers = new Map()
  constructor(canvas, bus, signal) {
    const on = (node, type, f) => node.addEventListener(type, f, { signal })
    on(window, 'keydown', (e) => {
      if (
        e.target.matches('input,select') ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return
      if (!e.repeat) bus.emit('key', e.code)
      this.keys.add(e.code)
      if (e.code === 'Space') e.preventDefault()
    })
    on(window, 'keyup', (e) => this.keys.delete(e.code))
    on(window, 'blur', () => {
      this.keys.clear()
      this.pointers.clear()
    })
    on(canvas, 'contextmenu', (e) => e.preventDefault())
    on(canvas, 'wheel', (e) => bus.emit('zoom', e.deltaY))
    on(canvas, 'pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId)
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, dist: 0 })
    })
    on(canvas, 'pointermove', (e) => {
      const last = this.pointers.get(e.pointerId)
      if (document.pointerLockElement) {
        bus.emit('drag', [e.movementX, e.movementY, false])
        return
      }
      if (!last) return
      const dx = e.clientX - last.x,
        dy = e.clientY - last.y
      last.dist += Math.hypot(dx, dy)
      if (this.pointers.size > 1) {
        const other = [...this.pointers.values()].find((p) => p !== last)
        bus.emit(
          'zoom',
          3 *
            (Math.hypot(other.x - last.x, other.y - last.y) -
              Math.hypot(other.x - e.clientX, other.y - e.clientY)),
        )
        last.dist = other.dist = 10
      } else bus.emit('drag', [dx, dy, e.buttons === 2 || e.shiftKey])
      last.x = e.clientX
      last.y = e.clientY
    })
    on(canvas, 'pointerup', (e) => {
      const p = this.pointers.get(e.pointerId)
      this.pointers.delete(e.pointerId)
      if (p?.dist < 5 && e.button === 0)
        bus.emit(
          'pick',
          new T.Vector2(
            (e.clientX / innerWidth) * 2 - 1,
            1 - (e.clientY / innerHeight) * 2,
          ),
        )
    })
    on(canvas, 'pointercancel', (e) => this.pointers.delete(e.pointerId))
    on(canvas, 'dblclick', () => bus.emit('lock'))
  }
}
export class Interaction {
  ray = new T.Raycaster()
  constructor(scene) {
    this.targets = []
    scene.traverse((o) => {
      if (o.userData.name) this.targets.push(o)
    })
  }
  pick(point, cam) {
    this.ray.setFromCamera(point, cam)
    const hit = this.ray.intersectObjects(this.targets).find((h) => {
      for (let o = h.object; o; o = o.parent) if (!o.visible) return false
      return true
    })
    if (!hit) return null
    let o = hit.object
    while (!o.userData.name) o = o.parent
    return {
      ...o.userData,
      fish: o.userData.members?.[hit.instanceId],
      object: hit.object,
    }
  }
}
