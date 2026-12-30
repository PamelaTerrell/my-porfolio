import React,{useEffect,useMemo,useRef,useState} from "react";
import {proposal,works,lenses,flows,byId,voices,score} from "./model";
import {contactEmail} from "../data/contact";
import flame from "../observatory/flame-256.png";
import portrait from "../observatory/portrait-600.jpg";
import spiral from "../observatory/spiral.webp";
import "./beyond.css";

function useRoute(){
  const read=()=>new URLSearchParams(location.hash.slice(1));
  const [params,set]=useState(read);
  useEffect(()=>{
    const sync=()=>set(read());
    window.addEventListener("hashchange",sync);
    return ()=>window.removeEventListener("hashchange",sync);
  },[]);
  return [params,changes=>{
    const next=new URLSearchParams(params);
    for(const [key,value] of Object.entries(changes))next.set(key,value);
    location.hash=next.toString();
  }];
}

function Links({p}){
  return <div className="bxlinks"><a href={p.url}>Visit product ↗</a>{p.caseStudyPath&&<a href={p.caseStudyPath}>Case study →</a>}</div>;
}

function Parallax({params,go,open}){
  const lens=lenses.find(l=>l.name===params.get("lens"))||lenses[0];
  const items=lens.items;
  const current=items.find(p=>p.id===params.get("focus"))||items[0];
  const index=items.indexOf(current);
  const shift=n=>go({focus:items[(index+n+items.length)%items.length].id});
  return <section className="parallax">
    <small>01 &nbsp; / &nbsp; Parallax</small>
    <h1>What draws you in?</h1>
    <div className="bxtabs">{lenses.map(l=><button key={l.name} aria-pressed={lens===l} onClick={()=>go({lens:l.name,focus:l.items[0].id})}>{l.name}</button>)}</div>
    <div className="orbit" data-size={items.length}>
      <img className="nebula" src={spiral} alt=""/>
      <svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">
        {[0,1,2].map(i=><ellipse key={i} cx="500" cy="195" rx={436-i*34} ry={137-i*16} fill="none" stroke="#e2d1af66" strokeDasharray={i===1?"2 7":"none"}/>)}
      </svg>
      {items.map((p,i)=>{
        const theta=2*Math.PI*(i-index)/items.length;
        const z=(1+Math.cos(theta))/2;
        return <button className="satellite" key={p.id} aria-label={p.name} aria-pressed={p===current}
          style={{left:50+36*Math.sin(theta)+"%",top:14+58*z+"%","--slot":(i-index+items.length)%items.length,zIndex:Math.round(z*10),transform:"translate(-50%,-50%) scale("+(.54+.46*z)+")"}}
          onClick={()=>p===current?open(p):go({focus:p.id})}>
          <img src={p.screen} alt=""/><span>{p.name}</span>
        </button>;
      })}
    </div>
    <div className="target">
      <button aria-label="Previous project" onClick={()=>shift(-1)}>←</button>
      <button className="focus" onClick={()=>open(current)} aria-live="polite">{current.name} <span>· Explore ↗</span></button>
      <button aria-label="Next project" onClick={()=>shift(1)}>→</button>
    </div>
    <p>{current.category || current.description}</p>
    <div className="bxlinks"><a href={current.url}>Visit product ↗</a><button onClick={()=>open("index")}>All 13 projects</button></div>
  </section>;
}

function Signal({params,go}){
  const flow=flows.find(f=>f.id===params.get("system"))||flows[0];
  const p=byId(flow.id);
  const fork=params.get("route")==="1"?1:0;
  const path=[0,1,2+fork,4];
  const step=path.includes(Number(params.get("node")))?Number(params.get("node")):path[2];
  const selected=params.has("node")?step:path[2];
  const node=flow.nodes[selected];
  function focus(n){go({node:n,route:n===2?0:n===3?1:fork});}
  return <section className="signal">
    <div className="sighead"><small>02 &nbsp; / &nbsp; Signal path</small>
      <select aria-label="Product system" value={p.id} onChange={e=>go({system:e.target.value,node:2,route:0})}>
        {flows.map(f=><option key={f.id} value={f.id}>{byId(f.id).name}</option>)}
      </select>
    </div>
    <h1>{flow.question}</h1>
    <div className="bxtabs">{flow.options.map((label,i)=><button key={label} aria-pressed={i===fork} onClick={()=>focus(i+2)}>{label}</button>)}</div>
    <div className="circuit">
      <svg viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
        {[65,235].map((y,i)=><path key={i+"-"+fork} className={fork===i?"lit":""} d={`M95 150H335 C460 150 455 ${y} 610 ${y} S780 150 910 150`}/>)}
      </svg>
      {flow.nodes.map(([label,sub],i)=><button key={label} onClick={()=>focus(i)} aria-pressed={selected===i} className={path.includes(i)?"on":""}>
        <b>{label}</b><span>{sub}</span>
      </button>)}
    </div>
    <div className="readout">
      <a href={p.url}><img src={p.screen} alt={p.name}/></a>
      <div aria-live="polite"><small>Step {path.indexOf(selected)+1} of 4 · {node[0]}</small><p>{node[2]}</p>
        <button onClick={()=>focus(path[(path.indexOf(selected)+1)%4])}>{selected===4?"Start again":"Trace next step"} →</button></div>
      <Links p={p}/>
    </div>
    <p className="bxnote">Conceptual map of a successful journey. Connections show product decisions, not live traffic or deployment topology.</p>
  </section>;
}

