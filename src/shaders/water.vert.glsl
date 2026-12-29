uniform vec4 bands[3];
uniform float chop;
uniform mat4 mirrorVP;
varying vec3 pos,top;
varying vec4 projected;
void main(){
 vec3 p=(modelMatrix*vec4(position,1.)).xyz;
 pos=p;
 vec3 tx=vec3(1.,0.,0.),tz=vec3(0.,0.,1.);
 for(int i=0;i<3;i++){
  vec4 w=bands[i];float phase=dot(w.xy,p.xz)-w.w;
  vec2 dir=chop*normalize(w.xy);
  float a=w.z*sin(phase),b=w.z*cos(phase);
  pos+=vec3(dir.x*b,a,dir.y*b);
  vec3 gradient=vec3(-dir.x*a,b,-dir.y*a);
  tx+=w.x*gradient;tz+=w.y*gradient;
 }
 top=normalize(cross(tz,tx));
 projected=mirrorVP*vec4(pos.x,0.,pos.z,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}
