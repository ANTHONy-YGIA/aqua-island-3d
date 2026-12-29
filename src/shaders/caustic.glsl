float grain(vec3 p){
 vec2 q=p.xz;
 float ripple=sin(q.x*9.+sin(q.y*3.)+3.*sin(q.x*2.+q.y));
 return .94+.045*ripple+.09*fract(sin(dot(floor(q*32.),vec2(41.,73.)))*437.2);
}
// Interferencia de dos familias de ondas, proyectada en el lecho.
float caustic(vec2 p,float t){
 vec2 a=mat2(.8,.6,-.6,.8)*p*3.15;
 a+=.72*sin(a.yx*1.21+t*.61)+.39*sin(a*.67-t*.71);
 vec2 b=a+.47*cos(a.yx*1.67-t*.44);
 vec2 d=abs(vec2(sin(b.x+t*.41)+sin(b.y)+cos(b.x+b.y*.82-t*.66),
    sin(a.y-t*.58)+cos(a.x*.93-t*.27)+sin(a.y*.6-a.x)));
 vec2 focus=1.-smoothstep(vec2(0.),vec2(.23,.17),d);
 return (.7*focus.x+.42*focus.y+.34*focus.x*focus.y)*(.67+.31*sin(a.x*.42+a.y*.33+t));
}
