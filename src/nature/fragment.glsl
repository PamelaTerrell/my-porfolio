#version 300 es
precision highp int;
precision highp float;
precision highp sampler2D;
uniform sampler2D grid;
uniform int view;
uniform int palette;
in vec2 uv;
in float light;
in float rim;
out vec4 color;
float getV(ivec2 p){
 int n=textureSize(grid,0).x;
 return texelFetch(grid,(p+n)%n,0).g;
}
// Interpolation affects the illustration only. The solver reads its own grid.
float vAt(vec2 p){
 ivec2 i=ivec2(floor(p));
 vec2 f=fract(p);
 return mix(mix(getV(i),getV(i+ivec2(1,0)),f.x),mix(getV(i+ivec2(0,1)),getV(i+ivec2(1,1)),f.x),f.y);
}
void main(){
 vec2 q=2.*uv-1.;
 float d=length(q);
 if(view==0&&d>.985)discard;
 vec2 p=uv*float(textureSize(grid,0).x)-.5;
 float v=vAt(p);
 vec2 slope=vec2(vAt(p+vec2(.7,0))-vAt(p-vec2(.7,0)),vAt(p+vec2(0,.7))-vAt(p-vec2(0,.7)));
 vec3 normal=normalize(vec3(-slope*6.,1.));
 vec3 l=normalize(vec3(-.45,.64,.79));
 vec3 base=vec3(.021,.046,.09);
 vec3 low=vec3(.028,.19,.4),mid=vec3(.05,.72,.68),high=vec3(.87,1.,.91);
 if(palette==1){low=vec3(.18,.14,.39);mid=vec3(.52,.62,.91);high=vec3(1.,.92,.76);}
 if(palette==2){low=vec3(.28,.09,.15);mid=vec3(.89,.37,.14);high=vec3(1.,.92,.62);}
 vec3 pigment=mix(base,low,smoothstep(.01,.17,v));
 pigment=mix(pigment,mid,smoothstep(.12,.32,v));
 pigment=mix(pigment,high,smoothstep(.29,.44,v));
 float gleam=pow(max(dot(normal,normalize(l+vec3(0,0,1))),0.),21.)*smoothstep(.035,.29,v);
 float shade=.48+.52*max(0.,dot(normal,l));
 vec3 ink=(pigment*shade+gleam*.33*high)*light+rim*.31*high;
 if(view==0)ink*=1.-.24*pow(d,5.);
 color=vec4(ink,1.);
}
