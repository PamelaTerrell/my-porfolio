import React,{useEffect,useState} from "react";
import {Dial} from "../observatory/Observatory";
import {Instruments,catalog} from "../flagship/Flagship";
import {Genesis} from "../flagship/Genesis";
import {works} from "../beyond/model";
import spiral from "../observatory/spiral.webp";
import compact from "../flagship/spiral-960.webp";

const flagship=works.find(p=>p.id==="crime-recordings");
const rest=works.filter(p=>p!==flagship);
const route=p=>p===flagship?"/quiet/work":"/quiet/work/"+p.id;
const lookup=p=>works.find(w=>w.name===p.name);
function Index({current}){
  return <section className="other" id="index">
    <small>Project index</small><h2>Additional creations</h2>
    <div>{rest.map(p=><a key={p.id} href={route(p)} aria-current={p===current?"page":undefined}>{p.name}<span>↗</span></a>)}</div>
  </section>;
}
function Atlas(){
  const [group,set]=useState(0);
  const lens=catalog[group];
  const points=lens.items.map(lookup).sort((a,b)=>Number(b===flagship)-Number(a===flagship));
  return <><section className="sky">
    <div className="intro"><small>Interactive Observatory</small><h1>Project atlas</h1>
      <p aria-live="polite">{lens.caption}</p>
      <div className="choices"><a href="/quiet/work">Flagship · Crime Recordings →</a><a href="#index">List view ↓</a></div></div>
    <div className="instrument"><div className="chart" data-lens={group}>
      <img src={spiral} srcSet={compact+" 960w, "+spiral+" 1600w"} sizes="(max-width:600px) 122vw,900px" alt=""/><Dial/>
      {points.map(p=><a className="point" key={p.id} href={route(p)} aria-current={p===flagship?"true":undefined}>{p.name}</a>)}
      <a className="point future" href="/quiet/genesis"><span>The undiscovered</span></a>
    </div>
    <div className="filters" role="group" aria-label="Project interests">{catalog.map((g,i)=><button key={g.name} aria-pressed={i===group} onClick={()=>set(i)}>{g.name}</button>)}</div></div>
  </section><Index/></>;
}
function Work({p}){
  const lead=p===flagship;
  return <><section className="scene">
    <div className="sceneNav">{lead?<small>Flagship creation</small>:<a href="/quiet/work">← Flagship · Crime Recordings</a>}<a href="#index">Additional creations ↓</a></div>
    <div className="feature">
      <img className="wash" src={p.screen} alt=""/>
      <div><small>{p.category||p.group}</small><h1>{p.name}</h1>
        <p>{lead?"I built a public records archive that brings original recordings, documents and photographs together around each case.":p.thesis||p.description}</p>
        {p.role&&<p className="role">{p.role}</p>}
        <div className="choices"><a className="primary" href={p.url}>Visit product ↗</a>{p.caseStudyPath&&<a href={p.caseStudyPath}>Case study →</a>}{p.appStoreUrl&&<a href={p.appStoreUrl}>App Store ↗</a>}</div>
      </div>
      <a href={p.url}><img className="capture" src={p.screen} alt={p.name+" website"} width="1180" height="900"/></a>
    </div>
    {lead&&<section className="continuing"><h2>Inside the archive</h2><p>I continue to request records, research cases and publish new material using tools I developed. The Next.js application connects case data in Supabase to media in Cloudflare R2. Stripe supports memberships alongside public access.</p></section>}
    <Instruments project={p} visit={item=>location.assign(route(lookup(item)))} genesisPath="/quiet/genesis"/>
  </section><Index current={p}/></>;
}
export default function Destinations({page,slug,contact}){
  const p=works.find(w=>w.id===slug)||flagship;
  useEffect(()=>{
    if(page==="work")document.title=p.name+" | Pamela J. Terrell";
    if(["#index","#lab"].includes(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView();
  },[page,p]);
  return <main>
    {page==="genesis"?<><h1 className="srOnly">Genesis Engine</h1><Genesis/></>:page==="atlas"?<Atlas/>:<Work p={p}/>}
    <section className="unknown"><div aria-hidden="true">✧</div><small>The Undiscovered</small><h2>The next discovery<br/><em>could be ours.</em></h2>
      <div className="choices"><button onClick={()=>contact(false)}>Hire Me ↗</button><button onClick={()=>contact(true)}>Build With Me ↗</button></div>
      {page!=="genesis"&&<a className="jump" href="/quiet/genesis">Create a Discovery Record →</a>}
    </section>
  </main>;
}
