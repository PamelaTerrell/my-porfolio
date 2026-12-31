import OpenLesson from "../learning/OpenLesson";
import React, { useState, useRef, useEffect, useMemo } from "react";
import {
  systems,
  advance,
  counts,
  defaults,
  encode,
  restore,
} from "./systems.mjs";
import { mount } from "./engine";
import "./chaos.css";

function Range({ label, value, range, onChange, display }) {
  return (
    <label className="chaosRange">
      {label}
      <span>{display ?? value}</span>
      <input
        type="range"
        min={range[0]}
        max={range[1]}
        step={range[2]}
        value={value}
        aria-valuetext={String(display ?? value)}
        onChange={(e) => onChange(+e.target.value)}
      />
    </label>
  );
}

function Twins({ s, v }) {
  const [position, move] = useState(300);
  const distances = useMemo(() => {
    let p = s.seed,
      q = [p[0] + 1e-6, p[1], p[2]];
    const a = [];
    for (let i = 0; i <= 300; i++) {
      a.push(Math.hypot(...p.map((x, j) => x - q[j])));
      for (let k = 0; k < (s.step ? 16 : 1); k++) {
        p = advance(s, p, v);
        q = advance(s, q, v);
      }
    }
    return a;
  }, [s, v]);
  const y = (d) =>
    94 - 10 * Math.max(0, Math.min(9, Math.log10(d || 1e-7) + 7));
  return (
    <div className="twins">
      <h3>One millionth apart</h3>
      <p>
        Two paths begin at the same place except for a change of 0.000001 in x.
        Follow their separation. A tenfold increase moves the line up one
        division. The gap can shrink again.
      </p>
      <svg
        viewBox="0 0 600 100"
        role="img"
        aria-label="Logarithmic separation over time. Use the slider for numerical readings."
      >
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} stroke="#ffffff22" d={"M0 " + (4 + i * 10) + "h600"} />
        ))}
        <polyline
          fill="none"
          stroke="#67dacf"
          strokeWidth="2"
          points={distances.map((d, i) => i * 2 + "," + y(d)).join(" ")}
        />
        <path d={"M" + position * 2 + " 0v100"} stroke="white" />
        <circle
          cx={position * 2}
          cy={y(distances[position])}
          r={4}
          fill="white"
        />
      </svg>
      <Range
        label={s.step ? "Model time" : "Iteration"}
        value={position}
        display={
          (s.step ? (position * 16 * s.step).toFixed(3) : position) +
          " · gap " +
          distances[position].toExponential(3)
        }
        range={[0, 300, 1]}
        onChange={move}
      />
      <p>
        Initial state ({s.seed.slice(0, s.step ? 3 : 2).join(", ")}). This
        separate double-precision calculation includes the initial transient. A
        growing gap alone cannot prove chaos. Some settings select stable or
        repeating behavior.
      </p>
    </div>
  );
}

