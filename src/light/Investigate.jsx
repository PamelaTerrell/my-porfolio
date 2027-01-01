import React, { useState, useRef, useEffect } from "react";
import Inverse from "./Inverse.jsx";
import { measure } from "./measure.mjs";

const base = { beta: 0.4, mass: 1, rho: 0.1, lambda: 1 };
const controls = [
  [
    "Alignment",
    "beta",
    "Source offset",
    "How will the images change as the source moves?",
    0,
    "At zero offset the center forms a ring. The two axial roots are opposite points on it. Away from zero there are two center images, even if one is hard to see.",
  ],
  [
    "Mass",
    "mass",
    "Mass relative to the reference",
    "How will the ring radius change with mass?",
    4,
    "At fixed distances, four times the mass doubles the ring radius. Both views use the same angular ruler.",
  ],
  [
    "Source size",
    "rho",
    "Disk radius",
    "Which disk gains more flux at alignment?",
    0.02,
    "A smaller centered disk has a larger gain relative to its own unlensed flux. At equal surface brightness it starts with less total light.",
  ],
  [
    "Hidden mass",
    "lambda",
    "Scale λ",
    "Can the same arcs come from two different mass maps?",
    0.5,
    "Reducing the central mass and adding a uniform sheet leaves the image unchanged when the unseen source shrinks and shifts by the same factor. Absolute gain changes because the unlensed source area changes.",
  ],
];
const ranges = {
  beta: [-0.8, 0.8, 0.01],
  mass: [0.25, 4, 0.25],
  rho: [0.02, 0.2, 0.01],
  lambda: [0.5, 1, 0.05],
};
const fmt = (n) => n.toFixed(3);

// For every image-plane direction, intersect the signed radial line with
// the source disk and map the interval back to positive image radii.
// This illustrative outline is independent of the numerical flux integral.
function silhouette({ beta, rho, mass }) {
  // Split disconnected arcs at their tangents so a stroked outline
  // never draws a false bridge through empty sky.
  const split = Math.abs(beta) > rho;
  const half = split ? Math.asin(rho / Math.abs(beta)) : Math.PI;
  return (split ? [0, Math.PI] : [0])
    .map((center) => {
      const outer = [],
        inner = [];
      const steps = split ? 256 : 1024;
      for (let i = 0; i <= steps; i++) {
        const t = center + half * ((2 * i) / steps - 1);
        const c = Math.cos(t),
          s = Math.sin(t);
        const root = Math.sqrt(Math.max(0, rho * rho - (beta * s) ** 2));
        for (const sign of [1, -1]) {
          const y = beta * c + sign * root;
          const r = 36 * (y + Math.hypot(y, 2 * Math.sqrt(mass)));
          (sign > 0 ? outer : inner).push(
            fmt(200 + r * c) + "," + fmt(200 + r * s),
          );
        }
      }
      return (
        "M" +
        outer.join("L") +
        (split ? "L" : "ZM") +
        inner.reverse().join("L") +
        "Z"
      );
    })
    .join("");
}

