import * as T from 'three'
import { random } from '../utils/math.js'
export class Particles {
  constructor(scene) {
    const r = random(55)
    this.clouds = [0, 1, 2].map((k) => {
      const n = [1300, 210, 2000][k],
        geo = new T.BufferGeometry(),
        v = new Float32Array(n * 3)
      for (let i = 0; i < v.length; i++) v[i] = r(-1, 1)
      geo.setAttribute('position', new T.BufferAttribute(v, 3))
      const m = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { t: { value: 0 }, kind: { value: k }, power: { value: 1 } },
        vertexShader: `uniform float t,kind;void main(){
     vec3 p=position*vec3(16.,9.,16.);
     float rain=step(1.5,kind);
     p.y=mod(p.y+t*mix(.15+kind*.59,-14.,rain),18.)-9.;
     p.x+=mix(sin(t+position.z*14.)*.31,-.23*p.y,rain);
     vec4 eye=modelViewMatrix*vec4(p,1.);
     gl_PointSize=clamp((14.+kind*59.)/max(.1,-eye.z),1.,21.);
     gl_Position=projectionMatrix*eye;
     vec3 w=(modelMatrix*vec4(p,1.)).xyz;
     float center=2.+4.3*pow(max(0.,sin(3.14159265*clamp((w.x-30.)/40.,0.,1.))),2.);
     if((kind<1.5&&w.y>-.18)||(kind>1.5&&w.y<0.)||(w.x>13.7&&w.x<86.3&&abs(w.z-center)<3.6&&w.y<5.8))gl_Position=vec4(2.,2.,2.,1.);
    }`,
        fragmentShader: `uniform float kind,power; void main(){
     vec2 p=gl_PointCoord-.5;
     if(kind>1.5)p.x=(p.x+p.y*.2)*10.;
     float d=length(p);
     if(d>.49)discard;
     float a=kind==1.?(.18+smoothstep(.34,.45,d)*.59):.4;
     gl_FragColor=vec4(.72,.96,1.,power*a);
    }`,
      })
      const obj = new T.Points(geo, m)
      obj.frustumCulled = false
      obj.renderOrder = 4
      scene.add(obj)
      return obj
    })
  }
  update(e, cam, wet, ratio, region) {
    this.count = 0
    this.clouds.forEach((o, k) => {
      const a =
        k === 2
          ? region.dry
            ? 0
            : e.rain * (1 - wet)
          : region.tunnel
            ? 0.85
            : wet
      o.visible = e.s.particles && a > 0.01
      if (!o.visible) return
      o.position.copy(cam.position)
      o.material.uniforms.t.value = e.time
      o.material.uniforms.power.value = a
      const n = Math.floor(o.geometry.attributes.position.count * ratio)
      o.geometry.setDrawRange(0, n)
      this.count += n
    })
  }
}
