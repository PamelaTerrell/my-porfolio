import "../quiet/quiet.css";
import React, { useState } from "react";
import { Dial } from "../observatory/Observatory";
import { Instruments, systems, catalog } from "../flagship/Flagship";
import { Genesis } from "../flagship/Genesis";
import { works } from "../beyond/model";
import spiral from "../observatory/spiral.webp";
import compact from "../flagship/spiral-960.webp";

const flagship = works.find((p) => p.id === "crime-recordings");
const rest = works.filter((p) => p !== flagship);
const route = (p) => "/projects/" + p.id;
const lookup = (p) => works.find((w) => w.name === p.name);
function Index({ current }) {
  return (
    <section className="other" id="index">
      <small>Project index</small>
      <h2>Additional creations</h2>
      <div>
        {rest.map((p) => (
          <a
            key={p.id}
            href={route(p)}
            aria-current={p === current ? "page" : undefined}
          >
            {p.name}
            <span>↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}
function Atlas() {
  const [group, set] = useState(0);
  const lens = catalog[group];
  const points = lens.items
    .map(lookup)
    .sort((a, b) => Number(b === flagship) - Number(a === flagship));
  return (
    <>
      <section className="sky">
        <div className="intro">
          <small>The Observatory</small>
          <h1>Interactive Atlas</h1>
          <p aria-live="polite">{lens.caption}</p>
          <div className="choices">
            <a href="/projects/crime-recordings">
              Flagship · Crime Recordings →
            </a>
            <a href="#index">List view ↓</a>
          </div>
        </div>
        <div className="instrument">
          <div className="chart" data-lens={group}>
            <img
              src={spiral}
              srcSet={compact + " 960w, " + spiral + " 1600w"}
              sizes="(max-width:600px) 122vw,900px"
              alt=""
            />
            <Dial />
            {points.map((p) => (
              <a
                className="point"
                key={p.id}
                href={route(p)}
                aria-current={p === flagship ? "true" : undefined}
              >
                {p.name}
              </a>
            ))}
            <a className="point future" href="/experiments/genesis">
              <span>The undiscovered</span>
            </a>
          </div>
          <div className="filters" role="group" aria-label="Project interests">
            {catalog.map((g, i) => (
              <button
                key={g.name}
                aria-pressed={i === group}
                onClick={() => set(i)}
              >
                {g.name}
              </button>
            ))}
          </div>
        </div>
      </section>
      <Index />
    </>
  );
}

function Lab() {
  const [id, select] = useState(systems[0].id);
  const project = works.find((p) => p.id === id);
  return (
    <div className="bench">
      <h1>The Laboratory</h1>
      <label>
        Signal Path{" "}
        <select value={id} onChange={(e) => select(e.target.value)}>
          {systems.map((s) => (
            <option key={s.id} value={s.id}>
              {works.find((p) => p.id === s.id).name}
            </option>
          ))}
        </select>
      </label>
      <h2>{project.name}</h2>
      <Instruments
        key={id}
        project={project}
        genesisPath="/experiments/genesis"
      />
      <a href={route(project)}>View project →</a>
    </div>
  );
}
export default function Interactive({ page }) {
  return (
    <>
      <a href="/experiments">← Experiments</a>
      <div className="obs flagship quiet">
        {page === "genesis" ? (
          <>
            <h1 className="srOnly">Genesis Engine</h1>
            <Genesis />
          </>
        ) : page === "laboratory" ? (
          <Lab />
        ) : (
          <Atlas />
        )}
      </div>
    </>
  );
}
