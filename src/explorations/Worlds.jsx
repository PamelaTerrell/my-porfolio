import React, { useRef, useState } from "react";
import { portfolioProjects } from "../data/projects";
import { contactEmail } from "../data/contact";
import "./worlds.css";

const shots = import.meta.glob("../studio/screens/*.jpg", { eager:true, import:"default" });
const works = portfolioProjects.map(p => {
  const url = p.liveUrl || p.url;
  return {...p, url, shot:shots["../studio/screens/"+url.slice(8).replaceAll("/","_")+".jpg"]};
});
const get = id => works.find(p => (p.slug || p.name) === id);
const paths = [
  ["wyrmfern-hall","Learning through discovery","I turned a vision for a fantasy academy into an interactive preview. A hidden passage invites visitors to solve a reasoning challenge."],
  ["i-love-you-so-much","Sharing by design","I built two ways to share a love note. Public notes go through moderation. An unlisted note opens for anyone with its link."],
  ["crime-recordings","Access to original records","I built a publishing system that connects each case to its recordings and documents, with separate public and member access."],
  ["VinoPairings","Two ways to find a wine","I grew my first full-stack assignment into a Next.js product with a pairing finder and a conversational AI sommelier."],
  ["medicare-before-you-switch","A pause before a decision","I separated domain clues from a technical threat check so readers can see what each result actually tells them."],
].map(([id,theme,story])=>({...get(id),theme,story}));

function Actions({p}) {
  return <div className="xActions"><a href={p.url}>Visit product ↗</a>
    {p.caseStudyPath && <a href={p.caseStudyPath}>Case study →</a>}
    {p.appStoreUrl && <a href={p.appStoreUrl}>App Store ↗</a>}</div>;
}

const links = [
  [3,"Guided discovery"],
  [2,"Public and restricted access"],
  [4,"Making complex information usable"],
  [1,"Personal experiences"],
  [0,"Learning through interaction"],
];

function Threads({open}) {
  const [active,set] = useState(null);
  const item = paths[active];
  return <main className="loom">
    <svg className="silk" viewBox="0 0 1400 760" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="spectrum"><stop stopColor="#30f3ff"/><stop offset=".33" stopColor="#6964ff"/><stop offset=".6" stopColor="#e686ff"/><stop offset="1" stopColor="#ff905f"/></linearGradient></defs>
      <g fill="none" stroke="url(#spectrum)">
        {Array.from({length:74},(_,i)=>{
          const t=i/73;
          return <path key={i} strokeOpacity={.13+.38*t} strokeWidth={i%12===0?1.8:.75}
            d={`M-80 ${300+t*290} C 140 ${-210+t*440} 260 ${725-t*290} 600 ${615+t*55} S 1130 ${-275+t*590} 1490 ${290+t*240}`}/>;
        })}
      </g>
    </svg>
    <div className="knot" aria-live="polite">
      {item ? <><small>{item.theme}</small><h1>{item.name}</h1><p>{item.story}</p><Actions p={item}/><button className="connection" onClick={()=>set(links[active][0])}>{links[active][1]} → {paths[links[active][0]].name}</button><button className="reset" onClick={()=>set(null)}>Back to the map</button></> :
        <><small>Five ideas · one maker</small><h1>Follow the<br/><em>curiosity.</em></h1><p>I build products that help people find answers, share stories and step into other worlds.</p><button onClick={()=>set(0)}>Explore the connections ↓</button></>}
    </div>
    <div className="nodes">{paths.map((p,i)=><button key={p.name} aria-pressed={active===i} onClick={()=>set(i)}>
      <img src={p.shot} alt=""/><span>{p.name}</span></button>)}
      <button onClick={()=>open("build")}><b>+</b><span>Our next idea</span></button>
    </div>
  </main>;
}

