import React,{useEffect,useRef,useState} from "react";
import {Contact,Flame} from "../observatory/Observatory";
import portrait from "../assets/pamela-hero-portrait2.jpg";
import compact from "../observatory/portrait-600.jpg";
import sky from "../flagship/spiral-960.webp";
import "./quiet.css";

const Destinations=React.lazy(()=>import("./Destinations"));
const [, , page="",slug]=location.pathname.split("/");

function Sky(){
  // Fixed positions keep the chart stable through rerenders and hydration.
  const field=Array.from({length:244},(_,i)=>{
    const x=500+500*Math.sin(i*173.71);
    const y=320+320*Math.cos(i*81.53);
    return <circle key={i} cx={x} cy={y} r={i%11===0?1.1:.54} opacity={.2+i%7*.085}/>;
  });
  return <div className="quietSky" aria-hidden="true">
    <img src={sky} alt=""/>
    <svg viewBox="0 0 1000 640" preserveAspectRatio="xMidYMid slice">
      <g fill="#d8ecff">{field}</g>
      <g stroke="#bbcde0" strokeWidth=".45" opacity=".29" fill="none" transform="rotate(-18 660 360)">
        <ellipse cx="666" cy="360" rx="720" ry="238"/>
        <ellipse cx="666" cy="360" rx="720" ry="247" strokeDasharray="1 5"/>
        <ellipse cx="666" cy="360" rx="720" ry="345"/>
      </g>
    </svg>
  </div>;
}

function Home(){
  const [paused,pause]=useState(false);
  useEffect(()=>{
    function visibility(){document.querySelector(".quietSky")?.classList.toggle("rest",document.hidden);}
    document.addEventListener("visibilitychange",visibility);
    return ()=>document.removeEventListener("visibilitychange",visibility);
  },[]);
  return <main className={"arrival"+(paused?" stopped":"")}>
    <Sky/>
    <div className="signature">
      <h1>Pamela J. Terrell</h1>
      <p className="vocation">Founder &amp; Full-Stack Product Developer</p>
      <div className="meridian" aria-hidden="true">✧</div>
      <p className="question">Every discovery begins<br/><em>with a question.</em></p>
      <p className="introLine">I turn the questions that stay with me into websites, apps and digital products.</p>
      <a className="primary" href="/quiet/work">Explore My Work <span aria-hidden="true">→</span></a>
    </div>
    <figure className="likeness">
      <svg viewBox="-250 -250 500 500" fill="none" aria-hidden="true">
        <g stroke="#95dedc" strokeWidth=".65">
          <circle r="222" opacity=".46"/><circle r="229" strokeDasharray="1 6" opacity=".65"/>
          {Array.from({length:48},(_,i)=><path key={i} transform={"rotate("+i*7.5+")"} d={i%6?"M0 -222v-5":"M0 -216v-24"}/>)}
        </g>
        <ellipse rx="246" ry="155" transform="rotate(-32)" stroke="#edcf9499" strokeWidth=".7"/>
        <path d="M-193 -109v-14m-7 7h14M190 115v16m-8 -8h16" stroke="#ffe4ac"/>
      </svg>
      <img src={portrait} srcSet={compact+" 600w, "+portrait+" 1122w"} sizes="(max-width: 760px) 48vw, 31vw" fetchpriority="high" width="1122" height="1402" alt="Pamela J. Terrell"/>
    </figure>
    <button className="motion" onClick={()=>pause(!paused)}>{paused?"▷  Resume motion":"Ⅱ  Pause motion"}</button>
  </main>;
}

export default function Quiet(){
  const modal=useRef(null);
  const [peer,set]=useState(false);
  const home=!page;
  function contact(value){set(value);modal.current.showModal();}
  useEffect(()=>{
    const name={work:"Selected Work",atlas:"Project Atlas",genesis:"Genesis Engine"}[page]||"Founder & Full-Stack Product Developer";
    document.title="Pamela J. Terrell | "+name;
    document.querySelector('meta[name="description"]')?.setAttribute("content","Pamela J. Terrell, founder and full-stack product developer. Explore independent products or discuss a project or collaboration.");
  },[]);
  return <div className={"obs quiet"+(home?" arrivalPage":" interior flagship")}>
    <svg width="0" height="0" aria-hidden="true" style={{position:"absolute"}}><filter id="flame-alpha" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 3 3 0 -0.35"/></filter></svg>
    <header>
      <a href="/quiet" className="identity"><Flame/>{home?"The Observatory":"Pamela J. Terrell"}</a>
      <nav aria-label="Primary">
        {home?<a href="/quiet/work">Work</a>:<><a href="/quiet/work">Work</a><a href="/quiet/atlas">Atlas</a><a href="/quiet/genesis">Genesis</a></>}
        <button onClick={()=>contact(false)}>Hire Me</button><button onClick={()=>contact(true)}>Build With Me ↗</button>
      </nav>
    </header>
    {home?<Home/>:<React.Suspense fallback={<p role="status">Opening the Observatory…</p>}><Destinations page={page} slug={slug} contact={contact}/></React.Suspense>}
    <dialog ref={modal} aria-label={peer?"Build With Me":"Hire Me"}><button className="close" onClick={()=>modal.current.close()}>Close ×</button><Contact peer={peer} key={String(peer)}/></dialog>
  </div>;
}
