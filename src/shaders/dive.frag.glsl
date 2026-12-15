varying vec2 st;
uniform sampler2D frame;
uniform float cutaway,wet,depth,t,day,lightX;
void main(){
 float line=st.y-.5+.002*sin(st.x*39.+t)+.002*sin(st.x*65.-t*1.7);
 float under=mix(wet,1.-smoothstep(-.002,.002,line),cutaway);
 vec2 q=st+under*.0018*vec2(sin(st.y*29.+t*1.7),cos(st.x*21.+t));
 vec3 c=texture2D(frame,q).rgb;
 vec2 p=st-vec2(lightX,1.38);
 float a=atan(p.x,-p.y);
 float shafts=pow(.5+.5*sin(a*44.+t*.54+sin(a*23.-t*.24)),6.)*.17+pow(.5+.5*cos(a*21.-t*.37),8.)*.11;
 c*=mix(vec3(1.),exp(-(depth+4.*cutaway)*vec3(.065,.013,.005)),under);
 c+=under*day*vec3(.52,.97,1.)*shafts*st.y*exp(-depth*.08);
 c*=1.-under*.67*dot(st-.5,st-.5);
 if(cutaway>.5){
  c=mix(c,vec3(.012,.42,.56)*(.15+.85*day),.8*exp(-abs(line)*145.));
  c+=vec3(.47,.84,.86)*(.15+.74*day)*(1.-smoothstep(.0002,.0018,abs(line)));
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
