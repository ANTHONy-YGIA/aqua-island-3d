uniform float time,day,cloud,wind,opacity,mirrorOn,wet,fog;
uniform sampler2D bathy,reflection;
uniform vec3 sun,moon,tint,horizon;
varying vec3 pos,top;
varying vec4 projected;
void main(){
 vec3 V=normalize(cameraPosition-pos);
 float dist=distance(cameraPosition,pos);
 float bed=texture2D(bathy,pos.xz/112.+.5).r;
 float dep=1.-bed;
 vec2 q=pos.xz*1.64;
 vec2 rip=vec2(noise2(q+time*.66),noise2(q*2.-time*.53))-.5;
 vec3 N=normalize(top+vec3(rip.x,0.,rip.y)*(.085+.115*wind));
 if(!gl_FrontFacing) N=-N;
 float fres=.035+.94*pow(1.-max(dot(V,N),0.),3.7);
 vec3 sky=mix(horizon,vec3(.03,.32,.63)*day,.3);
 vec2 uv=projected.xy/max(projected.w,.01)*.5+.5;
 if(mirrorOn>.5 && gl_FrontFacing && min(uv.x,uv.y)>0. && max(uv.x,uv.y)<1.)
   sky=mix(sky,texture2D(reflection,clamp(uv+N.xz*.113,0.,1.)).rgb,.83);
 vec2 bent=refract(-V,N,.751).xz;
 float depth=1.-texture2D(bathy,(pos.xz+bent*1.26+rip*.26)/112.+.5).r;
 vec3 base=mix(vec3(.092,.86,.68),tint,smoothstep(.008,.45,depth));
 base=mix(base,vec3(.004,.225,.44),smoothstep(.48,1.,depth));
 float light=(.065+.95*day)*(1.-.55*cloud);
 base*=light*(.91+noise2(q*.36+time*.4)*.16+.36*N.x);
 vec3 c=mix(base,sky,fres*.58);
 vec3 L=sun.y>0.?sun:moon;
 float highlight=pow(max(dot(reflect(-L,N),V),0.),164.);
 float sparkle=pow(max(0.,dot(N,normalize(vec3(.26,.94,.23)))),96.);
 c+=vec3(1.,.93,.73)*(highlight*2.+sparkle*2.58)*light;
 float thread=noise2(pos.xz*vec2(1.2,6.2)+rip*.84+time*.38);
 c+=vec3(.36,.58,.52)*smoothstep(.77,.98,thread)*smoothstep(.3,.9,rip.x+.5)*light;
 float shore=abs(dep-.013-pos.y*.024+rip.x*.009);
 float foam=(1.-smoothstep(.004,.039,shore))*(.33+.75*noise2(q*3.+time));
 foam+=smoothstep(.26,.48,pos.y)*smoothstep(.42,.79,noise2(q*2.+time));
 c=mix(c,vec3(.89,1.,.99)*light,clamp(foam,0.,1.));
 c=mix(c,horizon,1.-exp(-pow(dist*fog,2.)));
 if(!gl_FrontFacing)c=mix(mix(vec3(.05,.35,.54),vec3(.43,.96,1.),.52+N.x)*light,horizon,smoothstep(8.,34.,dist));
 gl_FragColor=vec4(c,clamp(opacity*(.72+.5*smoothstep(.0,.34,dep))+.38*fres+.58*foam+.22*wet,.08,1.));
 #include <colorspace_fragment>
}
