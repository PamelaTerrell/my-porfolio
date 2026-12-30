import React,{useEffect,useRef,useState} from "react";
import {Flame,Contact} from "../observatory/Observatory";
import portrait from "../assets/pamela-hero-portrait2.jpg";
import compact from "../observatory/portrait-600.jpg";
import medium from "./portrait-800.jpg";
import "./innovation.css";

const role="Founder & Full-Stack Product Developer";
const title="Pamela J. Terrell";

export function Portrait({size}){
  return <img className="inPortrait" src={portrait} srcSet={compact+" 600w, "+medium+" 800w, "+portrait+" 1122w"} sizes={size} width="1122" height="1402" alt={title} fetchpriority="high"/>;
}

export function Mark(){
  return <>
    <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}>
      <filter id="flame-alpha" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 3 3 0 -0.35"/>
      </filter>
    </svg>
    <Flame/>
  </>;
}

function Nav({open}){
  return <nav aria-label="Opportunities">
    <button onClick={()=>open("hire")}>Hire Me</button>
    <button onClick={()=>open("peer")}>Build With Me <span aria-hidden="true">↗</span></button>
  </nav>;
}

function Work(){
  return <a className="inWork" href="/quiet/work">Explore My Work <span aria-hidden="true">→</span></a>;
}

function Executive({open}){
  return <main>
    <div className="plate"><Portrait size="(max-width:700px) 92vw, 46vw"/></div>
    <div className="folio">
      <header><Mark/><Nav open={open}/></header>
      <section>
        <h1>Pamela <br/>J. Terrell</h1>
        <p className="inRole">{role}</p>
        <p className="inText">I turn ideas into websites, apps and membership platforms. I design the experience, build the software and keep improving it after launch.</p>
        <Work/>
      </section>
      <footer><span>Founder of <a href="/stabile-usa">Stabile USA</a></span><button onClick={()=>open("lab")}>Experiments ↗</button></footer>
    </div>
  </main>;
}

// A family of closed cubic splines. The upper tip precesses as the lower loop
// widens. Crossing contours concentrate color along the two edges of the fold.
function Sculpture(){
  return <svg className="sculpture" viewBox="0 0 680 710" aria-hidden="true">
    <defs>
      <linearGradient id="silicate" x1="0" y1="0" x2=".8" y2="1">
        <stop stopColor="#e6fffd"/><stop offset=".23" stopColor="#35e2cb"/>
        <stop offset=".5" stopColor="#029ab0"/><stop offset=".74" stopColor="#2e72ed"/>
        <stop offset="1" stopColor="#c4deff"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke="url(#silicate)" transform="rotate(12 340 355)">
      {Array.from({length:176},(_,i)=>{
        const t=i/175,theta=t*Math.PI, s=Math.sin(theta),c=Math.cos(theta);
        const tip=315+220*c, y=36+90*(1-s)+62*t;
        const d=`M${tip} ${y} C${730-350*t} ${120+210*t} ${80+490*t} ${430-290*s} ${275+275*t} ${580-260*t}
        C${368+380*t} ${790-300*t} ${-80+466*t} ${610+255*s} ${103+180*t} ${330+134*t}
        C${180+200*t} ${118+300*s} ${570-470*t} ${350-238*t} ${tip} ${y}Z`;
        return <path key={i} d={d} strokeWidth={i%12===0?1.25:.76} opacity={.44+.43*s}/>;
      })}
    </g>
  </svg>;
}

function Computational({open}){
  return <main>
    <header><div className="byline"><Mark/><div>{title}<p>{role}</p></div></div><Nav open={open}/></header>
    <section>
      <div className="statement">
        <h1>Engineering<br/><em>what’s next.</em></h1>
        <p className="inText">I design and build original digital products, from membership systems for digital archives to an iOS app for sharing love notes.</p>
        <Work/>
      </div>
      <Sculpture/>
    </section>
    <footer><div className="byline"><Portrait size="90px"/><div>{title}<p>Independent founder · Stabile USA</p></div></div>
      <button onClick={()=>open("lab")}>Explore the experiments ↗</button>
    </footer>
  </main>;
}

function Future({open}){
  return <main>
    <header><Mark/><p>{role}</p><Nav open={open}/></header>
    <h1>{title}</h1>
    <section>
      <div className="manifesto"><h2>What if?<br/>Let’s find out.</h2>
        <p className="inText">Bring me a problem or an idea. I’ll help define a first version, design the experience and build the software that makes it work.</p>
        <Work/>
      </div>
      <Portrait size="(max-width:700px) 74vw, 31vw"/>
      <div className="fold" aria-hidden="true">
        {Array.from({length:17},(_,i)=><i key={i} style={{"--step":i}}/>)}
      </div>
    </section>
    <footer><span>Augusta, Georgia</span><button onClick={()=>open("lab")}>Experimental work ↗</button></footer>
  </main>;
}

export default function Innovation({concept}){
  const dialog=useRef(null);
  const [panel,set]=useState("lab");
  const Page={executive:Executive,form:Computational,future:Future}[concept];
  useEffect(()=>{
    document.title=title+" | "+role;
    document.querySelector('meta[name="theme-color"]').content={executive:"#f6f4ee",form:"#0b0d10",future:"#f2f4f5"}[concept];
  },[concept]);
  function open(which){set(which);dialog.current.showModal();}
  return <div className={"innovation "+concept}>
    <Page open={open}/>
    <dialog ref={dialog} aria-label={panel==="lab"?"Experimental work":panel==="peer"?"Build With Me":"Hire Me"}>
      <button className="inClose" onClick={()=>dialog.current.close()}>Close ×</button>
      {panel==="lab"?<>
        <h2>Experimental work</h2>
        <p>Explore how I use code to connect ideas, explain complex systems and make art.</p>
        <a href="/flagship">The Observatory →</a>
        <a href="/quiet/atlas">Interactive project atlas →</a>
        <a href="/quiet/work#lab">Laboratory · Signal Path →</a>
        <a href="/quiet/genesis">Genesis Engine · Discovery Records →</a>
      </>:<Contact key={panel} peer={panel==="peer"}/>}
    </dialog>
  </div>;
}
