import React,{useEffect,useRef,useState} from "react";
import {voices,proposal} from "../beyond/model";
import {contactEmail} from "../data/contact";
import {readSeed,record,seed} from "./record";

function save(blob,name){
  const link=document.createElement("a");
  link.href=URL.createObjectURL(blob);
  link.download="Pamela-Terrell-Discovery."+name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}

export function Genesis(){
  const [pair,set]=useState(()=>readSeed(location.hash));
  const [a,b,phase]=pair;
  const [ready,enable]=useState(false);
  const [url,display]=useState("");
  const [notice,say]=useState("");
  const area=useRef(null);

  const question=proposal(a,b);
  useEffect(()=>{
    if(!window.IntersectionObserver){enable(true);return;}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){enable(true);observer.disconnect();}
    },{rootMargin:"300px"});
    observer.observe(area.current);
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    function sync(){
      if(location.hash.startsWith("#genesis/")){
        set(readSeed(location.hash));
        area.current.focus({preventScroll:true});
      }
    }
    window.addEventListener("hashchange",sync);
    return ()=>window.removeEventListener("hashchange",sync);
  },[]);
  useEffect(()=>{
    if(!ready)return;
    let object;
    const timer=setTimeout(()=>{
      const blob=new Blob([record(pair)],{type:"image/svg+xml"});
      object=URL.createObjectURL(blob);
      display(object);
    },70);
    return ()=>{clearTimeout(timer);if(object)URL.revokeObjectURL(object);};
  },[pair,ready]);
  function update(next){
    say("");set(next);enable(true);
    history.replaceState(null,"",seed(next));
  }
  async function png(){
    const source=URL.createObjectURL(new Blob([record(pair)],{type:"image/svg+xml"}));
    try{
      const image=new Image();
      image.src=source;
      await image.decode();
      const canvas=document.createElement("canvas");
      canvas.width=1600;canvas.height=2200;
      canvas.getContext("2d").drawImage(image,0,0,1600,2200);
      canvas.toBlob(blob=>blob?save(blob,"png"):say("Please use the SVG download."));
    }catch{say("Please use the SVG download.");}
    finally{URL.revokeObjectURL(source);}
  }
  const body=["Hi Pamela,",question,"Inspired by "+a.p.name+" and "+b.p.name+" · phase "+phase+"°","","Who I’d like to help","","What I can contribute","","A first experiment"].join("\n");
  return <section className="genesis" id="genesis" tabIndex={-1} ref={area}>
    <div><small>The Undiscovered &nbsp; / &nbsp; Genesis Engine</small>
      <h2>Two sparks.<br/><em>One possibility.</em></h2>
      <p>Choose two creations. Borrow a human need from one and a way to meet it from the other.</p>
      {[a,b].map((v,i)=><label className="voiceChoice" key={i}>
        <span>{i?"II":"I"} &nbsp; {v.idea}</span>
        <select aria-label={"Creation "+(i+1)} value={v.p.id} onChange={e=>{
          const next=voices.find(x=>x.p.id===e.target.value);
          update(i?[a,next,phase]:[next,b,phase]);
        }}>{voices.filter(x=>x!==(i?a:b)).map(x=><option key={x.p.id} value={x.p.id}>{x.p.name}</option>)}</select>
      </label>)}
      <label className="tune">Phase · {phase}°<input type="range" min="0" max="180" value={phase} onChange={e=>update([a,b,+e.target.value])}/></label>
      <h3 aria-live="polite">{question}</h3>
      <a className="primary" href={"mailto:"+contactEmail+"?subject=Genesis%20collaboration&body="+encodeURIComponent(body)}>Discuss this idea ↗</a>
      <p className="note">One of 15 hand-authored questions. The curves are mathematical art, not scientific readings. Nothing is sent unless you send the email.</p>
    </div>
    <figure>
      {url&&<img src={url} width="800" height="1100" alt={"Discovery Record for "+a.p.name+" and "+b.p.name+", harmonic curves at "+phase+" degrees"}/>}
      <figcaption><button onClick={()=>save(new Blob([record(pair)],{type:"image/svg+xml"}),"svg")}>Save SVG ↓</button>
        <button disabled={!url} onClick={png}>Save PNG ↓</button></figcaption>
      <span role="status">{notice}</span>
    </figure>
  </section>;
}
