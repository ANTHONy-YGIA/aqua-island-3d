uniform vec4 bands[3];
uniform mat4 mirrorVP;
varying vec3 pos, top;
varying vec4 projected;
void main(){
 pos=position;top=vec3(0.,1.,0.);
 for(int i=0;i<3;i++){
  vec4 w=bands[i];
  float p=dot(w.xy,pos.xz)-w.w;
  pos.y+=w.z*sin(p);
  top.xz-=w.xy*w.z*cos(p);
 }
 projected=mirrorVP*vec4(pos.x,0.,pos.z,1.);
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}
