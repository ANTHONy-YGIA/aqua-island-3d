varying vec3 N,P;
uniform float solar;
void main(){
 vec3 V=normalize(P),n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 float f=.04+.96*pow(1.-max(dot(n,V),0.),5.);
 vec3 ray=refract(-V,n,.668);
 float glow=pow(max(0.,dot(reflect(-V,n),normalize(vec3(.3,.87,.24)))),48.);
 vec3 c=mix(vec3(.015,.25,.34),vec3(.32,.72,.8),f)+.054*abs(ray.y)+glow*.27;
 gl_FragColor=vec4(c*(.43+.66*solar),.017+f*.155+glow*.083);
 #include <colorspace_fragment>
}
