// Orthographic projection. Lightness is assigned per filament, not per pixel.
const {sin,cos,PI}=Math;
const tau=2*PI;
function line(sample,count){
  const pairs=[];
  for(let i=0;i<=count;i++){
    const [x,y]=sample(i/count);
    pairs.push(x.toFixed(1)+","+y.toFixed(1));
  }
  return pairs.join(" ");
}

// Two facing sheaves of precessing ellipses with a shared neck.
function convergence(t,side){
  const tilt=side*(.27+1.18*t);
  return line(u=>{
    const a=tau*u;
    const x=(62+104*t)*cos(a),y=(206-65*t)*sin(a);
    return [340+side*(131-40*t)+x*cos(tilt)-y*sin(tilt),
      355+side*(65-145*t)+x*sin(tilt)+y*cos(tilt)];
  },160);
}

// (2,3) torus knot family. Changing phase and minor radius swells the ribbon.
function continuum(t){
  return line(u=>{
    const a=tau*u;
    const b=3*a+1.25*t;
    const r=175+(46+53*t)*cos(b);
    return [340+r*sin(2*a),350-r*cos(2*a)*.84+76*sin(b)+52*(t-.5)];
  },288);
}

// A corrugated polar sheet folded up along a quadratic saddle.
function possibility(t){
  return line(u=>{
    const a=tau*u;
    const r=32+229*t;
    const x=r*cos(a),y=r*sin(a);
    const h=(x*x-y*y)/420+51*t*t*sin(5*a+3*t);
    return [340+.95*x-.23*y,300+.37*x+.52*y-h*.89+40*t];
  },208);
}

export function generate(index){
  if(index===1)return [-1,1].flatMap(side=>Array.from({length:86},(_,i)=>convergence(i/85,side)));
  const build=index===2?continuum:possibility;
  return Array.from({length:112},(_,i)=>build(i/111));
}
