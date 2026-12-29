uniform sampler2D contact;
uniform sampler2D sand0,grass0,rock0,sand1,grass1,rock1,sand2,grass2,rock2;
vec3 layers(sampler2D s,sampler2D g,sampler2D r,vec2 uv,vec2 cliff,vec3 weights){
 return texture2D(s,uv).rgb*weights.x+texture2D(g,uv*.64).rgb*weights.y+texture2D(r,cliff).rgb*weights.z;
}
vec3 perturb(vec3 N,vec3 pos,vec2 coord,vec3 tangentNormal){
 vec3 a=dFdx(pos),b=dFdy(pos);vec2 du=dFdx(coord),dv=dFdy(coord);
 vec3 u=cross(b,N),v=cross(N,a);
 vec3 T=u*du.x+v*dv.x,B=u*du.y+v*dv.y;
 float inv=inversesqrt(max(1.e-12,max(dot(T,T),dot(B,B))));
 return normalize(N*tangentNormal.z+(T*tangentNormal.x+B*tangentNormal.y)*inv*.64);
}
