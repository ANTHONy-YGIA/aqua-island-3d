import { CatmullRomCurve3 } from 'three'
import { V } from '../geometries/kit.js'
import { tunnelY, tunnelZ } from '../physics/regions.js'
import { clamp, smooth } from '../utils/math.js'
const approach = new CatmullRomCurve3([
  V(25, 44, 89),
  V(-18, 24, 54),
  V(-13, 18, 18),
  V(0, 10, 17),
  V(5, 6, 21),
  V(5, 7, 12),
  V(7, 7, 3),
  V(11, 3.5, 2),
  V(14, 3.45, 2),
])
const out = new CatmullRomCurve3([
  V(86, 3.45, 2),
  V(91, 4, 2),
  V(90, 10, 9),
  V(106, 17, 20),
  V(89, 8, 33),
  V(80, -3, 34),
  V(61, -6, 36),
  V(33, -6, 53),
  V(27, -9.7, 53),
  V(19, -5, 53),
  V(-2, -4, 33),
  V(-16, 7, 38),
  V(-14, 27, 62),
  V(25, 44, 89),
])
export function cinema(t, p, target) {
  if (t < 0.32) {
    approach.getPointAt(t / 0.32, p)
    target
      .set(-3, 9, 0)
      .lerp(V(12, 5, 25), smooth(0.1, 0.18, t))
      .lerp(V(16, 3.3, 2), smooth(0.187, 0.264, t))
  } else if (t < 0.57) {
    const x = 14 + (72 * (t - 0.32)) / 0.25
    p.set(x, tunnelY(x) + 1.65, tunnelZ(x))
    const s = Math.min(86, x + 5)
    const angle = Math.sin(Math.PI * clamp((x - 36) / 28))
    target.set(x + 5, tunnelY(s) + 1.65 + 3.5 * angle, tunnelZ(s) - 4 * angle)
  } else {
    out.getPointAt((t - 0.57) / 0.43, p)
    target
      .set(99, 4, 2)
      .lerp(V(60, -5, 31), smooth(0.64, 0.71, t))
      .lerp(V(27, -10, 42), smooth(0.71, 0.78, t))
      .lerp(V(1, -4, 26), smooth(0.82, 0.88, t))
      .lerp(V(-3, 9, 0), smooth(0.89, 0.97, t))
  }
}