function Notes({ s, c, stats }) {
  const [detail, set] = useState(false);
  return (
    <section className="chaosNotes">
      <div>
        <div role="group" aria-label="Explanation level" className="modes">
          {["Explore", "Investigate"].map((m, i) => (
            <button
              key={m}
              aria-pressed={detail === !!i}
              onClick={() => set(!!i)}
            >
              {m}
            </button>
          ))}
        </div>
        <h2>{detail ? "Inside the calculation" : s.kind}</h2>
        {detail ? (
          <>
            <div className="formula">
              {s.equations.map((t) => (
                <div key={t}>{t}</div>
              ))}
            </div>
            <p>{s.definitions}</p>
            <p>
              {s.step
                ? "A dot over a variable means rate of change per unit of model time. Fourth-order Runge–Kutta (RUN-guh KOO-tah) estimates a step from four slopes, weighting the middle two twice. Step size " +
                  s.step +
                  "."
                : "This map advances one iteration per sample. A differential equation solver would change its meaning."}{" "}
              Each path skips {s.burn} steps and retains 256. The time slider
              reveals one more point per path at each step. Discarding early
              motion helps isolate recurring behavior without guaranteeing
              convergence.
            </p>
            <p>
              WebGPU (Web G-P-U) lets the browser send instructions written in a
              language called WGSL to the graphics processor. One WebGPU
              invocation follows one path in order. Groups of 64 work in
              parallel. The vertex shader turns each stored point into a soft
              spot. Nearer points look brighter. Overlapping contributions add,
              so bright areas can saturate. Perspective, color and exposure are
              artistic choices.
            </p>
            <p>
              {stats.name === "Canvas"
                ? "Your browser uses a JavaScript worker and Canvas, capped at 65,536 samples."
                : "WebGPU uses 32-bit arithmetic. Canvas uses double precision for integration."}{" "}
              Small numerical differences can grow. A shared configuration
              reproduces the rules and view, not identical pixels.
            </p>
            <a href={s.url}>Equation reference ↗</a>
          </>
        ) : (
          <>
            <p>{s.explore}</p>
            <p>{s.tryIt}</p>
            <h3>Where does the order come from?</h3>
            <p>
              An attractor (uh-TRAK-ter) is a set that nearby paths approach
              over time. In deterministic chaos, the same starting point follows
              the same rule every time. A tiny difference can eventually make
              the next turn hard to predict, even when the overall form remains
              recognizable.
            </p>
            <p>
              {s.step
                ? "Numerical integration means following a changing direction in small steps. Imagine sketching a curve by checking its slope again and again."
                : "Clifford skips the in-between steps. It gives us a sequence of dots directly."}{" "}
              When available, the graphics processor follows many paths at once.
              Press Play to reveal the same 256 samples of each path together.
              The faint outline shows later samples. The Samples slider changes
              how many paths contribute. Rotation, tilt, zoom and perspective
              change only your viewpoint.
            </p>
          </>
        )}
      </div>
      <div>
        <Twins s={s} v={c.v} />
        <div className="chaosColophon">
          <h3>Beyond the Known</h3>
          <p>
            Exploring the extraordinary possibilities that emerge at the
            intersection of mathematics, science, imagination and technology.
          </p>
        </div>
      </div>
    </section>
  );
}

