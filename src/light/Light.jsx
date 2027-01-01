import React, { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { images } from "./model";
import { instrument } from "./optics";
import "./light.css";

const Investigate = lazy(() => import("./Investigate"));
const Research = lazy(() => import("./Research"));
const sections = ["Experience", "Investigate", "Research"];
export default function Light() {
  const { hash } = useLocation();
  const page = Math.max(
    0,
    sections.findIndex((x) => hash === "#" + x.toLowerCase()),
  );
  const panel = useRef(null);
  const [beta, move] = useState(0.29);
  const [lens, enable] = useState(true);
  const [scene, reveal] = useState(0);
  const [visited, visit] = useState(false);
  useEffect(() => {
    if (page === 1) visit(true);
    document.title =
      (page ? sections[page] + " · " : "") +
      "The Shape of Light · Beyond the Known | Pamela J. Terrell";
    if (hash) {
      panel.current?.focus({ preventScroll: true });
      panel.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [page, hash]);
  return (
    <article className="lightStudy">
      <div className="lensTop">
        <a href="/experiments#beyond-the-known">← Beyond the Known / 006</a>
        <nav aria-label="The Shape of Light">
          {sections.map((name, i) => (
            <a
              key={name}
              aria-current={page === i ? "page" : undefined}
              href={"#" + name.toLowerCase()}
            >
              {name}
            </a>
          ))}
        </nav>
      </div>
      <div ref={panel} className="lensBody" tabIndex={-1}>
        {page !== 0 && <h1 className="lensName">The Shape of Light</h1>}
        <Suspense fallback={<p role="status">Opening…</p>}>
          {page === 0 ? (
            <Experience {...{ beta, move, lens, enable, scene, reveal }} />
          ) : page === 2 ? (
            <Research />
          ) : null}
          {(visited || page === 1) && (
            <div hidden={page !== 1}>
              <Investigate />
            </div>
          )}
        </Suspense>
      </div>
      <div className="lensFoot">
        {page !== 0 && <p>Follow the light back to its source.</p>}
        <a href={"#" + sections[(page + 1) % 3].toLowerCase()}>
          {sections[(page + 1) % 3]} →
        </a>
      </div>
    </article>
  );
}
const scenes = [
  [
    "How many galaxies do you see?",
    "Look at the two blue arcs. Are they separate objects, or could one light source reach us twice?",
    0.29,
    true,
  ],
  [
    "Why does one galaxy appear twice?",
    "Remove the lens and only one spiral remains. The gold dot marks where its center would appear without deflection.",
    0.29,
    false,
  ],
  [
    "How does gravity bend light?",
    "A mass between us and the galaxy bends light. The same center appears on opposite sides of the lens. One image reverses orientation, like a reflection.",
    0.4,
    true,
  ],
  [
    "When does a ring appear?",
    "Put the galaxy directly behind the lens. Light from its center now reaches us from every direction around a circle. The rest of the galaxy has width, so its light spreads across a band.",
    0,
    true,
  ],
  [
    "Where does the extra light come from?",
    "Near alignment the image covers more sky. More light arrives because we see a larger apparent area. Compare a patch of the spiral with the lens off.",
    0.09,
    true,
  ],
  [
    "What can light reveal about hidden mass?",
    "You can’t see the lens here. Can you weigh it using just the positions of two images? Try it in Investigate.",
    0.52,
    true,
  ],
];
function Experience({ beta, move, lens, enable, scene, reveal }) {
  function go(i) {
    run(false);
    reveal(i);
    move(scenes[i][2]);
    enable(scenes[i][3]);
  }

  const [running, run] = useState(false);
  function adjust(value) {
    run(false);
    reveal(-1);
    move(value);
  }
  useEffect(() => {
    if (!running) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame,
      start,
      previous = -1;
    const stop = () => run(false);
    const tick = (now) => {
      start ??= now;
      const progress = Math.min(1, (now - start) / 12000);
      const step = Math.round(-70 * Math.cos(progress * Math.PI));
      if (step !== previous) {
        move(step / 100);
        previous = step;
      }
      if (progress < 1) frame = requestAnimationFrame(tick);
      else stop();
    };
    frame = requestAnimationFrame(tick);
    media.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [running]);

  const surface = useRef(null),
    device = useRef(null);
  const [failed, error] = useState(false);
  useEffect(() => {
    try {
      device.current = instrument(surface.current, () => error(true));
    } catch {
      error(true);
    }
    return () => device.current?.dispose();
  }, []);
  useEffect(() => device.current?.update(beta, lens), [beta, lens]);
  const [left, right] = images(beta);
  function drag(e) {
    const el = e.currentTarget;
    if (e.type === "pointerdown") el.setPointerCapture(e.pointerId);
    if (!el.hasPointerCapture(e.pointerId)) return;
    const box = el.getBoundingClientRect();
    adjust(
      Math.round(
        100 *
          Math.max(
            -0.8,
            Math.min(0.8, 3.9 * ((e.clientX - box.left) / box.width - 0.5)),
          ),
      ) / 100,
    );
  }
  return (
    <>
      <div className={"lensLayout" + (scene < 0 ? " freeLens" : "")}>
        <div className="lensText">
          <small>
            {scene < 0
              ? "Explore · Move the source"
              : scene < 3
                ? "01 / Seeing Double"
                : scene < 5
                  ? "02 / Perfect Alignment"
                  : "03 / Weighing the Invisible"}
          </small>
          <h1>
            The Shape
            <br />
            <em>of Light</em>
          </h1>
          <div className="lensNarrative" aria-live="polite">
            <h2>{scene < 0 ? "Explore the alignment" : scenes[scene][0]}</h2>
            <p>
              {scene < 0
                ? "The gold point marks the source direction. Compare the two views with the lens on and off."
                : scenes[scene][1]}
            </p>
          </div>
          <div className="story">
            {scene > 0 && (
              <button onClick={() => go(scene - 1)} aria-label="Previous scene">
                ←
              </button>
            )}
            <button
              className="primary"
              onClick={() => go((scene + 1) % scenes.length)}
            >
              {scene < 0
                ? "Return to the story"
                : [
                    "Reveal the source",
                    "Restore the lens",
                    "Find the ring",
                    "Enlarge the arcs",
                    "Look for mass",
                    "Start again",
                  ][scene]}{" "}
              →
            </button>
            {scene === 5 && (
              <a className="inferJump" href="#investigate">
                Infer a lens ↗
              </a>
            )}
            {scene >= 0 && <span>0{scene + 1} / 06</span>}
          </div>
          <div className="lensControls">
            <label htmlFor="alignment">
              Source offset{" "}
              <span className="angle">
                {beta.toFixed(2)} θ<sub>E</sub>
              </span>
            </label>
            <input
              id="alignment"
              aria-valuetext={beta.toFixed(2) + " Einstein radii"}
              type="range"
              min="-.8"
              max=".8"
              step=".01"
              value={beta}
              onChange={(e) => adjust(+e.target.value)}
            />
            <div>
              <button onClick={() => adjust(0)}>Align centers</button>
              <button
                aria-pressed={lens}
                onClick={() => {
                  reveal(-1);
                  enable(!lens);
                }}
              >
                Lens {lens ? "on" : "off"}
              </button>
            </div>
            <button
              className="passage"
              onClick={() => {
                reveal(-1);
                run(!running);
              }}
            >
              {running ? "Stop passage" : "Trace a 12-second passage"}
            </button>
          </div>
        </div>
        <figure>
          <div className="lensField" onPointerDown={drag} onPointerMove={drag}>
            <div className="lensPlate" aria-hidden="true" ref={surface} />
            <div className="lensAxis" aria-hidden="true" />
            <span
              className="lensDot"
              style={{ left: 50 + (beta / 3.9) * 100 + "%" }}
            />
          </div>
          <figcaption>
            Simulation · {lens ? "point lens" : "lens removed"} · generated
            spiral
            <br />
            {failed
              ? "Drawing unavailable. The calculated positions remain below."
              : scene === 0
                ? "What made these arcs?"
                : !lens
                  ? "Original source · no deflection"
                  : beta === 0
                    ? "Aligned · an Einstein ring"
                    : "Two images of one source"}
          </figcaption>
        </figure>
      </div>
      <section className="lensGuide">
        <div>
          <small>Side view · schematic</small>
          <RayView beta={beta} lens={lens} />
        </div>
        <div>
          <h2>
            How much of the universe can we discover by observing what happens
            to light?
          </h2>
          <p>
            Light follows curved spacetime. The sharp bends here stand in for a
            gradual deflection. Move the slider to trace the paths. The passage
            compresses a hypothetical crossing into twelve seconds.
          </p>
          <details>
            <summary>Where does the light arrive?</summary>
            <div>
              <small>{lens ? "Image positions" : "Source position"}</small>
              <p>
                {!lens
                  ? beta.toFixed(2) + " θᴇ"
                  : beta === 0
                    ? "Ring radius 1.00 θᴇ"
                    : left.toFixed(2) +
                      " θᴇ   /   +" +
                      right.toFixed(2) +
                      " θᴇ"}
              </p>
            </div>
            <div>
              <p>
                Drag across the sky or use the arrow keys on the slider. The
                gold marker tracks the source’s true direction. Switch the lens
                off to compare. At zero offset, light from the center reaches
                you from every direction around a circle.
              </p>
              <details>
                <summary>How the model works</summary>
                <p>
                  Gravity bends light. This thin-lens model places one point
                  mass between the observer and a distant source. All angles are
                  in units of the Einstein radius θᴇ. For an image at signed
                  angle x, the source lies at β = x − 1/x. Solving gives x = (β
                  ± √(β² + 4))/2.
                </p>
                <p>
                  The positions describe the bright center. The extended disk
                  forms arcs that can overlap. Each pixel traces a ray back to a
                  generated spiral. Its colors and texture are artistic. The
                  guide marks indicate direction. The drawn colors do not
                  measure flux. This calculation omits multiple masses, time
                  delays and wave effects.
                </p>
                <a href="https://www.astro.sunysb.edu/lattimer/AST390/gr_lens.pdf#page=8">
                  James Lattimer · Gravitational Lensing (PDF) ↗
                </a>
              </details>
            </div>
          </details>
        </div>
      </section>
    </>
  );
}

function RayView({ beta, lens }) {
  const rays = lens ? images(beta) : [beta];
  const y = 100 - 90 * beta;
  return (
    <figure className="rays">
      <svg
        viewBox="0 0 390 220"
        role="img"
        aria-label={
          lens
            ? "Two light paths from one source pass on opposite sides of the lens and converge at the eye."
            : "One undeflected path from the source to the eye."
        }
      >
        <path
          d="M195 8V185 M25 100H365"
          stroke="#8fbbc1"
          strokeDasharray="3 5"
          opacity=".65"
        />
        {rays.map((x, i) => (
          <path
            key={i}
            d={`M25 ${y} L195 ${100 - 45 * x} L365 100`}
            fill="none"
            strokeDasharray={i ? "6 4" : undefined}
            stroke={i ? "#9aeee2" : "#ffcb93"}
            strokeWidth="2"
          />
        ))}
        <circle cx="25" cy={y} r="5" fill="#ffcb93" />
        {lens && (
          <circle cx="195" cy="100" r="9" fill="#09101a" stroke="#9aeee2" />
        )}
        <circle cx="365" cy="100" r="4" fill="white" />
        <g fontSize="16" fill="currentColor">
          <text x="4" y="208">
            Source
          </text>
          <text x="195" y="208" textAnchor="middle">
            {lens ? "Lens" : "Lens off"}
          </text>
          <text x="386" y="208" textAnchor="end">
            Observer
          </text>
        </g>
      </svg>
      <figcaption>
        Angles exaggerated.{" "}
        {lens
          ? beta === 0
            ? "This slice cuts the ring twice."
            : "The two rays start at the same point."
          : "Light reaches the observer directly."}
      </figcaption>
    </figure>
  );
}
