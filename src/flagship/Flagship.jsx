import React,{useState} from "react";
import Observatory from "../observatory/Observatory";
import {atlas} from "../observatory/atlas";
import {flows,voices} from "../beyond/model";
import {Genesis} from "./Genesis";
import "./flagship.css";
import small from "./spiral-960.webp";

const projects=atlas.flatMap(g=>g.items);
const id=p=>p.slug || p.name.toLowerCase().replace(/[^a-z0-9]+/g,"-");
const items=(...names)=>names.map(name=>projects.find(p=>id(p)===name));
export const catalog=[...atlas,
  {name:"Membership",caption:"Compare member access in a records archive and a narrated library.",items:items("crime-recordings","night-listener")},
  {name:"Interaction",caption:"Compare learning through exploration, guided recommendations and personal sharing.",items:items("wyrmfern-hall","vinopairings","i-love-you-so-much")}
];

export const systems=[...flows,
  {id:"wyrmfern-hall",question:"What makes a doorway worth exploring?",options:["School entrance","Hidden passage"],nodes:[
    ["Arrival","Preview","The public preview introduces an illustrated academy. I translated a supplied vision into a world for four age groups."],
    ["Great Hall","Navigation","The Great Hall uses the illustration as a navigation surface. Choose a school or look for a less obvious way through."],
    ["School","Identity","The school entrances signal different learning environments for different ages."],
    ["Lantern Vault","Challenge","A hidden passage leads to a reasoning challenge. The discovery is part of the lesson."],
    ["Learning","Design goal","Both paths invite curiosity. This is a design goal of the Next.js and React preview, not a measured learning outcome."]]},
  {id:"medicare-before-you-switch",question:"What can a website check tell you?",options:["Domain clues","Technical check"],nodes:[
    ["Website","Question","Someone wants to understand a site before sharing information."],
    ["Review","Two lenses","The product separates educational indicators from a technical check. These complementary questions can both matter."],
    ["Context","Domain","A domain can give clues about who is presenting information. A clue alone cannot establish identity."],
    ["Threats","Safe Browsing","Server-side JavaScript uses Google Safe Browsing to check for known threats. A clean result is not a guarantee."],
    ["Limits","Interpretation","Neither result verifies the offer. The interface needs to make that limitation clear."]]}
];

export function Instruments({project,visit,genesisPath=""}){
  const flow=systems.find(f=>f.id===id(project));
  const [fork,setFork]=useState(0);
  const [step,setStep]=useState(2);
  const voice=voices.find(v=>v.p.id===id(project));
  const other=projects.find(p=>id(p)===(flow?"crime-recordings":"wyrmfern-hall"));
  const route=[0,1,2+fork,4];
  function focus(i){
    if(i===2||i===3)setFork(i-2);
    setStep(i);
  }
  return <section className="laboratory" id="lab">
    {flow ? <>
      <small>The Laboratory &nbsp; / &nbsp; Signal Path</small>
      <h3>{flow.question}</h3>
      <div className="switcher">{flow.options.map((label,i)=><button key={label} aria-pressed={fork===i} onClick={()=>focus(i+2)}>{label}</button>)}</div>
      <div className="routing">
        <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
          {[0,1].map(i=><path key={fork+"-"+i} className={i===fork?"beam":""} d={"M90 150H330 C465 150 460 "+(i?237:63)+" 610 "+(i?237:63)+" S785 150 910 150"}/>)}
        </svg>
        {flow.nodes.map(([label,sub],i)=><button key={label} onClick={()=>focus(i)} aria-pressed={step===i} className={route.includes(i)?"active":""}>{label}<span>{sub}</span></button>)}
      </div>
      <div aria-live="polite"><small>{route.indexOf(step)+1} / 4 · {flow.nodes[step][0]}</small><p>{flow.nodes[step][2]}</p></div>
      <button onClick={()=>focus(route[(route.indexOf(step)+1)%4])}>{step===4?"Start again":"Next step"} →</button>
      <p className="note">Conceptual walkthrough of product decisions. No live systems are connected.</p>
    </> : <><small>The Laboratory</small><p>Trace a decision in another product.</p><button onClick={()=>visit(other)}>Explore {other.name} →</button></>}
    {voice && <a className="carry" href={genesisPath+"#genesis/"+voice.p.id}>✧ &nbsp; Bring {project.name} into Genesis ↓</a>}
  </section>;
}

const extension={
  small,catalog,Instruments,Genesis,
  remember(p){
    const hash="#world/"+id(p);
    if(location.hash!==hash)history.pushState(null,"",hash);
  },
  listen(visit){
    function follow(){
      const [,part]=location.hash.split("/");
      if(location.hash.startsWith("#world/")){
        const p=projects.find(item=>id(item)===part);
        if(p)visit(p);
      }else if(location.hash){
        document.getElementById(location.hash.slice(1).split("/")[0])?.scrollIntoView();
      }
    }
    follow();
    window.addEventListener("hashchange",follow);
    return ()=>window.removeEventListener("hashchange",follow);
  }
};
export default function Flagship(){return <Observatory extension={extension}/>;}