export default function Chaos() {
  const [c, set] = useState(() => restore(location.hash)),
    [stats, report] = useState({}),
    [message, say] = useState(""),
    [link, show] = useState(""),
    [download, offer] = useState(null);
  const host = useRef(),
    instrument = useRef(),
    drag = useRef(),
    initial = useRef(c);
  const s = systems[c.id];
  useEffect(() => {
    if (download) return () => URL.revokeObjectURL(download.href);
  }, [download]);
  useEffect(() => {
    const engine = mount(host.current, initial.current, (patch) =>
      report((old) => ({ ...old, ...patch })),
    );
    instrument.current = engine;
    function load() {
      engine.stop();
      const n = restore(location.hash);
      engine.update(n);
      offer(null);
      set(n);
      show("");
      say("");
    }
    window.addEventListener("hashchange", load);
    return () => {
      window.removeEventListener("hashchange", load);
      engine.destroy();
    };
  }, []);
  function change(patch, reset = false) {
    const e = instrument.current;
    if (reset || "phase" in patch || "v" in patch) e.stop();
    const n = { ...e.get(), ...patch };
    set(n);
    offer(null);
    e.update(n);
    say("");
    show("");
  }
  function pointer(e) {
    if (drag.current?.id !== e.pointerId) return;
    const { x, y, yaw, pitch } = drag.current;
    change({
      yaw:
        ((((yaw + Math.round((e.clientX - x) * 0.5) + 540) % 360) + 360) %
          360) -
        180,
      pitch: Math.max(
        -90,
        Math.min(90, pitch + Math.round((e.clientY - y) * 0.5)),
      ),
    });
  }
  function save() {
    instrument.current.export((canvas) =>
      canvas.toBlob((blob) => {
        if (!blob) {
          say("Export unavailable. Please try a lower density.");
          return;
        }
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "Pamela-Terrell-" + s.name + ".png";
        a.click();
        offer({ href: a.href, download: a.download });
      }),
    );
  }
  async function share() {
    const engine = instrument.current;
    engine.stop();
    show("");
    const hash = encode(engine.get());
    history.replaceState(null, "", hash);
    try {
      await navigator.clipboard.writeText(location.href);
      say("View link copied.");
    } catch {
      show(location.href);
    }
  }
  const controls = [
    ["yaw", "Rotation", [-180, 180, 1], "°"],
    ["pitch", "Tilt", [-90, 90, 1], "°"],
    ["zoom", "Zoom", [0.5, 2, 0.01], "×"],
    ["depth", "Perspective", [0, 0.4, 0.01], ""],
  ];
  return (
    <article className="chaos">
      <div className="chaosIntro">
        <div>
          <a href="/experiments#beyond-the-known">← Beyond the Known</a>
          <span>Experiment 001</span>
        </div>
        <h1>
          The Architecture <em>of Chaos</em>
        </h1>
        <p>How far apart can two paths drift if they start a hair’s breadth apart?</p>
      </div>
      <div className="chaosTabs" role="group" aria-label="Select a system">
        {systems.map((m, i) => (
          <button
            key={m.name}
            aria-pressed={i === c.id}
            onClick={() => change(defaults(i), true)}
          >
            {m.name}
          </button>
        ))}
      </div>
      <div className="instrumentGrid">
        <div className="plateArea">
          <div
            className="orbitPlate"
            role="img"
            aria-label={
              s.name +
              ". " +
              s.shape +
              " Adjust rotation and tilt with the sliders."
            }
            ref={host}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                id: e.pointerId,
                yaw: c.yaw,
                pitch: c.pitch,
              };
            }}
            onPointerMove={pointer}
            onLostPointerCapture={() => (drag.current = null)}
          />
          <div className="plateCaption">
            <span>
              {s.step ? "3D flow" : "2D map"}　/　{s.name}
            </span>
            <span>
              {stats.loading ? "Calculating…" : stats.name || "Preparing…"}
            </span>
          </div>
          <div className="plateHint">Drag to rotate</div>
        </div>
        <section className="controls" aria-label="Instrument settings">
          <small>
            0{c.id + 1}　/　{s.kind}
          </small>
          <h2>{s.name}</h2>
          <Range
            label={s.parameter + " · " + s.symbol}
            value={c.v}
            range={s.range}
            onChange={(v) => change({ v })}
          />
          <Range
            label="Samples"
            value={c.quality}
            range={[0, 3, 1]}
            display={counts[c.quality].toLocaleString("en-US")}
            onChange={(quality) => change({ quality })}
          />
          <div className="viewGears">
            {controls.map(([k, label, range, unit]) => (
              <Range
                key={k}
                label={label}
                value={c[k]}
                display={c[k] + unit}
                range={range}
                onChange={(x) => change({ [k]: x })}
              />
            ))}
          </div>
          <div className="timeRail">
            <button
              disabled={!stats.count || stats.loading}
              onClick={() => instrument.current.play()}
            >
              {stats.playing ? "Ⅱ Pause" : "▷ Play"}
            </button>
            <Range
              label="Step"
              range={[0, 255, 1]}
              value={stats.phase ?? c.phase}
              display={(stats.phase ?? c.phase) + 1}
              onChange={(phase) => change({ phase })}
            />
          </div>
          <div className="chaosTools">
            <button onClick={() => change(defaults(c.id), true)}>Reset</button>
            <button onClick={share}>Copy view</button>
            <button onClick={save} disabled={!stats.count || stats.loading}>
              Save PNG ↓
            </button>
          </div>
          <div className="readout">
            {stats.count && (
              <>
                {stats.count.toLocaleString("en-US")} drawn ·{" "}
                {stats.count / 256} paths{" "}
                {stats.playing && stats.fps > 0
                  ? "· " + stats.fps.toFixed(0) + " fps"
                  : ""}
                {stats.count < counts[c.quality] ? " · adaptive limit" : ""}
              </>
            )}
          </div>
          <div role="status">{stats.notice || message}</div>
          {download && <a {...download}>Download last PNG again</a>}
          {link && (
            <input
              readOnly
              aria-label="View link"
              value={link}
              onFocus={(e) => e.target.select()}
            />
          )}
        </section>
      </div>
      <Notes s={s} c={c} stats={stats} />
      <OpenLesson key={c.id} id={c.id} v={c.v}/>
    </article>
  );
}
