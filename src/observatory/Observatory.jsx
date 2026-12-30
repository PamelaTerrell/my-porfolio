import React, {useState, useRef} from "react";
import {atlas,lab} from "./atlas";
import {contactEmail} from "../data/contact";
import spiral from "./spiral.webp";
import flame from "./flame-256.png";
import portraitSmall from "./portrait-600.jpg";
import portrait from "../assets/pamela-hero-portrait2.jpg";
import "./observatory.css";

export function Flame(){
  return <span className="flame" aria-hidden="true"><img src={flame} width="256" height="256" alt=""/></span>;
}

function Founder(){
  return <section className="founder" id="pamela" aria-labelledby="founder-title">
    <figure>
      <Dial/>
      <img src={portrait} srcSet={portraitSmall+" 600w, "+portrait+" 1122w"}
        sizes="(max-width: 520px) 58vw, (max-width: 960px) 302px, 27vw" loading="lazy" decoding="async" width="1122" height="1402" alt="Pamela J. Terrell"/>
      <figcaption>Pamela J. Terrell<span>Founder &amp; Full-Stack Product Developer</span></figcaption>
    </figure>
    <div>
      <small>Meet Pamela</small>
      <h2 id="founder-title">The mind behind <em>the discoveries.</em></h2>
      <p>After I launch a product, I keep asking one question. What else could this do for someone?</p>
      <p>My first full-stack project, VinoPairings, started as a class assignment. I kept working on it. Now, when a dish falls outside the pairing finder, you can describe it to Viv, the AI sommelier.</p>
      <p>I founded Stabile USA as a home for my independent products and stories. I bring that same curiosity to the projects I build with other people.</p>
      <div className="choices"><a href="/stabile-usa">Explore Stabile USA →</a><a href="#sky">Return to the atlas ↑</a></div>
    </div>
  </section>;
}

export function Dial(){
  return <svg className="dial" viewBox="-300 -300 600 600" aria-hidden="true" fill="none" stroke="currentColor">
    <circle r="277"/><circle r="269" strokeDasharray="1 6"/>
    {[0,1,2].map(n=><ellipse key={n} rx={257-n*31} ry={118+n*33} transform={"rotate("+(-32+n*42)+")"}/>)}
    {Array.from({length:120},(_,i)=><path key={i} transform={"rotate("+i*3+")"} d={"M0 -277v"+(i%10?4:14)}/>)}
    <path d="M-294 0h34M260 0h34M0 -294v34M0 260v34"/>
  </svg>;
}

function Examination({steps}){
  const [step,set]=useState(0);
  return <section className="examine">
    <small>The laboratory / Trace the decision</small>
    <div className="trace">{steps.map(([label],i)=><button key={label} aria-pressed={step===i} onClick={()=>set(i)}>
      <span>0{i+1}</span>{label}</button>)}</div>
    <div aria-live="polite"><h3>{steps[step][1]}</h3><p>{steps[step][2]}</p></div>
  </section>;
}

export function Contact({peer}){
  const [status,set]=useState("");
  async function copy(){
    try{await navigator.clipboard.writeText(contactEmail);set("Copied");}
    catch{set("Select the email address to copy it manually.");}
  }
  return <><small>{peer?"Build with me":"Hire me"}</small>
    <h2>{peer?"What could we discover together?":"Bring your vision to life."}</h2>
    <p>{peer?"I’d love to meet developers, designers, founders and curious people with a question worth exploring. Tell me what you’d like to try, what you bring and where you’d welcome a partner’s perspective.":"I design and build websites, apps and membership platforms. Bring an early idea or an existing project. Who is it for, and what would you like them to be able to do?"}</p>
    <p>{peer?"Let’s explore the idea first. We can discuss roles and terms together.":"A few sentences are enough. No budget or technical brief required."}</p>
    <a className="primary" href={"mailto:"+contactEmail+"?subject="+encodeURIComponent(peer?"Collaboration idea":"Project inquiry")}>Open email draft ↗</a>
    <p>{contactEmail}</p><button onClick={copy}>Copy email</button> <span role="status">{status}</span></>;
}

