import React from "react";

// Loft closed Bézier sections between two asymmetric profiles. Uneven spacing
// gathers filaments along the rims without filters, textures or a render loop.
function contour(t){
  const s=Math.sin(Math.PI*t);
  const x=315+220*Math.cos(Math.PI*t);
  const y=36+90*(1-s)+62*t;
  const n=Math.round;
  return [
    "M",n(x),n(y),
    "C",n(730-350*t),n(120+210*t),n(80+490*t),n(430-290*s),n(275+275*t),n(580-260*t),
    "C",n(368+380*t),n(790-300*t),n(-80+466*t),n(610+255*s),n(103+180*t),n(330+134*t),
    "C",n(180+200*t),n(118+300*s),n(570-470*t),n(350-238*t),n(x),n(y),"Z"
  ].join(" ");
}
const curves=Array.from({length:192},(_,i)=>{
  const u=i/191;
  return contour(u-.046*Math.sin(2*Math.PI*u));
});
export default React.memo(function Sculpture(){
  return <svg className="silica" aria-hidden="true" viewBox="0 0 680 710">
    <defs>
      <linearGradient id="prism" gradientUnits="userSpaceOnUse" x1="180" y1="75" x2="488" y2="636">
        <stop stopColor="#f0fffd"/><stop offset=".15" stopColor="#68e6cd"/>
        <stop offset=".34" stopColor="#009eab"/><stop offset=".48" stopColor="#276281"/>
        <stop offset=".63" stopColor="#0199c3"/><stop offset=".84" stopColor="#255fc2"/>
        <stop offset="1" stopColor="#d2eaff"/>
      </linearGradient>
    </defs>
    <g transform="rotate(12 340 355)" fill="none" stroke="url(#prism)">
      {curves.map((d,i)=><path key={i} d={d} strokeWidth={i%16===0?1.3:.82} opacity={.54+.38*Math.sin(i/191*Math.PI)}/>)}
    </g>
  </svg>;
});
