import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { names, encode, recipe } from "./config";
import { pairs, comparison, pairLink, observables } from "./pairs";
import { paint } from "./paint";
import "./conditions.css";

const chapters = [
  [
    "Order from simplicity",
    "What if every living cell survived?",
    ["Life", "HighLife", "Life without death"],
    "Every square reads the same eight neighbors. Under Life without death, occupied squares can never empty. Watch the dark channels between them.",
    "Across 12 wrapped grids, Life averaged 10.6% coverage at step 60. Without death, coverage reached 68.1% and every grid was unchanged two steps later.",
  ],
  [
    "Collective behavior",
    "Can a flock agree without a leader?",
    ["Matching off", "Matching 48", "Matching 100"],
    "Matching steers each agent toward nearby velocities. Opposing groups can each move together while canceling in the global average. One means perfect agreement.",
    "Strong matching raised alignment in 11 of 12 pairs. Seed 31415 went the other way. Try 392071 for a stronger shared direction.",
  ],
  [
    "Persistence",
    "Can two clocks change a pattern?",
    ["Δt 0.10", "Δt 0.05", "Δt 0.02"],
    "A ring of neighbors determines growth. Each beat advances model time by 0.10. Finer clocks take several updates per beat. Compare the contours as well as the means.",
    "Across six island fields at time 4, a finer increment reduced average cell error against a 0.01 reference. Even at 0.02 the mean absolute error was 0.081. The reference is an approximation.",
  ],
  [
    "Competition & cooperation",
    "What happens when attraction runs one way?",
    ["Blue attracts", "No outer force", "Blue repels"],
    "Jade approaches blue. Change only blue’s response to jade beyond the repulsive core. Attraction is a visual analogy for cooperation. These particles have no goals.",
    "Across 12 seeds at step 120 the reciprocal groups occupied 71.75 of 100 boxes on average. With pursuit they occupied 80 and moved faster on average. Coverage depends on box size.",
  ],
  [
    "Adaptation",
    "Which population moves closer to the target?",
    ["Neutral", "Selection 40%", "Selection 80%"],
    "Measure absolute distance from 0.76. Lower means closer. Each new ridge is a generation. The gold bars are an extra neutral comparison using a separate random stream.",
    "Across 12 seeds with 10% mutation, strong selection reduced the mean gap in every pair. The target and reproductive weighting are programmed.",
  ],
  [
    "Emergence",
    "How long does a shortage leave a trace?",
    ["Undisturbed", "Cut after 15", "Cut after 35"],
    "Aqua and gold agents compete for replenishing food. Cut 75% once, before the next update. Compare step 60 with step 100. Replenishment continues throughout.",
    "With the cut after 35, all 12 populations were smaller than controls at 60. At 100 the average difference was only −0.25 agents. Neither group regained its pre-cut size by 240.",
  ],
];
const editions = [
  ["Afterimage", 31415],
  ["Common flight", 392071],
  ["Two clocks", 31415],
  ["Pursuit", 31415],
  ["The narrowing", 31415],
  ["After the cut", 31415],
];
function Plate({ frame, side, rule, metric, href, running }) {
  const canvas = useRef();
  useLayoutEffect(() => {
    if (frame) paint(canvas.current, frame, 0, running);
  }, [frame, running]);
  const value = frame ? +frame.stats[metric].toFixed(4) : "…";
  return (
    <figure>
      <figcaption>
        <span>
          {side}　{rule}
        </span>
        <b>{value}</b>
      </figcaption>
      <canvas
        width="720"
        height="720"
        ref={canvas}
        role="img"
        aria-label={side + " · " + rule + " · " + metric + " " + value}
      />
      <div className="plateFoot">
        <span>{metric}</span>
        {frame && (
          <a href={href} style={{ visibility: running ? "hidden" : "visible" }}>
            Inspect {side} ↗
          </a>
        )}
      </div>
    </figure>
  );
}

