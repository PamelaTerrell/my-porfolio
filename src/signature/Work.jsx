import React from "react";
import {works,byId} from "../beyond/model";

const flagship=byId("crime-recordings");
const others=works.filter(p=>p!==flagship);
export default function Work({open}){
  return <main className="sigWork">
    <div className="sigRail"><a href="/signature">← Introduction</a><a href="#more">12 additional creations ↓</a></div>
    <section className="sigCase">
      <div>
        <p className="sigLabel">Flagship creation</p>
        <h1>Crime<br/><em>Recordings</em></h1>
        <p>I founded Crime Recordings to make public records easier to navigate. Each case brings original recordings, documents and photographs together with the context to understand them.</p>
        <a className="sigAction" href={flagship.url}>Visit Crime Recordings ↗</a>
      </div>
      <a href={flagship.url}><img width="1180" height="900" src={flagship.screen} alt="Crime Recordings archive homepage"/></a>
    </section>
    <section className="sigDetail"><h2>Behind the archive.</h2><div>
      <p>I built the publishing tools and continue to request records, research cases and publish new material. Each release has to work for both public visitors and members.</p>
      <p>The Next.js application connects case records in Supabase to media in Cloudflare R2. Stripe supports subscriptions. The application determines which items each visitor can open.</p>
      <div className="sigLinks"><a href={flagship.caseStudyPath}>Read the full case study →</a><a href="/quiet/work#lab">Trace the access decision →</a></div>
    </div></section>
    <section id="more"><h2>Additional creations.</h2>
      <div>{others.map(p=><a key={p.id} href={"/quiet/work/"+p.id}>{p.name}<span>↗</span></a>)}</div>
    </section>
    <footer><button onClick={()=>open("hire")}>Discuss a project ↗</button><button onClick={()=>open("peer")}>Explore a collaboration ↗</button></footer>
  </main>;
}