function Duet({params,go,open}){
  const first=voices.find(v=>v.p.id===params.get("a"))||voices[0];
  const second=voices.find(v=>v!==first&&v.p.id===params.get("b")) || (first===voices[4]?voices[0]:voices[4]);
  const [angle,set]=useState(42);
  const art=useRef(null);
  const lines=useMemo(()=>score(first.freq,second.freq,angle),[first,second,angle]);
  const prompt=proposal(first,second);
  function save(){
    const blob=new Blob([new XMLSerializer().serializeToString(art.current)],{type:"image/svg+xml"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);a.download="duet-"+first.p.id+"-"+second.p.id+".svg";a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  return <section className="duet">
    <div><small>03 &nbsp; / &nbsp; The unexpected duet</small>
      <h1>Two creations.<br/><em>A third idea.</em></h1>
      <p>Borrow a quality from each product. See their rhythms meet, then take the question with you.</p>
      {[first,second].map((v,i)=><div className="voice" key={i}>
        <a href={v.p.url}><img src={v.p.screen} alt={"Visit "+v.p.name}/></a>
        <label>{v.idea}<select aria-label={"Product "+(i+1)} value={v.p.id} onChange={e=>go({a:i?first.p.id:e.target.value,b:i?e.target.value:second.p.id})}>
          {voices.filter(x=>x!==(i?first:second)).map(x=><option key={x.p.id} value={x.p.id}>{x.p.name}</option>)}
        </select></label>
      </div>)}
      <label className="phase">Phase · {angle}°<input type="range" min="0" max="180" value={angle} onChange={e=>set(Number(e.target.value))}/></label>
    </div>
    <figure><svg ref={art} viewBox="-270 -270 540 540" role="img" aria-label={prompt}>
      <title>{prompt}</title>
      <defs><linearGradient id="duocolor" x2="1" y2="1"><stop stopColor="#007ae9"/><stop offset=".4" stopColor="#48ffed"/><stop offset=".72" stopColor="#a797ff"/><stop offset="1" stopColor="#ffd285"/></linearGradient></defs>
      <rect x="-270" y="-270" width="540" height="540" fill="#050916"/>
      {[250,258].map(r=><circle key={r} r={r} fill="none" stroke="#ecd8ae77" strokeDasharray={r===250?"1 5":"60 8"}/>)}
      <g fill="none" stroke="url(#duocolor)" strokeWidth=".56" opacity=".62">{lines.map((points,i)=><polyline key={i} points={points}/>)}</g>
    </svg><figcaption>Harmonic drawing · {first.freq} ∶ {second.freq} · Artistic frequencies</figcaption></figure>
    <div className="proposal"><h2 aria-live="polite">{prompt}</h2><div className="bxlinks"><button onClick={()=>open("peer",prompt+"\n\nInspired by "+first.p.name+" and "+second.p.name+".")}>Build this together ↗</button><button onClick={save}>Save artwork ↓</button></div></div>
  </section>;
}

export default function Beyond({concept}){
  const [params,go]=useRoute();
  const [state,set]=useState({});
  const modal=useRef(null);
  const {view,idea}=state;
  const peer=view==="peer";
  const Page={parallax:Parallax,signal:Signal,duet:Duet}[concept];
  useEffect(()=>{document.title="Pamela J. Terrell | "+concept;},[concept]);
  function open(view,idea=""){
    set({view,idea});
    if(!modal.current.open)modal.current.showModal();
    modal.current.scrollTop=0;
    modal.current.querySelector("button").focus();
  }
  return <div className="beyond">
    <header><a href="/observatory"><img src={flame} alt=""/><div>Pamela J. Terrell<span>Founder &amp; Full-Stack Product Developer</span></div></a>
      <nav><button onClick={()=>open("index")}>All projects</button><button onClick={()=>open("hire")}>Hire me</button><button onClick={()=>open("peer")}>Build with me ↗</button></nav>
    </header>
    <main><Page params={params} go={go} open={open}/></main>
    <footer><a href="/observatory"><img src={portrait} alt=""/>Meet Pamela in the Observatory →</a>
      <div className="bxlinks">{["parallax","signal","duet"].map((n,i)=><a key={n} aria-current={concept===n?"page":undefined} href={"/"+n}>{["Parallax","Signal path","Duet"][i]}</a>)}</div></footer>
    <dialog ref={modal} aria-label="Observatory details"><button onClick={()=>modal.current.close()}>Close ×</button>
      {view==="index"?<><h2>All projects</h2>{works.map(p=><button className="bxrow" key={p.id} onClick={()=>open(p)}>{p.name} →</button>)}<a href="/projects">Full portfolio →</a></>:
      view?.id?<><h2>{view.name}</h2><img src={view.screen} alt={view.name+" preview"}/><p>{view.thesis||view.description}</p><p>{view.role}</p><Links p={view}/>
        {flows.some(f=>f.id===view.id)&&<a className="bxrow" href={"/signal#system="+view.id}>Trace the system →</a>}<button className="bxrow" onClick={()=>open("index")}>All projects →</button></>:
      <><h2>{peer?"Build with me":"Hire me"}</h2><p>{idea||(peer?"What would you like to explore together?":"What would you like to launch or improve?")}</p>
        <p>{peer?"Tell me what you bring and where another perspective would help. We can explore the idea before discussing roles or terms.":"Tell me who it’s for and what they need to do. No budget or technical brief required."}</p>
        <a href={"mailto:"+contactEmail+"?subject="+encodeURIComponent(peer?"Collaboration idea":"Project inquiry")+"&body="+encodeURIComponent(idea?"Hi Pamela,\n\n"+idea+"\n\nWho this could help\n\nWhat I could bring\n\nFirst experiment\n":"Hi Pamela,\n\n")}>Open email draft ↗</a><p>{contactEmail}</p></>}
    </dialog>
  </div>;
}
