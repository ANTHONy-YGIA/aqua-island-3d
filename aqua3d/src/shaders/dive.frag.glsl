varying vec2 st;
uniform sampler2D frame;
uniform float cutaway,wet,depth,t,day,lightX;
void main(){
 float line=st.y-.5+.002*sin(st.x*39.+t)+.002*sin(st.x*65.-t*1.7);
 float under=mix(wet,1.-smoothstep(-.002,.002,line),cutaway);
 vec2 q=st+under*.00078*vec2(sin(st.y*29.+t*1.7),cos(st.x*21.+t));
 vec3 c=texture2D(frame,q).rgb;
 vec2 p=st-vec2(lightX,1.38);
 float a=atan(p.x,-p.y);
 float rays=.5+.5*sin(a*41.+t*.3+1.8*sin(a*23.-t*.24));
 float streak=.5+.5*cos(a*96.+sin(a*51.+t*.45)+t*.31);
 float shafts=(.028*pow(rays,4.)+.018*streak*streak)*(.56+.44*cos(a*14.-t*.18));
 c*=mix(vec3(1.),exp(-(depth+4.*cutaway)*vec3(.012,.005,.002)),under);
 c+=under*day*vec3(.83,1.,.94)*shafts*st.y*exp(-depth*.06);
 c*=1.-under*.26*dot(st-.5,st-.5);
 if(cutaway>.5){
  c=mix(c,vec3(.012,.42,.56)*(.15+.85*day),.8*exp(-abs(line)*145.));
  c+=vec3(.47,.84,.86)*(.15+.74*day)*(1.-smoothstep(.0002,.0018,abs(line)));
 }
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}
