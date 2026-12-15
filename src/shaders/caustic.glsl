float grain(vec3 p){
 vec2 q=p.xz;
 float ripple=sin(q.x*9.+sin(q.y*3.)+3.*sin(q.x*2.+q.y));
 return .94+.045*ripple+.09*fract(sin(dot(floor(q*32.),vec2(41.,73.)))*437.2);
}
float caustic(vec2 p,float t){
 vec2 a=p*2.6;
 a+=.85*sin(a.yx*1.31+t*.68)+.36*sin(a*.7-t);
 float k=sin(a.x+t*.7)+sin(a.y)+cos(a.x+a.y*.68-t*.85);
 return pow(max(0.,1.-abs(k)*.98),5.);
}
