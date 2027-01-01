import React, { useEffect, useRef, useState } from "react";
import { infer } from "./inverse.mjs";
import { measure } from "./measure.mjs";

const pair = [-0.8, 1.2];
const truth = infer(...pair, 0.02);
const target = { beta: truth.beta, mass: truth.mass, rho: 0.12, lambda: 1 };
const fmt = (x) => x.toFixed(3);
export default function Inverse({ silhouette }) {
  const [mass, setMass] = useState(0.6);
  const [beta, setBeta] = useState(-0.2);
  const [revealed, reveal] = useState(false);
  const [lambda, scale] = useState(1);
  const [guess, save] = useState(null);
  const heading = useRef(null);
  const changed = useRef(false);
  useEffect(() => {
    if (changed.current) heading.current?.focus();
  }, [revealed]);
  const fit = measure({ ...target, mass, beta, lambda });
  const error = Math.max(...pair.map((x, i) => Math.abs(x - fit.images[i])));
  function slider(label, value, set, min, max, step) {
    return (
      <label>
        {label} · <strong>{value.toFixed(2)}</strong>
        <input
          type="range"
          {...{ value, min, max, step }}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
    );
  }
  return (
    <section className="trial hiddenLens">
      <div>
        <small>
          {revealed ? "04 / A family of lenses" : "Synthetic sky · one source"}
        </small>
        <h3 ref={heading} tabIndex={-1}>
          {revealed ? "The Limits of Knowing" : "Find the hidden mass"}
        </h3>
        {!revealed && (
          <p>
            One bright knot appears twice, at −0.80 and +1.20 reference Einstein
            angles. The lens center and distances are fixed. Can you place both
            gold marks inside the blue arcs?
          </p>
        )}
        {!revealed ? (
          <>
            {slider(
              "Point mass / reference mass",
              mass,
              setMass,
              0.2,
              1.8,
              0.02,
            )}
            {slider("Source offset", beta, setBeta, -0.8, 0.8, 0.02)}
            <p>
              Try to get each center within ±0.02. This is an assumed
              measurement limit.
            </p>
            <button
              onClick={() => save({ mass, beta, images: fit.images, error })}
            >
              {guess ? "Update prediction" : "Save prediction"}
            </button>
            <button
              className="primary"
              onClick={() => {
                if (!guess) save({ mass, beta, images: fit.images, error });
                setMass(truth.mass);
                setBeta(truth.beta);
                changed.current = true;
                reveal(true);
              }}
            >
              Reveal the exact fit
            </button>
          </>
        ) : (
          <>
            <p>
              For an isolated point lens, adding the two positions gives the
              source offset. Multiply them and reverse the sign to find the mass
              in reference units.
            </p>
            <p>
              Here the source offset is 0.40 and the mass is 0.96. Allowing
              ±0.02 per center gives a point mass between {truth.low.toFixed(4)}{" "}
              and {truth.high.toFixed(4)} reference masses at fixed distances.
              These bounds assume a known lens center and exclude other mass
              along the line of sight.
            </p>
            <h3>What if some mass is spread out?</h3>
            <p>
              Move λ from 1 toward 0.5. Predict what will move when you exchange
              some central mass for a uniform sheet and rescale the unknown
              source.
            </p>
            {slider("Scale λ", lambda, scale, 0.5, 1, 0.05)}
            <button
              onClick={() => {
                save(null);
                changed.current = true;
                reveal(false);
                scale(1);
                setMass(0.6);
                setBeta(-0.2);
              }}
            >
              Try again
            </button>
          </>
        )}
      </div>
      <div>
        <svg
          viewBox="0 0 400 328"
          role="img"
          aria-label="Simulated blue arcs and gold dashed model outlines. Numerical positions follow."
        >
          <defs>
            <radialGradient id="inferenceSky">
              <stop stopColor="#173d50" />
              <stop offset="1" stopColor="#030912" />
            </radialGradient>
            <filter id="arcHalo" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
          </defs>
          <g transform="translate(0 -36)">
            <circle cx="200" cy="200" r="161" fill="url(#inferenceSky)" />
            {[36, 72, 108, 144].map((r) => (
              <circle
                key={r}
                cx="200"
                cy="200"
                r={r}
                fill="none"
                stroke="#c2eeff42"
                strokeDasharray="1 5"
              />
            ))}
            <path d="M28 200H372" stroke="#a8c8d678" />
            <path
              d={silhouette(target)}
              fill="#1cbcff"
              filter="url(#arcHalo)"
            />
            <path d={silhouette(target)} fill="#86edff" fillRule="evenodd" />
            <path
              d={silhouette(fit)}
              fill="none"
              stroke="#ffe3a5"
              strokeWidth="1.6"
              strokeDasharray="4 3"
            />
            <circle cx="200" cy="200" r="3" fill="white" />
            {fit.images.map((x) => (
              <path
                key={x}
                d={"M" + (200 + 72 * x) + " 189v22"}
                stroke="#ffcf75"
                strokeWidth="4"
              />
            ))}
          </g>
        </svg>
        <table className="lensFit">
          <caption>Image positions · reference Einstein angles</caption>
          <thead>
            <tr>
              <th scope="col">Pair</th>
              <th scope="col">Left</th>
              <th scope="col">Right</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Observed", pair],
              ...(guess ? [["Prediction", guess.images]] : []),
              ["Current", fit.images],
            ].map(([label, values]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {values.map((x) => (
                  <td key={x}>{fmt(x)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {guess && (
          <p>
            Your prediction · mass {fmt(guess.mass)}, offset {fmt(guess.beta)}.
            Largest miss {fmt(guess.error)}.
          </p>
        )}
        <p role="status">
          Current centers · {fit.images.map(fmt).join(" and ")}
          <br />
          Largest miss · {fmt(error)}{" "}
          {error <= 0.0200000001 ? "· Within tolerance" : ""}
        </p>
        {revealed && (
          <p>
            Central mass {fmt(fit.centralMass)} · sheet convergence{" "}
            {fmt(fit.sheet)} · source offset {fmt(fit.actualOffset)} · disk
            radius {fmt(fit.actualRadius)} · gain {fmt(fit.diskGain)}×
          </p>
        )}
        <p>
          {revealed
            ? "Only this coordinated transformation is guaranteed to preserve these arcs. It scales the point mass, source size and offset together and adds a uniform sheet. Other changes can move the images. We cannot tell what the mass is made of. Knowing the source’s true size independently could help distinguish the models."
            : "Each dotted step is half a reference Einstein angle. The reference angle is the ring radius for one reference mass. The disk has radius 0.12. Only the two center positions count toward your fit."}
        </p>
      </div>
    </section>
  );
}
