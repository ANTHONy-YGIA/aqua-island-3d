uniform float time,day,cloud,wind,opacity,mirrorOn,wet,fog;
uniform sampler2D bathy,reflection;
uniform vec3 sun,moon,tint,horizon;
varying vec3 pos,top;
varying vec4 projected;
float bed(vec2 p){return texture2D(bathy,(p+vec2(96.))/vec2(288.,192.)).r*18.-16.;}
void main(){
 // Abrir la lámina donde la rampa impermeable corta el nivel del mar.
 float rampD=36.-abs(pos.x-50.);
 if(rampD>0.&&rampD<22.&&abs(pos.z-2.)<2.32){
  float floorY=1.8-10.55*smoothstep(0.,22.,rampD);
  float roof=floorY+1.45+2.35*sqrt(max(0.,1.-pow(abs(pos.z-2.)/2.32,2.)));
  if(pos.y>floorY-.16&&pos.y<roof)discard;
 }
 vec3 V=normalize(cameraPosition-pos);
 float dist=distance(cameraPosition,pos);
 vec2 q=pos.xz*1.46;
 vec2 adv=mat2(.8,.6,-.6,.8)*q;
 vec2 drift=vec2(time*.39,-time*.24);
 vec2 rip=vec2(noise2(q+drift),noise2(adv*1.47-drift))-.5;
 rip+=.48*(vec2(noise2(4.1*adv+rip+drift),noise2(6.*q-rip-drift))-.5);
 float rough=(.112+.076*wind)*mix(1.,.48,smoothstep(30.,140.,dist));
 vec3 N=normalize(top+vec3(rip.x,0.,rip.y)*rough);
 if(!gl_FrontFacing)N=-N;
 float fres=.021+.979*pow(1.-clamp(dot(V,N),0.,1.),4.65);
 vec3 sky=mix(horizon,vec3(.09,.31,.54)*day,.35);
 vec2 uv=projected.xy/max(projected.w,.01)*.5+.5;
 if(mirrorOn>.5 && gl_FrontFacing && min(uv.x,uv.y)>0. && max(uv.x,uv.y)<1.)
   sky=mix(sky,texture2D(reflection,clamp(uv+N.xz*.068,0.,1.)).rgb,.92);
 vec2 bent=refract(-V,N,.751).xz;
 float depth=max(0.,pos.y-bed(pos.xz+bent*.78+rip*.23));
 vec3 shelf=mix(vec3(.15,.67,.51),tint,1.-exp(-depth*.42));
 vec3 base=mix(shelf,vec3(.005,.093,.17),smoothstep(1.8,13.,depth));
 float light=(.12+day)*(1.-.59*cloud);
 float broad=noise2(adv*.08+drift*.17);
 base*=light*(.84+.26*broad+.31*N.x);
 float reflectance=.034+.71*fres;
 vec3 c=mix(base,sky,reflectance);
 vec3 L=sun.y>0.?sun:moon;
 float spec=max(dot(reflect(-L,N),V),0.);
 c+=mix(vec3(.6,.82,1.),vec3(1.,.84,.58),day)*(pow(spec,85.)*.15+pow(spec,780./(1.+wind))*2.6)*light;
 float shore=pos.y-bed(pos.xz+rip*.33);
 float surf=noise2(adv*1.85+rip*2.+drift);
 float bubbles=noise2(q*8.+surf*1.4-drift*1.3);
 float foam=(1.-smoothstep(.045,.63,abs(shore+.19*rip.x)))*smoothstep(.25,.81,surf*.74+bubbles*.55);
 foam+=.39*(1.-smoothstep(.0,.17,abs(shore-.42-.19*sin(time*1.35+surf*5.))))*smoothstep(.48,.68,bubbles);
 foam+=smoothstep(.29,.72,pos.y)*smoothstep(.51,.82,bubbles);
 c=mix(c,vec3(.86,.97,.94)*light,clamp(foam*.85,0.,1.));
 vec3 haze=mix(vec3(.055,.18,.27)*light,horizon,.37);
 c=mix(c,haze,1.-exp(-pow(dist*fog*.82,2.)));
 float alpha=opacity*(.27+.99*smoothstep(0.,6.5,depth))+.56*fres+.59*foam+.18*wet;
 if(!gl_FrontFacing){
   // Ventana de Snell y retorno gradual al mismo color de dispersión que el fondo.
   float incidence=clamp(dot(V,N),0.,1.);
   float windowLight=smoothstep(.43,.78,incidence);
   vec3 below=mix(vec3(.028,.225,.295),vec3(.46,.83,.87),windowLight);
   below*=light*(.92+.48*rip.x+.72*N.z);
   c=mix(below,horizon,1.-exp(-dist*dist*.00135));
   alpha=1.;
 }
 gl_FragColor=vec4(c,clamp(alpha,.08,1.));
 #include <tonemapping_fragment>
 if(!gl_FrontFacing)gl_FragColor.rgb=mix(gl_FragColor.rgb,horizon,smoothstep(17.,46.,dist));
 if(gl_FrontFacing){
   float hazeFade=smoothstep(158.,287.,dist);
   vec3 skyEdge=mix(vec3(.011,.031,.112),vec3(.534,.79,.849),day);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(skyEdge,horizon,cloud),hazeFade);
 }
 #include <colorspace_fragment>
}