function ComparisonTrace({ trace, id, end }) {
  const max = Math.max(0.0001, ...trace.flat());
  const points = (side) =>
    trace
      .map((v, i) => [(i / end) * 1000, 76 - (72 * v[side]) / max])
      .join(" ");
  const peak = trace.reduce(
    (best, [a, b], i) =>
      Math.abs(b - a) > Math.abs(best.gap) ? { gap: b - a, i } : best,
    { i: 0, gap: 0 },
  );
  const position =
    id === 2 ? "time " + (peak.i / 10).toFixed(1) : "step " + peak.i;
  return (
    <figure className="comparisonTrace">
      <svg
        role="img"
        aria-label={
          observables[id] +
          ", shared scale from 0 to " +
          Number(max.toFixed(4)) +
          ". A solid, B dashed."
        }
        viewBox="0 0 1000 80"
        preserveAspectRatio="none"
      >
        <path d="M0 4H1000 M0 40H1000 M0 76H1000" stroke="#253947" />
        {[0, 1].map((i) => (
          <polyline
            key={i}
            fill="none"
            stroke={i ? "#ffc687" : "#79e4d5"}
            strokeDasharray={i ? "5 4" : undefined}
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
            points={points(i)}
          />
        ))}
      </svg>
      <figcaption>
        <span>A solid　·　B dashed　 /　0 to {+max.toFixed(4)}</span>
        <span>
          {peak.gap === 0
            ? "The measurements coincide so far."
            : "Largest gap so far · " +
              Number(Math.abs(peak.gap).toPrecision(4)) +
              " at " +
              position}
        </span>
      </figcaption>
    </figure>
  );
}

