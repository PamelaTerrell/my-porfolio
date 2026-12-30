import React,{memo,useId} from "react";

// Preserve the three cubic spans of the original loft. The index is warped
// monotonically to compress the rims. Subpixel coordinates avoid stair steps.
export function section(i){
  const u=i/191;
  const t=u-.049*Math.sin(2*Math.PI*u);
  const s=Math.sin(Math.PI*t);
  const x=315+220*Math.cos(Math.PI*t);
  const y=36+90*(1-s)+62*t;
  const curl=18*Math.sin(2*Math.PI*t)*s;
  const p=[
    x,y,730-350*t,120+210*t,80+490*t+curl,430-290*s,275+275*t,580-260*t,
    368+380*t,790-300*t,-80+466*t,610+255*s-curl,103+180*t,330+134*t,
    180+200*t,118+300*s+curl,570-470*t,350-238*t,x,y
  ].map(n=>Math.round(n*100)/100);
  return "M"+p.slice(0,2).join(" ")+" C"+p.slice(2).join(" ")+"Z";
}

const bands=Array.from({length:3},(_,k)=>Array.from({length:64},(_,j)=>{
  const i=k*64+j;
  const edge=Math.cos(i*Math.PI/191)**12;
  return <path key={i} d={section(i)} strokeWidth={.78+edge*.28}
    opacity={.59+.18*Math.cos(i*.116)+.19*edge}/>;
}));

const spectra=[
  ["#ddfff3","#33d5cd","#076486","#102949","#2f80dd","#afdbff"],
  ["#befff5","#12b8a7","#0081a7","#17416e","#275fbd","#d5ebff"],
  ["#f0fff9","#7df2d5","#0c9ca5","#007daa","#284fc2","#d9faff"]
];
const stops=[0,.19,.36,.52,.77,1];

const description="Emergence No. 01. Turquoise filaments rise from a sapphire fold, twisting into a pale, translucent crest.";
const Emergence=memo(function Emergence({kinetic=false}){
  const id=useId();
  function layer(k){
    return <g key={k}>
      <defs>
        <linearGradient id={id+k} gradientUnits="userSpaceOnUse"
          x1={125+90*k} y1="75" x2={520-56*k} y2="636">
          {spectra[k].map((color,i)=><stop key={i} offset={stops[i]} stopColor={color}/>)}
        </linearGradient>
      </defs>
      <g transform="rotate(12 340 355)" fill="none" stroke={"url(#"+id+k+")"}>{bands[k]}</g>
    </g>;
  }
  if(kinetic)return <div className="emergence" role="img" aria-label={description}>
    {bands.map((_,k)=><div key={k} className={"veil layer"+k}>
      <svg aria-hidden="true" viewBox="0 0 680 710">{layer(k)}</svg>
    </div>)}
  </div>;
  return <svg role="img" aria-label={description} viewBox="0 0 680 710">
    {bands.map((_,k)=>layer(k))}
  </svg>;
});
export default Emergence;
