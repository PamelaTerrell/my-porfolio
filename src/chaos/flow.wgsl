// One lane owns one time-ordered orbit. Only the last 256 samples survive.
struct Settings {
  model: vec4f,
  origin: vec4f,
  scale: vec4f,
  view: vec4f,
  frame: vec4f,
  paint: vec4f
}
@group(0) @binding(0) var<uniform> settings: Settings;
@group(0) @binding(1) var<storage, read_write> paths: array<vec4f>;
fn field(p: vec3f) -> vec3f {
  let x=p.x; let y=p.y; let z=p.z; let k=settings.model.y;
  switch u32(settings.model.x) {
    case 0u: {return vec3f(10.*(y-x),x*(k-z)-y,x*y-8.*z/3.);}
    case 1u: {return vec3f((z-.7)*x-k*y,k*x+(z-.7)*y,.6+.95*z-z*z*z/3.-(x*x+y*y)*(1.+.25*z)+.1*z*x*x*x);}
    case 2u: {return sin(p.yzx)-k*p;}
    case 3u: {return vec3f(y-3.*x+k*y*z,1.7*y-x*z+z,2.*x*y-9.*z);}
    default: {return vec3f(sin(k*y)-.1*cos(k*x),sin(1.3*x)-1.2*cos(1.3*y),0.);}
  }
}
fn nextState(p:vec3f)->vec3f{
  let h=settings.model.z;
  let a=field(p);
  if(h==0.){return a;}
  let b=field(p+a*(h*.5));
  let c=field(p+b*(h*.5));
  let d=field(p+c*h);
  return p+(a+2.*(b+c)+d)*(h/6.);
}
@compute @workgroup_size(64)
fn integrate(@builtin(global_invocation_id) gid:vec3u){
  let i=gid.x;
  if(i*256u>=arrayLength(&paths)){return;}
  let j=vec3u(73,151,199)*i%vec3u(257);
  var p=settings.origin.xyz+vec3f(j)/257.*.05+vec3f(f32(i/257u)*.00001);
  if(settings.model.x==2. && i%2u==1u){p= -p;}
  let burn=u32(settings.model.w);
  for(var n=0u;n<burn+256u;n++){
    p=nextState(p);
    if(n>=burn){
      let q=select(p,vec3f(p.x,0.,p.y),settings.model.z==0.);
      paths[i*256u+n-burn]=vec4f((q-settings.scale.xyz)/settings.scale.w,f32(n-burn));
    }
  }
}
struct Output {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
  @location(1) color: vec3f
}
@vertex fn vertex(@location(0) samplePoint:vec4f,@builtin(vertex_index) i:u32)->Output {
  let p=samplePoint.xyz;
  let a=settings.view.xy;let b=settings.view.zw;
  let x=dot(a,p.xy);
  let y=dot(vec2f(-a.y,a.x),p.xy);
  let z=b.x*p.z-b.y*y;
  let depth=b.x*y+b.y*p.z;
  let k=settings.frame.z/max(.4,1.-settings.frame.w*depth);
  let size=settings.frame.xy;
  let uv=vec2f(f32(i%2u),f32(i/2u))*2.-1.;
  let pix=vec2f(x,z)*min(size.x,size.y)*k+uv*settings.paint.x*2.;
  let dist=settings.paint.y-samplePoint.w;
  let light=select(.09, .65+.95*exp(-dist*.08),dist>=0.);
  let color=mix(vec3f(.12,.32,1.),vec3f(.14,1.,.82),clamp(.55+p.x*.63+depth*.5,0.,1.));
  return Output(vec4f(pix/size,0.,1.),uv,color*light*settings.paint.z*clamp(1.+depth*.5,.45,1.6));
}
@fragment fn fragment(input:Output)->@location(0) vec4f{
  let r=max(0.,1.-dot(input.uv,input.uv));
  return vec4f(input.color*r*r,1.);
}