export default function Conditions({ id, seed, choice, step }) {
  const [, question, labels, description, finding] = chapters[id];
  const metric = observables[id];
  const { end } = pairs[id];
  const [revision, restart] = useState(0);
  const [result, setResult] = useState(null),
    [playing, setPlaying] = useState(false),
    [prediction, predict] = useState(""),
    [error, fail] = useState(false),
    [copy, setCopy] = useState("");
  const worker = useRef(),
    waiting = useRef(false),
    heading = useRef(),
    art = useRef();
  const at = result?.step ?? step,
    done = at === end,
    configs = comparison(id, seed, choice, at);
  function ask(target) {
    if (waiting.current) return;
    waiting.current = true;
    worker.current.postMessage({ id, seed, choice, step: target });
  }
  useEffect(() => {
    document.title = "The Conditions of Life · Experiment 005";
    if (!revision) {
      heading.current.focus({ preventScroll: true });
      heading.current.scrollIntoView({ block: "start", behavior: "instant" });
    }
    let w;
    try {
      if (!art.current.querySelector("canvas").getContext("2d")) throw Error();
      w = new Worker(new URL("./pairWorker.js", import.meta.url), {
        type: "module",
      });
    } catch {
      fail(true);
      return;
    }
    worker.current = w;
    w.onmessage = ({ data }) => {
      if (w !== worker.current) return;
      waiting.current = false;
      setResult(data);
      if (data.step === end) setPlaying(false);
    };
    w.onerror = () => {
      fail(true);
      setPlaying(false);
    };
    waiting.current = false;
    ask(step);
    const stop = () => setPlaying(false);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    media.addEventListener("change", stop);
    document.addEventListener("visibilitychange", stop);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) stop();
    });
    observer.observe(art.current);
    return () => {
      w.terminate();
      worker.current = null;
      observer.disconnect();
      media.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [id, seed, choice, step, end, revision]);
  useEffect(() => {
    if (!playing || done || !result) return;
    const timer = setTimeout(() => ask(at + 1), id === 4 ? 180 : 65);
    return () => clearTimeout(timer);
  }, [playing, result, at, done, id]);
  function reset() {
    setPlaying(false);
    setCopy("");
    predict("");
    if (step) location.hash = pairLink(id, seed, choice, 0);
    else {
      setResult(null);
      restart((n) => n + 1);
    }
  }
  const link =
    location.origin + location.pathname + pairLink(id, seed, choice, at);
  const delta = result
    ? result.frames[1].stats[metric] - result.frames[0].stats[metric]
    : 0;
  const outcome = delta > 0 ? "B" : delta < 0 ? "A" : "Tie";
  return (
    <article className="nature guide conditions">
      <div className="natMark">
        <a href={location.pathname}>← Experiment 005</a>　/　Paired studies
      </div>
      <h1 ref={heading} tabIndex={-1}>
        The Conditions <em>of Life</em>
      </h1>
      <nav aria-label="Six paired studies">
        {chapters.map(([name], i) => (
          <a
            key={name}
            aria-current={id === i ? "step" : undefined}
            href={pairLink(i, seed, 2, 0)}
          >
            0{i + 1}　{name}
          </a>
        ))}
      </nav>
      <div className="pairIntro">
        <div>
          <div className="natMark">
            0{id + 1}　/　{names[id]}　·　Seed {seed}
          </div>
          <h2>{question}</h2>
        </div>
        <p>{description}</p>
      </div>
      <div className="diptych" ref={art}>
        {configs.map((cfg, i) => (
          <Plate
            key={i}
            frame={result?.frames[i]}
            side={i ? "B" : "A"}
            rule={labels[i ? choice : 0]}
            metric={metric}
            href={encode(cfg)}
            running={playing}
          />
        ))}
      </div>
      <div className="pairTrack">
        <span style={{ width: (100 * at) / end + "%" }} />
      </div>
      <div className="pairBar">
        <span className="natMark">
          {id === 2
            ? "Time " + (at / 10).toFixed(1) + " / 4"
            : "Step " + at + " / " + end}
        </span>
        <button
          className="pairRun"
          disabled={error || !result || done}
          onClick={() => {
            if (!playing && art.current.getBoundingClientRect().top < 0)
              art.current.scrollIntoView({ behavior: "instant" });
            setCopy("");
            setPlaying(!playing);
          }}
        >
          {playing ? "Pause both" : "Run both"}
        </button>
        <button
          disabled={error || !result || done || playing}
          onClick={() => {
            setCopy("");
            ask(at + 1);
          }}
        >
          Step both
        </button>
        <button disabled={!result || error} onClick={reset}>
          Restart
        </button>
        <button
          disabled={!result || playing || error}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              setCopy("Replay link copied");
            } catch {
              setCopy("Copy the replay link below");
            }
          }}
        >
          Copy replay
        </button>
      </div>
      <div role="status">
        {error
          ? "Live comparison unavailable. Read the research below."
          : !result
            ? "Preparing both worlds…"
            : copy}
      </div>
      {copy && (
        <input
          aria-label="Paired replay"
          readOnly
          value={link}
          onFocus={(e) => e.target.select()}
        />
      )}
      <div className="pairChoices">
        <label>
          Condition B{" "}
          <select
            value={choice}
            onChange={(e) =>
              (location.hash = pairLink(id, seed, +e.target.value, 0))
            }
          >
            {labels.map((label, i) => (
              <option key={label} value={i}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const n = +e.currentTarget.elements.seed.value;
            if (seed === n) reset();
            else location.hash = pairLink(id, n, choice, 0);
          }}
        >
          <label>
            Shared seed{" "}
            <input
              type="number"
              name="seed"
              min="1"
              max="999999"
              required
              defaultValue={seed}
            />
          </label>
          <button>Apply</button>
        </form>
        <label>
          Predict the higher {metric.toLowerCase()} at{" "}
          {id === 2 ? "time 4" : "step " + end}{" "}
          <select
            value={prediction}
            disabled={!!at || playing}
            onChange={(e) => predict(e.target.value)}
          >
            <option value="">Choose</option>
            <option>A</option>
            <option>B</option>
            <option>Tie</option>
          </select>
        </label>
      </div>
      {done && result && (
        <p className="pairFinding" role="status">
          {prediction && "Your prediction · " + prediction + ". "}Observed ·{" "}
          {outcome === "Tie" ? "Equal values" : outcome + " higher"} ({metric},
          B − A = {+delta.toFixed(6)}). This is one paired run.
        </p>
      )}
      {result && <ComparisonTrace id={id} trace={result.trace} end={end} />}
      <details>
        <summary>Read the research · reference trials</summary>
        <p>{finding}</p>
        <p>
          The reference series used the same initial state within each pair.
          Your chosen seed and settings can give different results. Inspect
          either paused world for its rules, code and exports.
        </p>
      </details>
      <div className="edition">
        <span className="natMark">Selected frame　/　{editions[id][0]}</span>
        <a href={pairLink(id, editions[id][1], 2, end)}>
          Open the selected pair →
        </a>
        {id === 2 && (
          <a
            href={encode({
              ...recipe(2),
              p: { ...recipe(2).p, mu: 150, width: 18, dt: 5 },
              t: 120,
            })}
          >
            Open the island study ↗
          </a>
        )}
        {id === 3 && (
          <a href={encode({ ...comparison(3, 31415, 2, 120)[1], view: 2 })}>
            Project pursuit onto the torus ↗
          </a>
        )}
        <a href={pairLink((id + 1) % 6, seed, 2, 0)}>
          {id === 5 ? "Begin again" : "Next · " + chapters[id + 1][0]} →
        </a>
      </div>
      <p>
        <a href="#research">Methods, sources and raw data →</a>
      </p>
      <details className="connections">
        <summary>Follow the thread through Beyond the Known</summary>
        <p>
          Genesis can use{" "}
          <a href="/experiments/architecture-of-chaos">001 · Lorenz motion</a>{" "}
          to vary replenishment or a{" "}
          <a href="/experiments/mathematics-of-nature">
            002 · Gray–Scott field
          </a>{" "}
          to distribute resources. These are imposed environments.
        </p>
        <p>
          Inspect a moving group to map its positions onto{" "}
          <a href="/experiments/beyond-three-dimensions">
            003 · a Clifford torus
          </a>
          . In the lab, listen to a measurement through{" "}
          <a href="/experiments/geometry-of-sound">004 · sound synthesis</a>.
          Both translations leave the rules untouched.
        </p>
      </details>
    </article>
  );
}
