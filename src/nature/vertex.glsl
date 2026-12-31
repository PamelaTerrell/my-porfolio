#version 300 es
precision highp float;
uniform int view;
uniform float angle;
out vec2 uv;
out float light;
out float rim;
// Both parameters close around the ring. The fivefold ripple echoes Possibility.
vec3 shell(vec2 st){
 float a=6.2831853*st.x, b=6.2831853*st.y;
 float r=.57+.215*cos(b)+.042*sin(5.*a);
 vec3 p=vec3(r*cos(a),r*sin(a),.23*sin(b)+.15*cos(3.*a+.45));
 float c=cos(angle),s=sin(angle);
 p.xy=mat2(c,s,-s,c)*p.xy;
 p.yz=mat2(.71,.704,-.704,.71)*p.yz;
 return p;
}
void main(){
 vec2 corner=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1))[gl_VertexID%6];
 light=1.;rim=0.;
 if(view!=2){
  uv=corner;
  gl_Position=vec4(uv*2.-1.,0.,1.);
  return;
 }
 int cell=gl_VertexID/6;
 uv=(vec2(cell%192,cell/192)+corner)/vec2(192.,96.);
 vec3 p=shell(uv);
 vec3 normal=normalize(cross(shell(uv+vec2(.0001,0))-p,shell(uv+vec2(0,.0001))-p));
 light=.32+.73*max(0.,dot(normal,normalize(vec3(-.4,.65,.8))))+.18*p.z;
 rim=pow(1.-abs(normal.z),3.);
 gl_Position=vec4(p.xy*1.1,-p.z,1.-.19*p.z);
}
