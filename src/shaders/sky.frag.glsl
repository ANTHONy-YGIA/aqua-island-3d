uniform vec3 sun,moon,horizon,seaFog;
uniform float day,cloud,time,flash,wet,cutaway;
varying vec3 ray;
void main(){
 vec3 v=normalize(ray);
 float h=max(v.y,0.);
 float sunset=1.-smoothstep(.0,.28,abs(sun.y));
 float d=dot(v,sun),m=dot(v,moon);
 vec3 zenith=mix(vec3(.003,.009,.055),vec3(.016,.295,.76),day);
 vec3 c=mix(horizon,zenith,1.-exp(-5.4*h));
 vec2 q=v.xz/(h+.075)*1.14+vec2(time*.014,0.);
 float n=fbm(q);
 float clouds=smoothstep(.615-.4*cloud,.73-.39*cloud,n)*smoothstep(.005,.095,h);
 c+=vec3(1.,.37,.09)*sunset*pow(max(0.,d),5.)*.73;
 c+=vec3(1.,.79,.44)*(pow(max(d,0.),24.)*.34+pow(max(d,0.),450.)+.99*smoothstep(.9984,.9988,d))*day;
 vec2 star=vec2(atan(v.x,v.z),asin(v.y))*192.;
 float s=hash(floor(star));
 c+=vec3(.88,.92,1.)*(1.-smoothstep(.03,.48,day))*(smoothstep(.999,.9992,m)*1.5+pow(max(m,0.),65.)*.25+step(.986,s)*(1.-smoothstep(.05,.29,length(fract(star)-.5)))*smoothstep(.01,.16,h));
 vec3 vapor=mix(vec3(.07,.105,.18),mix(vec3(1.,.97,.91),vec3(1.,.46,.24),sunset*.72),day);
 c=mix(c,vapor*(1.2-.49*n),clouds);
 c=mix(c,vec3(.14,.19,.265)*(.41+day)*(1.25-n),smoothstep(.36,1.,cloud)*.94*smoothstep(.0,.14,h));
 c=mix(c,seaFog,cloud*(1.-smoothstep(0.,.097,h)));
if(cutaway>.5&&v.y<0.)c=vec3(.004,.16,.265)*(.2+.8*day);
 gl_FragColor=vec4(mix(c+flash*.75,seaFog,wet),1.);
 #include <colorspace_fragment>
}
