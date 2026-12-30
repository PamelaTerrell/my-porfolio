import React from "react";
import { works, byId } from "../beyond/model";

const flagship = byId("crime-recordings");
const others = works.filter((p) => p !== flagship);
export default function Work() {
  return (
    <div className="sigWork">
      <div className="sigRail">
        <a href="/">← Introduction</a>
        <a href="#more">12 additional creations ↓</a>
      </div>
      <section className="sigCase">
        <div>
          <p className="sigLabel">Flagship creation</p>
          <h1>
            Crime
            <br /> <em>Recordings</em>
          </h1>
          <p>
            How can readers follow a case across different sources? Crime
            Recordings brings original recordings, documents and photographs
            together with the context to understand them.
          </p>
          <a className="sigAction" href={flagship.url}>
            Visit Crime Recordings ↗
          </a>
        </div>
        <a href={flagship.caseStudyPath}>
          <img
            width="1180"
            height="900"
            src={flagship.screen}
            alt="Crime Recordings archive homepage, read the full case study"
          />
        </a>
      </section>
      <section className="sigDetail">
        <h2>Behind the archive.</h2>
        <div>
          <p>
            As founder and developer, I use the publishing tools I built to
            organize new records as they arrive. Each addition has to make sense
            to a first-time reader and a returning member.
          </p>
          <p>
            The Next.js application connects case records in Supabase to media
            in Cloudflare R2. Stripe supports subscriptions. The application
            determines which items each visitor can open.
          </p>
          <div className="sigLinks">
            <a href={flagship.caseStudyPath}>Read the full case study →</a>
            <a href="/experiments/laboratory">Trace the access decision →</a>
          </div>
        </div>
      </section>
      <section id="more">
        <h2>Additional creations.</h2>
        <div>
          {others.map((p) => (
            <a key={p.id} href={"/projects/" + p.id}>
              {p.name}
              <span>↗</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
