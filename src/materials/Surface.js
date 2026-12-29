import * as T from 'three'
import { Textures } from '../assets/Textures.js'
import { groundShader } from './ground.js'
import caustic from '../shaders/caustic.glsl?raw'
export class Surface {
  uniforms = {
    motion: { value: 1 },
    airway: { value: 0 },
    clearWater: { value: 1 },
    cutaway: { value: 0 },
    clock: { value: 0 },
    solar: { value: 0 },
    breeze: { value: 0 },
    shine: { value: 0 },
    heading: { value: 0 },
  }
  textures = new Textures()
  async init() {
    await this.textures.init()
    Object.assign(this.uniforms, this.textures.maps)
    this.wood = this.create('wood')
    this.rock = this.create('rock')
    this.canvas = this.create('canvas')
    this.shark = this.create('shark')
    this.ray = this.create('ray')
    this.dolphin = this.create('dolphin')
    this.interior = new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.46,
      metalness: 0.23,
      side: T.DoubleSide,
      fog: false,
      emissive: 0x11232d,
    })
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
    u.motion.value = Number(e.s.procedural)
    u.solar.value = e.day
    u.clock.value = e.time
    u.clearWater.value = e.s.clarity
    u.breeze.value = e.s.foliage ? e.wind : 0
    u.heading.value = (e.s.direction * Math.PI) / 180
    u.shine.value = e.s.caustics ? e.day * (1 - e.cloud * 0.75) : 0
    this.lamp.color.set(0xffb554).multiplyScalar(1.7 - e.day)
  }
  create(kind) {
    const m = new T.MeshStandardMaterial({
      roughness: ['fish', 'shark', 'ray', 'dolphin'].includes(kind)
        ? 0.42
        : 0.89,
      ...(['wood', 'rock'].includes(kind) ? this.textures.pbr(kind) : {}),
      vertexColors: true,
      side: kind === 'floor' ? T.FrontSide : T.DoubleSide,
    })
    m.customProgramCacheKey = () => kind
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, this.uniforms)
      const common =
        'varying vec3 site; uniform float motion,airway,clearWater,cutaway, solar, clock, breeze, shine, heading;\n'
      const animation =
        {
          canvas:
            'transformed.z+=breeze*.32*sin(position.y*1.32+clock*2.1+position.x*.5)*pow(max(0.,cos(position.x*.41)),2.);',
          jelly:
            'transformed.x+=.16*max(0.,-position.y)*sin(clock*2.3+site.z+position.y*4.);',
          shark:
            'transformed.x+=.058*pow(max(0.,.8-position.z),1.72)*sin(clock*4.2+position.z*1.65);transformed.y+=.048*abs(position.x)*sin(clock*3.);',
          ray: 'transformed.y+=.285*pow(abs(position.x),1.47)*sin(2.4*clock-abs(position.x)*1.68);',
          dolphin:
            'transformed.y+=.081*pow(max(0.,.7-position.z),1.53)*sin(clock*5.1+position.z*2.);',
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
    ${animation}
    ${['fish', 'shark', 'ray', 'dolphin'].includes(kind) ? 'transformed=mix(position,transformed,motion);' : ''}`,
        )
      shader.fragmentShader =
        common +
        caustic +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    ${kind === 'floor' ? 'outgoingLight*=grain(site)*texture2D(contact,(site.xz+96.)/vec2(288.,192.)).r;' : ''}
    ${kind === 'jelly' ? 'outgoingLight+=vec3(.12,.068,.16)*(.42+solar);' : ''}
    ${kind === 'wood' ? 'outgoingLight*=2.05;' : ''}
    if(site.y<0.) {
     if(cutaway>.5){
      float pathLength=distance(site,cameraPosition);
      outgoingLight=mix(outgoingLight,vec3(.004,.16,.265)*(.2+.8*solar),smoothstep(7.,43.,pathLength));
     }
     // La iluminación del objeto y la transmisión hacia la cámara son recorridos diferentes.
     float immersion=smoothstep(0.,1.2,-site.y);
     vec3 sunlight=exp(vec3(.052,.019,.012)*site.y);
     outgoingLight*=mix(vec3(1.),sunlight*(1.+.11*solar),immersion);
     vec2 bedUV=site.xz+site.y*vec2(.22,.14);
     float focus=caustic(bedUV,clock)*shine*immersion*exp(.064*site.y);
     outgoingLight+=focus*(outgoingLight*.74+vec3(.034,.072,.064));
     float path=max(0.,distance(site,cameraPosition)-airway*2.8);
     if(airway>.0 || cameraPosition.y<0.){
       vec3 tr=exp(-path*vec3(.042,.014,.008)/clearWater);
       outgoingLight=outgoingLight*tr+vec3(.008,.202,.252)*(.16+.84*solar)*(1.-tr);
     }
    }
    ${
      kind === 'canvas'
        ? `float weave=sin(site.y*78.)*sin(site.x*65.);
      float seam=smoothstep(.46,.5,abs(fract(site.x*1.75)-.5));
      outgoingLight*=.91+.025*weave-.14*seam+.07*sin(site.y*3.+site.x);`
        : ''
    }
    ${kind === 'kelp' ? `outgoingLight*=.82+.16*sin(43.*site.x+18.*site.y+5.*sin(site.z*14.));` : ''}
    #include <opaque_fragment>`,
        )
      if (kind === 'fish') {
        shader.vertexShader =
          'attribute float marking;varying vec3 pattern;\n' +
          shader.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\n pattern=vec3(position.zy,marking);',
          )
        shader.fragmentShader =
          'varying vec3 pattern;\n' +
          shader.fragmentShader.replace(
            '#include <color_fragment>',
            `
          #include <color_fragment>
          float z=pattern.x,y=pattern.y;
          if(pattern.z>.5 && pattern.z<1.5){
            float u=z+.047*cos(y*9.);
            float stripe=min(abs(u+.47),min(abs(u-.034),abs(u-.426)));
            diffuseColor.rgb=mix(vec3(.038,.013,.007),diffuseColor.rgb,smoothstep(.094,.117,stripe));
            diffuseColor.rgb=mix(vec3(1.,.94,.84),diffuseColor.rgb,smoothstep(.065,.085,stripe));
          }else if(pattern.z>1.5 && pattern.z<2.5){
            float mark=min(max(abs(y-.08-.11*z)-.069,z-.465),max(z+.25,.049-y));
            diffuseColor.rgb=mix(vec3(.004,.016,.067),diffuseColor.rgb,smoothstep(-.01,.007,mark));
            diffuseColor.rgb=mix(vec3(1.,.76,.015),diffuseColor.rgb,smoothstep(-.64,-.61,z));
          }else if(pattern.z>2.5){
            float marks=min(abs(z-.49+y*.23),abs(z+.43));
            diffuseColor.rgb=mix(vec3(.016,.02,.024),diffuseColor.rgb,smoothstep(.05,.069,marks));
          }
          if(pattern.z>.5) diffuseColor.rgb*=.96+.04*cos(y*184.)*sin(z*155.);
        `,
          )
      }
      if (kind === 'floor') groundShader(shader)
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
