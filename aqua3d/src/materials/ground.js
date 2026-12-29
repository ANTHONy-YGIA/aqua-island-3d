import code from '../shaders/ground.glsl?raw'
export function groundShader(shader) {
  shader.fragmentShader =
    code +
    shader.fragmentShader
      .replace(
        '#include <color_fragment>',
        `
 vec3 wt=vec3(max(0.,1.-vColor.x-vColor.y),vColor.rg);
 vec2 uv0=site.xz*.29;
 vec2 uv1=vec2(.75*site.x-.64*site.z,site.y+.23*site.x+.21*site.z)*.235;
 float mottling=texture2D(grass2,site.xz*.14).g-.52;
 wt=max(vec3(.0),wt+vec3(-1.,.5,.5)*mottling*wt.x*(1.-wt.x)*1.7);
 wt/=max(.01,wt.x+wt.y+wt.z);
 vec3 albedo=layers(sand0,grass0,rock0,uv0,uv1,wt);
 vec3 arm=layers(sand2,grass2,rock2,uv0,uv1,wt);
 vec3 localN=layers(sand1,grass1,rock1,uv0,uv1,wt)*2.-1.;
 vec3 tint=wt.x*mix(vec3(1.42,1.15,.87),vec3(.72,.52,.34),vColor.b)+wt.y*vec3(.81,1.23,.65)+wt.z*vec3(.77,.79,.73);
 diffuseColor.rgb=albedo*tint*mix(.65,1.,arm.r)*mix(.72,1.,smoothstep(.04,.48,abs(site.y)));
 `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `float roughnessFactor=clamp(arm.g,.42,.98);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `normal=perturb(normal,-vViewPosition,mix(uv0,uv1,wt.z),localN);`,
      )
}
