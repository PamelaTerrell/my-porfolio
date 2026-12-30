import React,{memo,useEffect,useId,useMemo,useState} from "react";
import {Mark} from "../innovation/Innovation";
import Original from "../signature/Sculpture";
import Emergence from "./Emergence";
import {generate} from "./geometry";

export const works=[
  ["Emergence","An idea takes shape.","Three cubic Bézier spans close each of 192 contours. Their spacing tightens along the edges, where turquoise and sapphire threads gather into a luminous rim.","A translucent turquoise crest twisting above a blue fold."],
  ["Convergence","Two independent ideas find common ground.","Two families of 86 ellipses turn in opposite directions. Their axes change length as their centers move. Where they overlap, a third shape appears.","Paired fans of tilted ellipses meet at a woven center."],
  ["Continuum","A return to the beginning, with a difference.","Each curve winds twice around a ring while passing three times around its cross section. Shifting the phase and radius across 112 curves turns a trefoil knot into a continuous ribbon.","Three curved loops cross in a single knotted ribbon."],
  ["Possibility","A surface outgrows its outline.","A family of 112 rings bends over a saddle. A fivefold ripple grows toward the perimeter, lifting the outer edge into asymmetric folds.","A rippling open sheet rises into five undulating crests."]
];
export const Study=memo(function Study({index}){
  const key=useId();
  const lines=useMemo(()=>index?generate(index):[],[index]);
  if(!index)return <Emergence/>;
  return <svg viewBox="0 0 680 710" role="img" aria-label={works[index][3]}>
    <defs>
      <linearGradient id={key} gradientUnits="userSpaceOnUse" x1="180" x2="470" y1="110" y2="610">
        <stop stopColor="#d4fff3"/><stop offset=".24" stopColor="#3bdac9"/>
        <stop offset=".52" stopColor="#107d99"/><stop offset=".81" stopColor="#3774e0"/><stop offset="1" stopColor="#ccdfff"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke={"url(#"+key+")"}>{lines.map((points,i)=><polyline key={i} points={points} opacity={.62+.26*Math.sin(i*.125)} strokeWidth={1.04}/>)}</g>
  </svg>;
});
const modes=["Study","Compare all","Before & after"];
export default function Studies(){
  const [index,select]=useState(0);
  const [mode,setMode]=useState(0);
  const [name,intent,construction]=works[index];
  useEffect(()=>{
    document.title="Computational sculpture | Pamela J. Terrell";
    document.querySelector('meta[name="theme-color"]').content="#0b0d10";
  },[]);
  return <div className="innovation studies">
    <header><a href="/art"><Mark/> Pamela J. Terrell</a><a href="/art">Back to homepage ↗</a></header>
    <main>
      <div className="studyTop">
        <h1>Computational sculpture</h1>
        <div role="group" aria-label="Presentation">{modes.map((label,i)=><button key={label} aria-pressed={i===mode} onClick={()=>{if(i===2)select(0);setMode(i);}}>{label}</button>)}</div>
      </div>
      {mode===0?<section className="single">
        <Study index={index}/>
        <div>
          <div aria-live="polite"><h2>{name} <em>No. 0{index+1}</em></h2>
            <p className="intent">{intent}</p><p>{construction}</p></div>
          <div className="studyIndex" role="group" aria-label="Choose a sculpture">
            {works.map(([label],i)=><button key={label} aria-pressed={i===index} onClick={()=>select(i)}>0{i+1} &nbsp; {label}</button>)}
          </div>
        </div>
      </section>: mode===1?<section className="allWorks" aria-label="Compare four sculptures">
        {works.map(([label],i)=><button key={label} onClick={()=>{select(i);setMode(0);document.querySelector(".studyTop button").focus();}}>
          <Study index={i}/><span>0{i+1} &nbsp; {label} ↗</span></button>)}
      </section>:<section className="allWorks pair" aria-label="Original and revised geometry">
        <figure><Original/><figcaption>Original signature · 192 contours</figcaption></figure>
        <figure><Emergence/><figcaption>Emergence No. 01 · 192 contours</figcaption></figure>
      </section>}
    </main>
  </div>;
}