const steps = [
  ["01","The question","What goes with dinner?","A pairing finder needs a starting point. Choose a dish or a wine, then search in either direction."],
  ["02","The result","Steak meets Cabernet.","Try the steak shortcut in the live finder. A direct match gives a useful answer without making someone start a chat."],
  ["03","The next question","What if dinner changes?","For a dish outside the finder, I added Viv. The AI sommelier gives people room to describe ingredients and ask for guidance."]
];
function Lab({open}) {
  const [step,set] = useState(1);
  const p = paths[3];
  return <main className="bench">
    <div className="labTitle"><small>Product anatomy / VinoPairings</small><h1>Inside a <br/>pairing<span>.</span></h1></div>
    <div className="apparatus">
      <svg viewBox="0 0 540 550" aria-hidden="true">
        <defs>
          <linearGradient id="glass"><stop stopColor="white"/><stop offset=".22" stopColor="#b9d4cb" stopOpacity=".24"/><stop offset=".65" stopColor="#fff" stopOpacity=".88"/><stop offset="1" stopColor="#97afa4"/></linearGradient>
          <linearGradient id="wine" x2=".8" y2="1"><stop stopColor="#ff7066"/><stop offset=".46" stopColor="#c01141"/><stop offset="1" stopColor="#410326"/></linearGradient>
        </defs>
        <g stroke="#48655e" fill="none" strokeDasharray="3 6">
          <circle cx="270" cy="246" r="211"/><circle cx="270" cy="246" r="168"/>
          <path d="M270 0V548M0 246H540M65 82L476 422M78 415L460 82"/>
        </g>
        <g fill="url(#glass)" stroke="#365850" strokeWidth="1.6">
          <ellipse cx="270" cy="493" rx="108" ry="19"/>
          <path d="M259 317Q270 445 256 471L193 491Q270 508 347 491L284 471Q270 445 281 317Z"/>
          <path d="M169 60C154 156 63 300 270 337C477 300 386 156 371 60Z"/>
          <ellipse cx="270" cy="60" rx="101" ry="15"/>
        </g>
        <g key={step} className="pour">
          <path fill="url(#wine)" d="M145 205Q129 300 270 328Q411 300 395 205Z"/>
          <ellipse cx="270" cy="205" rx="125" ry="24" fill="#680527" stroke="#ff7163" strokeWidth="4"/>
          {Array.from({length:13},(_,i)=><ellipse key={i} cx="270" cy={205+i*8} rx={124-i*i*.49} ry={23-i*.6} fill="none" stroke="#ffb3a2" opacity=".35"/>)}
          <path d="M186 91Q124 264 202 287" fill="none" stroke="white" strokeWidth="12" opacity=".62"/>
        </g>
        <path d="M269 60H466L500 95M340 230H510M273 413H110L66 380" fill="none" stroke="#122e27" strokeWidth="2"/>
      </svg>
      {steps.map(([n,label],i)=><button key={n} aria-label={n+" "+label} aria-pressed={step===i} onClick={()=>set(i)}>{n}</button>)}
    </div>
    <div className="notes">
      <div>{steps.map(([n,label],i)=><button key={n} aria-pressed={step===i} onClick={()=>set(i)}>{n} / {label}</button>)}</div>
      <div aria-live="polite"><h2>{steps[step][2]}</h2><p>{steps[step][3]}</p></div>
      <button className="inspect" onClick={()=>open(p)}>View the product preview ↗</button>
    </div>
    <aside><button onClick={()=>open(p)}><img src={p.shot} alt="Open VinoPairings website preview"/></button>
      <p><strong>From class project to AI sommelier.</strong> I rebuilt my first full-stack app in Next.js and added Viv for open-ended questions.</p>
      <button onClick={()=>open("build")}>+ Propose an experiment</button></aside>
  </main>;
}

const scenes = [
  [0,"Through the hidden door","Wyrmfern Hall","Four schools. One secret passage. A learning challenge waiting inside."],
  [1,"A message for one","I Love You So Much","One envelope can hold a public declaration or a note shared by link."],
  [2,"Behind the record","Crime Recordings","The original audio, the documents and the context, brought together case by case."],
  [4,"Before the decision","Medicare Before You Switch","An educational tool for a moment when a second look matters."],
];
function Cinema({open}) {
  const [i,set] = useState(0);
  const [id,title,name,caption]=scenes[i];
  const p=paths[id];
  return <main className="theatre">
    <div className="backdrop" key={id}><img src={p.shot} alt=""/></div>
    <div className="credits" aria-live="polite">
      <small>Product stories &nbsp; / &nbsp; 0{i+1} of 04 &nbsp; • &nbsp; {name}</small>
      <h1>{title}</h1><p>{caption}</p>
      <button onClick={()=>open(p)}>Inside the product ↗</button>
    </div>
    <div className="reel">{scenes.map(([key,,label],n)=>
      <button key={key} aria-pressed={i===n} onClick={()=>set(n)}><img src={paths[key].shot} alt=""/><span>0{n+1} &nbsp; {label}</span></button>)}
      <button onClick={()=>open("build")}>+ &nbsp; Write the next story</button>
    </div>
  </main>;
}

export default function Worlds({concept}) {
  const dialog = useRef(null);
  const [view,set] = useState(null);
  function open(value) {
    set(value);
    if (!dialog.current.open) dialog.current.showModal();
    dialog.current.scrollTop=0;
    dialog.current.querySelector("button").focus();
  }
  const peer=view==="build";
  const Page={threads:Threads,lab:Lab,cinema:Cinema}[concept];
  return <div className={"world "+concept}>
    <header><div><strong>Pamela J. Terrell</strong><span>Founder &amp; Full-Stack Product Developer</span></div>
      <nav><button onClick={()=>open("work")}>All work</button><button onClick={()=>open("hire")}>Hire me</button><button onClick={()=>open("build")}>Build with me ↗</button></nav>
    </header>
    <Page open={open}/>
    <dialog ref={dialog} aria-label="Portfolio details">
      <button className="dismiss" onClick={()=>dialog.current.close()}>Close ×</button>
      {view==="work" ? <><h2>All work</h2>{works.map(p=><button className="row" key={p.name} onClick={()=>open(p)}>{p.name} →</button>)}<a href="/projects">Full project archive →</a></> :
      view?.name ? <><h2>{view.name}</h2><img src={view.shot} alt={view.name+" website"}/><p>{view.story || view.thesis || view.description}</p><p>{view.role || view.featuredDecision}</p><Actions p={view}/><button className="row" onClick={()=>open("work")}>Explore all work →</button></> :
      <><h2>{peer?"What could we make together?":"What would you like to build?"}</h2>
        <p>{peer?"I’d love to meet developers, designers and founders with an idea worth testing. Tell me what you’re curious about, what you’d bring and where you’d like a second perspective.":"I design and develop websites, applications and platforms. Bring a rough idea or a product you want to improve. Who is it for, and what should they be able to do?"}</p>
        <p>{peer?"Let’s explore the idea first and discuss roles and terms together.":"No formal brief or budget required."}</p>
        <a href={"mailto:"+contactEmail+"?subject="+encodeURIComponent(peer?"Collaboration idea":"Project inquiry")}>{peer?"Start a conversation":"Discuss a project"} ↗</a><p>{contactEmail}</p></>}
    </dialog>
  </div>;
}