function Reading({ data: d, label }) {
  const position = d.ring
    ? "Ring radius " + fmt(d.ring)
    : d.images.map(fmt).join(" and ");
  return (
    <figure className="reading">
      <figcaption>{label}</figcaption>
      <svg
        viewBox="0 0 400 400"
        role="img"
        aria-label={
          "Uniform disk simulation. " +
          position +
          " in reference Einstein angles. Dashed circle marks one unit."
        }
      >
        <defs>
          <radialGradient id={"sky" + label}>
            <stop stopColor="#142836" />
            <stop offset="1" stopColor="#050c13" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="200" r="198" fill={"url(#sky" + label + ")"} />
        <path d="M18 200H382" stroke="#719499" opacity=".45" />
        <circle
          cx="200"
          cy="200"
          r="72"
          stroke="#93b5c2"
          strokeDasharray="2 5"
          fill="none"
        />
        <path fill="#9bf3ea" fillRule="evenodd" d={silhouette(d)} />
        <circle
          cx={200 + 72 * d.actualOffset}
          cy="200"
          r={72 * d.actualRadius}
          fill="none"
          stroke="#ffc785"
          strokeWidth="1.6"
        />
        <circle cx="200" cy="200" r="1.5" fill="white" />
      </svg>
      <dl>
        {[
          ["Source center", fmt(d.actualOffset)],
          ["Source radius", fmt(d.actualRadius)],
          ["Central mass", fmt(d.centralMass) + " M₀"],
          ["Sheet κ", fmt(d.sheet)],
          [
            d.ring ? "Ring radius" : "Image centers",
            d.ring ? fmt(d.ring) : position,
          ],
          [
            "Point gain",
            d.pointGain === null ? "Singular limit" : fmt(d.pointGain) + "×",
          ],
          ["Disk flux gain", fmt(d.diskGain) + "×"],
        ].map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

export function Download({ value, name, children }) {
  return (
    <a
      download={name}
      href={
        "data:application/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(value, null, 2))
      }
    >
      {children} ↓
    </a>
  );
}

export default function Investigate() {
  const [inverse, show] = useState(true);
  const [id, choose] = useState(0),
    [setting, set] = useState(0),
    [prediction, predict] = useState(""),
    [record, save] = useState(null);
  const [title, key, label, question, , note] = controls[id];
  const [min, max, step] = ranges[key];
  const control = { ...base, beta: id === 1 || id === 2 ? 0 : base.beta };
  const compare = useRef(null);
  useEffect(() => {
    if (record) {
      compare.current?.focus({ preventScroll: true });
      compare.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [record]);
  function reset(i) {
    show(false);
    choose(i);
    set(controls[i][4]);
    predict("");
    save(null);
  }
  function run(e) {
    e.preventDefault();
    save({
      version: "006.1",
      model: "point + uniform sheet, uniform disk",
      units:
        "reference Einstein angle, reference mass, dimensionless convergence",
      integration: "angular midpoint 512 vs 256",
      study: title,
      prediction,
      control: measure(control),
      trial: measure({ ...control, [key]: setting }),
    });
  }
  return (
    <section className="lensChapter">
      <small>{inverse ? "03 / Infer a Lens" : "Controlled comparisons"}</small>
      <h2>{inverse ? "Weighing the Invisible" : "Change one condition"}</h2>
      <p>
        {inverse
          ? "Two images give you two clues. Can you find the mass between you and the source? Then test whether your answer is the only one."
          : "Predict what you’ll see, then compare both skies on the same scale."}
      </p>
      <div className="choices">
        <button aria-pressed={inverse} onClick={() => show(true)}>
          Infer a lens
        </button>
        {controls.map(([name], i) => (
          <button
            key={name}
            aria-pressed={!inverse && i === id}
            onClick={() => reset(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div hidden={!inverse}>
        <Inverse silhouette={silhouette} />
      </div>
      {!inverse && (
        <>
          <form onSubmit={run} className="trial">
            <div>
              <h3>{question}</h3>
              <p>
                Reference A · {label} {control[key].toFixed(2)}.{" "}
                {id === 3
                  ? "B scales the central mass, source offset and radius by λ and adds sheet convergence 1 − λ."
                  : "Other inputs stay fixed."}
              </p>
              <label htmlFor="trialParameter">
                B · {label} <strong>{setting.toFixed(2)}</strong>
              </label>
              <input
                type="range"
                id="trialParameter"
                value={setting}
                min={min}
                max={max}
                step={step}
                onChange={(e) => {
                  set(+e.target.value);
                  save(null);
                }}
              />
              <label htmlFor="prediction">Your prediction (optional)</label>
              <input
                id="prediction"
                value={prediction}
                maxLength={220}
                placeholder="I expect…"
                onChange={(e) => {
                  predict(e.target.value);
                  save(null);
                }}
              />
              <button className="primary">Compare skies</button>
              <button type="button" onClick={() => reset(id)}>
                Reset
              </button>
            </div>
            <div>
              <small>Simulated · uniform disk</small>
              <p>
                Gold outlines the source with the lens removed. Aqua shows the
                lensed image. The dotted circle is one reference Einstein angle.
                The central dot marks the lens.
              </p>
              <p>
                Gain compares the total light received with and without the
                lens. We calculate it from the area of a disk of uniform
                brightness, independently of the artwork.
              </p>
              <p>
                Each offset and radius uses the same angular unit. M₀ is a
                reference mass. Sheet κ is a surface density divided by the
                critical lensing density.
              </p>
            </div>
          </form>
          <div role="status" className="srOnly">
            {record
              ? "Comparison ready. Disk gains " +
                fmt(record.control.diskGain) +
                " and " +
                fmt(record.trial.diskGain)
              : ""}
          </div>
          {record && (
            <>
              <div
                className="readings"
                role="region"
                aria-label="Comparison results"
                tabIndex={-1}
                ref={compare}
              >
                <Reading label="A" data={record.control} />
                <Reading label="B" data={record.trial} />
              </div>
              {prediction && <p>Your prediction · {prediction}</p>}
              <p>
                {setting === control[key]
                  ? "You matched the reference exactly. Change B for a contrast."
                  : note}
              </p>
              <p>
                Changing from 256 to 512 angular samples changed B’s gain by{" "}
                {(record.trial.relativeChange * 100).toPrecision(2)}%. This
                checks numerical stability only. Very thin images may be smaller
                than a screen pixel.
              </p>
              <Download value={record} name={"light-" + key + ".json"}>
                Save comparison and prediction
              </Download>
            </>
          )}
        </>
      )}
    </section>
  );
}