export default function Observatory({extension} = {}){
  const catalog=extension?.catalog || atlas;
  const Instruments=extension?.Instruments;
  const Genesis=extension?.Genesis;
  const [group,change]=useState(0);
  const [project,select]=useState(atlas[0].items[0]);
  const [panel,show]=useState("index");
  const modal=useRef(null);
  const scene=useRef(null);
  function open(id){
    show(id);
    modal.current.showModal();
  }
  function visit(item){
    if(modal.current.open)modal.current.close();
    if(extension){
      const next=catalog.findIndex(g=>g.items.includes(item));
      if(!catalog[group].items.includes(item))change(next);
      extension.remember(item);
    }
    select(item);
    scene.current.focus({preventScroll:true});
    scene.current.scrollIntoView();
  }
  React.useEffect(()=>{
    if(!extension)return;
    return extension.listen(item=>{
      select(item);
      change(catalog.findIndex(g=>g.items.includes(item)));
      scene.current.scrollIntoView();
    });
  },[extension,catalog]);
  const steps=lab[project.slug || project.name];
  return <div className={extension?"obs flagship":"obs"}>
    {/* Use the blue and green channels only as a background mask. RGB stays intact. */}
    <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}>
      <filter id="flame-alpha" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 3 3 0 -0.35"/>
      </filter>
    </svg>
    <header><a href="#sky" className="identity"><Flame/><div>Pamela J. Terrell<strong>Founder &amp; Full-Stack Product Developer</strong></div></a>
      <nav aria-label="Primary"><button onClick={()=>open("index")}>All projects</button><a href="#pamela">Meet Pamela</a><button onClick={()=>open("hire")}>Hire me</button><button onClick={()=>open("peer")}>Build with me ↗</button></nav>
    </header>
    <main>
      <section className="sky" id="sky">
        <div className="intro"><small>The Observatory of Possibilities</small>
          <h1>Every discovery<br/>begins with <br/><em>a question.</em></h1>
          <p>I’m Pamela. I design, develop, launch and keep improving digital products, from a public records archive to an iOS app for love notes.</p>
          <div className="choices"><button className="primary" onClick={()=>visit(project)}>Explore my work ↓</button><button onClick={()=>open("index")}>Project index ↗</button></div>
          {extension && <a className="jump" href="#genesis">✧ &nbsp; Create a discovery record ↓</a>}
        </div>
        <div className="instrument">
          <div className="chart" data-lens={group}>
            <img src={spiral} srcSet={extension ? extension.small+" 960w, "+spiral+" 1600w":undefined} sizes={extension?"(max-width: 600px) 122vw, 900px":undefined} fetchpriority={extension?"high":undefined} alt="" width="1600" height="1600"/>
            <Dial/>
            {catalog[group].items.map(p=><button className="point" aria-current={extension && project===p?"true":undefined} key={p.name} onClick={()=>visit(p)}>{p.name}</button>)}
            {extension ? <button className="point future" onClick={()=>{location.hash="genesis";document.getElementById("genesis").focus();}}> <span>The undiscovered</span></button> : <button className="point future" onClick={()=>open("peer")}><span>The undiscovered</span></button>}
          </div>
          <div className="filters" role="group" aria-label="Project constellations">{catalog.map(({name},i)=><button key={name} aria-pressed={i===group} onClick={()=>{change(i);select(catalog[i].items[0]);}}>{name}</button>)}</div>
          <p aria-live="polite">{catalog[group].caption}</p>
        </div>
      </section>
      <section className="scene" ref={scene} tabIndex={-1} aria-label="Selected project">
        <div className="sceneNav"><button onClick={()=>open("index")}>☷ &nbsp; All 13 projects</button><a href="#sky">Return to atlas ↑</a></div>
        <div className="feature" key={project.name}>
          <img className="wash" loading={extension?"lazy":undefined} src={project.screen} alt=""/>
          <div aria-live="polite"><small>{project.category || project.group}</small><h2>{project.name}</h2>
            <p>{project.thesis || project.description}</p>
            {project.role && <p className="role">{project.role}</p>}
            <div className="choices"><a className="primary" href={project.url}>Visit product ↗</a>
              {project.caseStudyPath && <a href={project.caseStudyPath}>Case study →</a>}
              {project.appStoreUrl && <a href={project.appStoreUrl}>App Store ↗</a>}</div>
          </div>
          <a href={project.url}><img className="capture" src={project.screen} loading="lazy" width="1180" height="900" alt={project.name+" website preview"}/></a>
        </div>
        {Instruments ? <Instruments key={project.name} project={project} visit={visit}/> : steps && <Examination key={"lab-"+project.name} steps={steps}/>}
        <div className="related"><small>In the same constellation</small>
          {(catalog[group].items.includes(project)?catalog[group]:atlas.find(g=>g.items.includes(project))).items.filter(p=>p!==project).map(p=><button key={p.name} onClick={()=>visit(p)}>{p.name} →</button>)}
        </div>
      </section>
      <Founder/>
      {Genesis && <Genesis/>}
      <section className="unknown"><div aria-hidden="true">✧</div><small>The undiscovered</small>
        <h2>The next discovery<br/><em>could be ours.</em></h2>
        <p>Bring a project you want to launch or a question you want to explore together.</p>
        <div className="choices"><button onClick={()=>open("hire")}>Hire me ↗</button><button onClick={()=>open("peer")}>Build with me ↗</button></div>
      </section>
    </main>
    <footer><a href="#sky"><Flame/> Pamela J. Terrell ↑</a><a href="/projects">Full portfolio →</a></footer>
    <dialog ref={modal} aria-label={panel==="index"?"Project index":panel==="hire"?"Hire me":"Build with me"}>
      <button className="close" onClick={()=>modal.current.close()}>Close ×</button>
      {panel==="index"? <><h2>Project index</h2>{atlas.map(g=><div key={g.name}><small>{g.name}</small>{g.items.map(p=><button className="line" key={p.name} onClick={()=>visit(p)}>{p.name} →</button>)}</div>)}<a href="/projects">Full portfolio →</a></>:<Contact key={panel} peer={panel==="peer"}/>}
    </dialog>
  </div>;
}
