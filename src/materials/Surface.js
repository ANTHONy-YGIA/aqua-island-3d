import * as T from 'three'
import caustic from '../shaders/caustic.glsl?raw'
export class Surface {
  uniforms = {
    cutaway: { value: 0 },
    clock: { value: 0 },
    solar: { value: 0 },
    breeze: { value: 0 },
    shine: { value: 0 },
    heading: { value: 0 },
  }
  constructor() {
    this.solid = this.create('solid')
    this.leaf = this.create('leaf')
    this.kelp = this.create('kelp')
    this.fish = this.create('fish')
    this.floor = this.create('floor')
    this.lamp = new T.MeshBasicMaterial({ color: 0xffca69 })
  }
  update(e) {
    const u = this.uniforms
    u.solar.value = e.day
    u.clock.value = e.time
    u.breeze.value = e.wind
    u.heading.value = (e.s.direction * Math.PI) / 180
    u.shine.value = e.s.caustics ? e.day * (1 - e.cloud * 0.75) : 0
    this.lamp.color.set(0xffb554).multiplyScalar(1.7 - e.day)
  }
  create(kind) {
    const m = new T.MeshLambertMaterial({
      vertexColors: true,
      side: kind === 'floor' ? T.FrontSide : T.DoubleSide,
    })
    m.customProgramCacheKey = () => kind
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms)
      const common =
        'varying vec3 site; uniform float cutaway, solar, clock, breeze, shine, heading;\n'
      const animation =
        {
          leaf: 'float sway=position.z*.055*breeze*sin(2.3*clock+site.x+site.z); transformed.y+=sway; transformed.xz+=sway*vec2(cos(heading),sin(heading));',
          kelp: 'transformed.x+=position.y*(.1+breeze*.04)*sin(clock*1.65+position.y*1.6+site.z);',
          fish: 'float beat=clock*8.+float(gl_InstanceID)*.73; transformed.x+=pow(max(0.,.25-position.z),2.)*.22*sin(beat+position.z*1.7); transformed.y+=abs(position.x)*.15*sin(beat*.5);',
        }[kind] || ''
      shader.vertexShader =
        common +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
    #include <begin_vertex>
    vec4 local=vec4(position,1.);
    #ifdef USE_INSTANCING
      local=instanceMatrix*local;
    #endif
    site=(modelMatrix*local).xyz;
    ${animation}`,
        )
      shader.fragmentShader =
        common +
        caustic +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    ${kind === 'floor' ? 'outgoingLight*=grain(site);' : ''}
    if(site.y<0.) {
     if(cutaway>.5){
      float pathLength=distance(site,cameraPosition);
      outgoingLight=mix(outgoingLight,vec3(.004,.16,.265)*(.2+.8*solar),smoothstep(3.,26.,pathLength));
     }
     outgoingLight*=exp(vec3(.106,.039,.022)*site.y);
     outgoingLight+=caustic(site.xz,clock)*shine*(.37-.25*cutaway)*vec3(.52,1.,.94)*smoothstep(0.,1.,-site.y)*exp(site.y*.095);
    }
    #include <opaque_fragment>`,
        )
      if (kind === 'floor')
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <fog_fragment>',
          `
        if(cutaway<.5 || site.y>=0.) {
          #include <fog_fragment>
        }`,
        )
    }
    return m
  }
}
