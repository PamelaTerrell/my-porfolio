import React,{useEffect,useRef,useState} from "react";
import {Mark,Portrait} from "../innovation/Innovation";
import {Contact} from "../observatory/Observatory";
import Sculpture from "./Sculpture";
import "./signature.css";

const Work=React.lazy(()=>import("./Work"));
const name="Pamela J. Terrell";
const role="Founder & Full-Stack Product Developer";

function Home({Piece}){
  return <main>
    <section className="sigHero">
      <div className="sigPitch">
        <h1>Innovation,<br/><em>engineered.</em></h1>
        <p>{Piece?"I turn original ideas into websites, platforms and apps. I design the experience and engineer the software behind it.":"I take ideas from first sketch to launch. I design, build and run membership platforms, websites and mobile apps."}</p>
        <a className="sigAction" href={Piece?"/art/work":"/signature/work"}>Explore My Work <span aria-hidden="true">→</span></a>
      </div>
      {Piece?<Piece/>:<Sculpture/>}
    </section>
    <section className="sigFounder">
      <Portrait size="(max-width:700px) 38vw, 240px"/>
      <div><h2>I’m Pamela.</h2>
        <p>I founded Stabile USA to build products of my own. When we work together, you’ll work directly with me on the design, the code and what comes after launch.</p>
        <a href="/stabile-usa">About Stabile USA ↗</a>
      </div>
    </section>
  </main>;
}

function Experiments({Piece}){
  return <><h2>Experiments</h2>
    <p>Explore the connections between my products, follow a design decision or make a piece of mathematical art.</p>
    {Piece&&<a href="/art/studies">Computational sculpture →</a>}
    <a href="/flagship">The Observatory →</a>
    <a href="/quiet/atlas">Interactive Atlas →</a>
    <a href="/quiet/work#lab">The Laboratory · Signal Path →</a>
    <a href="/quiet/genesis">Genesis Engine · Discovery Records →</a>
  </>;
}

export default function Signature({Piece}){
  const work=location.pathname.split("/")[2]==="work";
  const modal=useRef(null);
  const [panel,set]=useState("lab");
  function open(which){set(which);modal.current.showModal();}
  useEffect(()=>{
    document.title=work?"Crime Recordings | "+name:name+" | "+role;
    document.querySelector('meta[name="theme-color"]').content="#0b0d10";
    document.querySelector('meta[name="description"]')?.setAttribute("content",work?
      "How Pamela J. Terrell built and operates Crime Recordings, a membership platform and public records archive.":
      "Pamela J. Terrell is an independent founder and full-stack product developer. Explore her digital products, discuss a project or propose a collaboration.");
  },[work]);
  return <div className="innovation signature">
    <div className="sigFrame">
      <header>
        <a className="sigBrand" href={Piece?"/art":"/signature"}><Mark/><span>{name}<small>{role}</small></span></a>
        <nav aria-label="Main">
          <button className="sigLab" onClick={()=>open("lab")}>Experiments</button>
          <button onClick={()=>open("hire")}>Hire Me</button>
          <button onClick={()=>open("peer")}>Build With Me <span aria-hidden="true">↗</span></button>
        </nav>
      </header>
      {work?<React.Suspense fallback={<p role="status">Opening selected work…</p>}><Work open={open}/></React.Suspense>:<Home Piece={Piece}/>}
    </div>
    <dialog ref={modal} aria-label={{lab:"Experiments",hire:"Hire Me",peer:"Build With Me"}[panel]}>
      <button className="inClose" onClick={()=>modal.current.close()}>Close ×</button>
      {panel==="lab"?<Experiments Piece={Piece}/>:<Contact key={panel} peer={panel==="peer"}/>}
    </dialog>
  </div>;
}
