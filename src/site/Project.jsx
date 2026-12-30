import React from "react";
import { useParams } from "react-router-dom";
import { caseStudies } from "../data/caseStudies";
import { byId } from "../beyond/model";
import Missing from "./Missing";

const notes = {
  "get-va-buddy": [
    "From screen to paper",
    "For veterans and families who need a printed form, the useful destination is the document itself. The React and Vite interface helps visitors find the relevant official VA form and take the next step on paper.",
  ],
  "big-pace-barbershop-beauty-salon-2": [
    "Finding the shop",
    "Someone visiting for the first time needs to recognize the storefront, locate the shop and ask about an appointment. The React site brings the shop photograph, directions and a phone call into the same mobile experience.",
  ],
  "redlipsticks-com": [
    "One color, many choices",
    "A single color gives the publication a clear focus. Readers can move between practical guides and personal perspectives on style. A React interface built with Vite groups related reading around that choice.",
  ],
  "psychological-manipulation": [
    "A vocabulary for patterns",
    "A reader may recognize a behavior before knowing its name. The React directory presents topics as separate entry points, so readers can follow a particular question without working through a course.",
  ],
  "cosmic-zodiac-astrology": [
    "A personal starting point",
    "A date gives a curious visitor a way into an otherwise broad collection of symbolism. The Next.js and React interface connects that input to an interpretation for the reader to explore.",
  ],
  vinopairings: [
    "Two ways to choose",
    "Start with a dish or a wine. Someone serving steak can get a direct Cabernet Sauvignon suggestion. For a more specific question, Viv, the AI sommelier, can explore alternatives.",
  ],
};
function Chapter({ title, children }) {
  return (
    <section className="sigDetail">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  );
}
function Study({ study, lead }) {
  return (
    <>
      {study.sections.map(({ title, paragraphs }) => (
        <Chapter key={title} title={title}>
          {paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Chapter>
      ))}
      {study.quote && <blockquote>{study.quote}</blockquote>}
      {lead && (
        <Chapter title="One case, two audiences.">
          <p>
            I designed each case around a question a reader can answer on a
            phone or a desktop. What can I open here? Context and public items
            sit alongside material marked for members.
          </p>
          <p>
            Signing in establishes identity. Membership and the access level of
            each item determine what that reader can open. Keeping those
            decisions separate lets me publish a public document and a members’
            recording together.
          </p>
          <a href="/experiments/laboratory">
            Follow a recording through Signal Path →
          </a>
        </Chapter>
      )}
      <Chapter title="Design decisions">
        {study.decisions.map((d) => (
          <article key={d.title}>
            <h3>{d.title}</h3>
            <p>
              {d.context} {d.decision}
            </p>
            <p>
              {d.reason} {d.tradeoff}
            </p>
          </article>
        ))}
      </Chapter>
      {study.creativeProcess && (
        <Chapter title="Visual development">
          <p>{study.creativeProcess}</p>
        </Chapter>
      )}
      <Chapter title="Engineering">
        <p>{study.technical}</p>
      </Chapter>
      <Chapter title={study.considerations.title}>
        {study.considerations.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </Chapter>
      <Chapter title="In practice">
        <ul>
          {study.outcomes
            .filter((t) => !t.includes("currently published"))
            .map((t) => (
              <li key={t}>{t}</li>
            ))}
        </ul>
      </Chapter>
      <Chapter title="Principles for the next iteration">
        <ul>
          {study.lessons.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p>{study.next}</p>
      </Chapter>
    </>
  );
}
export default function Project() {
  const p = byId(useParams().slug.toLowerCase());
  if (!p) return <Missing />;
  const study = caseStudies[p.slug],
    lead = p.id === "crime-recordings";
  return (
    <div className="project">
      <div className="sigRail">
        <a href="/projects">← My Work</a>
        <a href="/projects#more">Additional creations →</a>
      </div>
      <section className="essay">
        <div>
          <small>
            {lead ? "Flagship creation · 2026" : p.category || "Web project"}
          </small>
          <h1>{p.name}</h1>
          <p>
            {lead
              ? "How do you preserve original public records while helping readers understand how the files fit together? I design, engineer and operate Crime Recordings around that question."
              : p.id === "vinopairings"
                ? "Sometimes a cook needs a quick match. Sometimes the ingredients, the occasion and the guests call for a conversation. VinoPairings makes room for both."
                : study?.introduction || p.description}
          </p>
          <div className="sigLinks">
            <a className="sigAction" href={p.url}>
              {p.liveLabel || "Visit website"} ↗
            </a>
            {p.appStoreUrl && <a href={p.appStoreUrl}>App Store ↗</a>}
          </div>
        </div>
        <figure>
          <a href={p.url}>
            <img
              alt={p.name + " public website"}
              width="1180"
              height="900"
              src={p.screen}
            />
          </a>
          <figcaption>
            {p.status || "Public website"}
            {p.launchYear ? " · " + p.launchYear : ""}
          </figcaption>
        </figure>
      </section>
      {(p.role || p.relationship || p.classification) && (
        <Chapter title="Contribution">
          <p>{p.role || p.relationship || p.classification}</p>
          {p.ownership && <p>{p.ownership}</p>}
        </Chapter>
      )}
      {study ? (
        <Study study={study} lead={lead} />
      ) : (
        <Chapter title={notes[p.id][0]}>
          <p>{notes[p.id][1]}</p>
          {p.switchboardTechnical && (
            <>
              <p>{p.switchboardTechnical}</p>
              <p>
                I developed VinoPairings as my 2024 Per Scholas Software
                Engineering final project and first full-stack application. I
                replaced the original database-backed design with the current
                Next.js implementation.
              </p>
            </>
          )}
        </Chapter>
      )}
      <div className="sigRail">
        <a href="/projects#more">Explore more work →</a>
        <a href="/work-with-me">Discuss Your Vision →</a>
      </div>
    </div>
  );
}
