import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Exhibition from "./Exhibition";
const Research = React.lazy(() => import("./Research"));
import Conditions from "./Conditions";
import { readPair, pairLink } from "./pairs";
import { Chapters, Code } from "../learning/Guide";
import { Guide, notes } from "./Guide";
import {
  recipe,
  modelVersion,
  settings,
  maxTicks,
  encode,
  decode,
  names,
  titles,
} from "./config";
import { paint } from "./paint";
import { compare } from "./benchmark";
import { openAudio } from "../sound/audio";
import { base } from "../sound/signal";
import { wav } from "../sound/analysis";
import "../nature/nature.css";
import "./life.css";

const metrics = [
  "Live fraction",
  "Alignment",
  "Mean state",
  "Fraction with ≥4 neighbors",
  "Mean trait",
  "Population / 900",
];
const examples = [
  [
    ["Block", { pattern: 0 }],
    ["Blinker", { pattern: 1 }],
    ["Glider", { pattern: 2 }],
    ["Life", { pattern: 4, rule: 0 }],
    ["Afterimage · permanent cells", { pattern: 4, rule: 3 }],
    ["Add birth at six", { pattern: 4, rule: 1 }],
  ],
  [
    ["Local rules only", { wind: 0, obstacle: 0 }],
    ["No matching", { wind: 0, align: 0, obstacle: 0 }],
    ["Common flight", { count: 420, wind: 0, obstacle: 0, align: 100 }],
    ["Spatial flock", { dim: 1 }],
  ],
  [
    ["Quiet field", { start: 3 }],
    ["Ring", { start: 1 }],
    ["Island filaments", { mu: 150, width: 18, dt: 5 }],
    ["Collapse", { mu: 180, width: 18, dt: 5 }],
    ["Narrow growth", { width: 18 }],
    ["Loss", { loss: 45 }],
    ["Two-step cycle", { start: 2, dt: 10 }],
    ["Smaller step", { start: 2, dt: 2 }],
  ],
  [
    ["Pursuit", { k1: 90, k3: -90 }],
    ["Mutual", { k1: 90, k3: 90 }],
    ["Repulsion", { k1: -90, k3: -90 }],
  ],
  [
    ["Neutral", { pressure: 0 }],
    ["Target 76%", { pressure: 80 }],
    ["No mutation", { mutation: 0 }],
  ],
  [
    ["Constant field", { terrain: 0 }],
    ["Patterned field", { terrain: 1 }],
    ["Chaotic seasons", { terrain: 2 }],
  ],
];
const warm = (id) => ({ ...recipe(id), t: [0, 72, 72, 96, 26, 78][id] });
function initial() {
  if (location.hash && location.hash !== "#lab")
    try {
      return decode(location.hash);
    } catch {
      return { ...warm(1), warning: "Invalid discovery. Showing Collective." };
    }
  return warm(1);
}
const fmt = (x) => (typeof x === "number" ? String(+x.toFixed(4)) : x);
function tone(value) {
  return {
    ...base(1),
    f: Math.round(140 + 420 * Math.max(0, Math.min(1, value))),
  };
}
function Trace({ frame }) {
  const path = (k) =>
    frame.history.map((h, i) => [i * 4, 62 - h[k] * 60]).join(" ");
  return (
    <>
      <div className="natMark">
        <span>{metrics[frame.id]}</span>
        <span>{fmt(frame.value)}</span>
      </div>
      <svg
        className="lifeTrace"
        viewBox="0 0 384 65"
        role="img"
        aria-label={`${metrics[frame.id]} over ${frame.history.length} completed steps, scale zero to one${frame.id === 4 ? ", gold shows neutral mean" : ""}`}
      >
        <path stroke="#233c45" d="M0 62H384 M0 32H384 M0 2H384" />
        {frame.id === 4 && (
          <polyline fill="none" stroke="#ffcb96" points={path(1)} />
        )}
        <polyline
          fill="none"
          stroke="#76e8d7"
          strokeWidth="1.5"
          points={path(0)}
        />
      </svg>
      {frame.bins && (
        <div
          className="trait"
          role="group"
          aria-label="Trait distribution from zero to one"
        >
          {frame.bins.map((n, i) => (
            <span
              key={i}
              title={String(n)}
              style={{ height: 4 + (42 * n) / Math.max(1, ...frame.bins) }}
            >
              {n}
            </span>
          ))}
        </div>
      )}
    </>
  );
}
export default function Life() {
  const hash = location.hash;
  const pair = readPair(hash);
  useLayoutEffect(() => {
    if (hash) {
      document.querySelector("main")?.focus({ preventScroll: true });
      window.scrollTo?.({ top: 0, behavior: "instant" });
    }
  }, [hash]);
  if (pair) return <Conditions {...pair} />;
  if (hash === "#lab") return <Laboratory />;
  if (/^#source-[1-6]$/.test(hash))
    return <Laboratory source={Number(hash.at(-1)) - 1} />;
  if (hash.startsWith("#al1=")) {
    try {
      decode(hash);
      return <Laboratory />;
    } catch {
      /* show incompatible record below */
    }
  }
  if (hash === "#research") return <Research />;
  if (!hash || hash === "#main-content" || /^#experience-[1-6]$/.test(hash))
    return (
      <Exhibition
        index={hash.startsWith("#experience-") ? Number(hash.at(-1)) - 1 : null}
      />
    );
  return (
    <article className="nature guide">
      <h1>Discovery unavailable</h1>
      <p role="alert">
        The link is damaged or uses a different model version. This exhibition
        supports version {modelVersion}. No substitute simulation was opened.
      </p>
      <a href="#lab">Open the laboratory</a>
    </article>
  );
}
export function Laboratory({ source } = {}) {
  const [progress, setProgress] = useState(0);
  const [start] = useState(() =>
      source === undefined ? initial() : warm(source),
    ),
    [cfg, config] = useState(start),
    [frame, report] = useState(null),
    [page, tab] = useState(source === undefined ? 0 : 3),
    [runId, nextRun] = useState(0);
  const [play, run] = useState(false),
    [busy, wait] = useState(true),
    [note, say] = useState(start.warning),
    [result, bench] = useState(""),
    [seed, enter] = useState(String(start.seed));
  const [sound, listening] = useState(false),
    [mute, silence] = useState(false),
    [volume, level] = useState(10);
  const [link, share] = useState(""),
    [file, offer] = useState(null),
    [quality, qualitySet] = useState(true);
  const canvas = useRef(),
    worker = useRef(),
    audio = useRef(),
    active = useRef(false),
    locked = useRef(false),
    visible = useRef(false),
    timer = useRef(),
    request = useRef(start),
    queue = useRef([]),
    last = useRef(0);
  const { id, rate, view } = cfg,
    p = frame?.p || cfg.p;
  function stop() {
    active.current = false;
    run(false);
    clearTimeout(timer.current);
  }
  function quiet() {
    audio.current?.close(true);
    audio.current = null;
    listening(false);
    silence(false);
  }
  function pump() {
    clearTimeout(timer.current);
    if (
      !active.current ||
      locked.current ||
      !visible.current ||
      document.hidden
    )
      return;
    timer.current = setTimeout(
      () => {
        if (!active.current || locked.current) return;
        last.current = performance.now();
        locked.current = true;
        worker.current.postMessage({ steps: 1 });
      },
      Math.max(
        0,
        1000 / request.current.rate - (performance.now() - last.current),
      ),
    );
  }
  function reset(next, first = false) {
    stop();
    quiet();
    share("");
    offer(null);
    nextRun((id) => id + 1);
    bench("");
    if (!first) say("");
    enter(String(next.seed));
    request.current = next;
    config(next);
    report(null);
    wait(true);
    setProgress(0);
    queue.current = [];
    worker.current?.terminate();
    let w;
    try {
      if (!canvas.current?.getContext("2d")) throw Error();
      w = new Worker(new URL("./worker.js", import.meta.url), {
        type: "module",
      });
    } catch {
      wait(false);
      say("Drawing unavailable. Source Code and Research remain available.");
      return;
    }
    worker.current = w;
    locked.current = true;
    w.onerror = () => {
      if (worker.current === w) {
        stop();
        quiet();
        say("Worker unavailable. Reload to try again.");
        wait(false);
      }
    };
    w.onmessage = ({ data }) => {
      if (worker.current !== w) return;
      if (data.progress !== undefined) return setProgress(data.progress);
      locked.current = false;
      let state = { ...request.current, t: data.t };
      if (queue.current.length) {
        const e = queue.current.shift();
        state.events = [...state.events, [data.t, ...e]];
        request.current = state;
        locked.current = true;
        w.postMessage({ event: e });
        return;
      }
      request.current = state;
      config(state);
      report(data);
      wait(false);
      if (data.t >= maxTicks[data.id]) {
        stop();
        say("Replay limit reached. Reset to begin again.");
      } else pump();
    };
    w.postMessage({ init: next });
  }
  useEffect(() => {
    document.title = "The Emergence of Life · Pamela J. Terrell";
    reset(start, true);
    const obs = new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting;
      if (!visible.current) quiet();
      pump();
    });
    obs.observe(canvas.current);
    function hide() {
      if (document.hidden) quiet();
      pump();
    }
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = () => stop();
    media.addEventListener("change", reduce);
    document.addEventListener("visibilitychange", hide);
    return () => {
      worker.current?.terminate();
      worker.current = null;
      audio.current?.close(true);
      audio.current = null;
      obs.disconnect();
      clearTimeout(timer.current);
      document.removeEventListener("visibilitychange", hide);
      media.removeEventListener("change", reduce);
    };
  }, [start]);
  useLayoutEffect(() => {
    if (frame) paint(canvas.current, frame, view, play && quality);
  }, [frame, view, play, quality]);
  useEffect(() => {
    if (sound && frame) audio.current?.send(tone(frame.value));
  }, [sound, frame]);
  useEffect(() => {
    audio.current?.level(mute ? 0 : volume);
  }, [volume, mute, sound]);
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.href);
    },
    [file],
  );
  function showArtwork() {
    const rect = canvas.current.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight)
      canvas.current.scrollIntoView({ block: "start", behavior: "instant" });
  }
  async function listen() {
    if (audio.current || document.hidden) return;
    showArtwork();
    let a;
    try {
      a = openAudio(() => {
        if (audio.current === a) {
          quiet();
          say("Audio interrupted.");
        }
      });
      audio.current = a;
      await a.start();
      if (audio.current === a) {
        if (a.ctx.state !== "running") throw Error();
        listening(true);
      }
    } catch {
      if (!a || a === audio.current) {
        quiet();
        say("Audio unavailable. The visual study remains active.");
      }
    }
  }
  function update(values) {
    share("");
    say("");
    const next = { ...request.current, ...values };
    request.current = next;
    config(next);
  }
  function change(key, value) {
    if (!frame) return;
    if (settings[id][key]?.[5])
      return reset({ ...cfg, p: { ...p, [key]: value }, events: [], t: 0 });
    stop();
    share("");
    say("");
    bench("");
    if (request.current.events.length + queue.current.length >= 96) {
      say("96 changes recorded. Reset to edit again.");
      return;
    }
    const e = [key, value];
    if (locked.current) {
      queue.current.push(e);
      return;
    }
    locked.current = true;
    const state = request.current;
    request.current = { ...state, events: [...state.events, [state.t, ...e]] };
    worker.current.postMessage({ event: e });
  }
  function step() {
    if (locked.current || !frame) return;
    stop();
    share("");
    bench("");
    locked.current = true;
    worker.current.postMessage({ steps: 1 });
  }
  function toggle() {
    if (play) {
      stop();
      return;
    }
    showArtwork();
    share("");
    bench("");
    active.current = true;
    run(true);
    pump();
  }
  function control(key) {
    const [label, , min, max, options] = settings[id][key];
    const value = p[key],
      onChange = (e) => change(key, +e.target.value);
    if (settings[id][key][5] && !options)
      return (
        <Restart
          key={key + runId}
          {...{ label, min, max, value }}
          apply={(x) => change(key, x)}
        />
      );
    if (options)
      return (
        <label key={key}>
          {label}{" "}
          <select {...{ value, onChange }}>
            {options.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      );
    return (
      <label key={key}>
        {label}
        <span aria-hidden="true">{value}</span>
        <input type="range" {...{ min, max, value, onChange }} />
      </label>
    );
  }
  function trial(params) {
    reset({ ...recipe(id), seed: cfg.seed, p: { ...recipe(id).p, ...params } });
  }
  async function save(kind) {
    if (locked.current || !frame) {
      say("Wait for the next completed step.");
      return;
    }
    const url = location.origin + location.pathname + encode(cfg);
    try {
      if (kind === "Copy link") {
        share(url);
        try {
          await navigator.clipboard.writeText(url);
          say("Discovery link copied.");
        } catch {
          say("Select and copy the link below.");
        }
        return;
      }
      const pic = canvas.current.toDataURL();
      let blob;
      if (kind === "PNG") blob = await (await fetch(pic)).blob();
      if (kind === "WAV")
        blob = new Blob([wav(tone(frame.value))], { type: "audio/wav" });
      if (kind === "Record")
        blob = new Blob(
          [
            `<!doctype html><html lang="en"><meta charset="utf-8"><title>Scientific Discovery Record · ${names[id]}</title><body style="background:#060c13;color:#d5eee9;font:17px/1.6 system-ui;max-width:760px;margin:auto;padding:4%">PamelaJTerrell.com · Beyond the Known · 005<h1>${titles[id]}</h1><p>${names[id]} · step ${cfg.t} · seed ${cfg.seed} · model v${modelVersion} · record v1</p><img width="100%" alt="Simulated state" src="${pic}"><p>${notes[id]}</p><p>Observed ${metrics[id]} = ${fmt(frame.value)}. The associated tone is ${tone(frame.value).f} Hz. These are model outputs. The tone and visual projection are artistic mappings. Replay recalculates from the seed and edits. Device arithmetic can change the result.</p><a style="color:aquamarine" href="${url}">Rebuild and resume</a><pre style="white-space:pre-wrap">${JSON.stringify({ modelVersion, recordVersion: 1, measurements: frame.stats, traits: frame.bins, current: frame.p, configuration: cfg }, null, 2)}</pre></body></html>`,
          ],
          { type: "text/html" },
        );
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download =
        names[id] +
        "-" +
        cfg.t +
        "." +
        (kind === "Record" ? "html" : kind.toLowerCase());
      offer({ href: a.href, download: a.download });
      a.click();
    } catch {
      say("Download unavailable. Try Copy link.");
    }
  }
  const grid = id === 0 || id === 2,
    agents = id === 1 || id === 3;
  return (
    <article className="nature guide lifeLab">
      <div className="natMark">
        <a href={location.pathname}>← Exhibition</a>　/　
        <a href="#research">Research</a>　/　Model v{modelVersion}
      </div>
      <h1>
        The Emergence <em>of Life</em>
      </h1>
      <p className="natLead">
        When simple rules produce extraordinary complexity.
      </p>
      <a className="conditionsEntry" href={pairLink(0, cfg.seed, 2, 0)}>
        <strong>The Conditions of Life</strong>
        <span>Compare six pairs of worlds →</span>
      </a>
      <div className="instruments patterns">
        {names.map((name, i) => (
          <button
            key={name}
            aria-pressed={id === i}
            onClick={() => reset(warm(i))}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="labGrid">
        <div className="natStage">
          <div className="natMark">
            <span>
              {names[id]}　/　{cfg.seed}
            </span>
            <span>
              Step <b>{cfg.t}</b>
            </span>
          </div>
          <canvas
            style={{ visibility: busy ? "hidden" : "visible" }}
            ref={canvas}
            width="1200"
            height="1200"
            role="img"
            aria-label={notes[id]}
            className={grid ? "editable" : ""}
            onClick={(e) => {
              if (!grid || !frame) return;
              const n = frame.s.n,
                b = e.currentTarget.getBoundingClientRect();
              const pos = (v) =>
                Math.min(n - 1, Math.max(0, Math.floor(n * v)));
              change(
                "cell",
                pos((e.clientY - b.top) / b.height) * n +
                  pos((e.clientX - b.left) / b.width),
              );
            }}
          />
          {busy && (
            <div className="lifeProgress">
              <span role="status">Rebuilding from seed…</span>
              {cfg.t > 0 && (
                <>
                  <progress
                    aria-label="Steps rebuilt"
                    max={cfg.t}
                    value={progress}
                  />{" "}
                  {progress} / {cfg.t}
                </>
              )}
              <button onClick={() => reset({ ...cfg, t: 0, events: [] })}>
                Cancel and reset
              </button>
            </div>
          )}
          {frame && <Trace frame={frame} />}
        </div>
        <div className="natDesk">
          <Chapters page={page} set={tab} />
          {page === 0 && (
            <>
              <h2>{titles[id]}</h2>
              <p>{notes[id]}</p>
            </>
          )}
          {page === 1 && (
            <>
              <h2>Local rules</h2>
              <p>
                Edits pause the simulation. Population, grid, seed and starting
                field changes begin a new run. Reset returns to its starting
                settings.
              </p>
            </>
          )}
          <div className="instruments">
            <button
              className="natPlay"
              disabled={!frame || cfg.t >= maxTicks[id]}
              onClick={toggle}
            >
              {play ? "Pause" : "Play"}
            </button>
            <button
              disabled={!frame || play || cfg.t >= maxTicks[id]}
              onClick={step}
            >
              Step
            </button>
            <button onClick={() => reset({ ...cfg, t: 0, events: [] })}>
              Reset
            </button>
            <button onClick={() => reset(warm(id))}>Exhibit</button>
          </div>
          <label>
            Steps per second · up to {rate}
            <input
              type="range"
              min="1"
              max="40"
              value={rate}
              onChange={(e) => update({ rate: +e.target.value })}
            />
          </label>
          {frame && (
            <dl>
              {Object.entries(frame.stats).map(([key, v]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{fmt(v)}</dd>
                </div>
              ))}
            </dl>
          )}
          {page === 2 || page === 3 ? (
            <Guide
              id={id}
              source={page === 3}
              result={result}
              benchmark={async () => {
                if (!frame) return;
                stop();
                bench("Comparing…");
                try {
                  bench(await compare(frame));
                } catch {
                  bench("GPU comparison interrupted. Simulation unchanged.");
                }
              }}
            />
          ) : null}
          {page === 4 && (
            <>
              <h2>Controlled trials</h2>
              <p>
                Each button restores the defaults with the same seed and changes
                the lines shown. Compare after the same number of steps.
              </p>
              {id === 2 && (
                <p>
                  For the uniform trials compare 40 large steps with 200 smaller
                  ones at equal model time. The cycle can disappear as the
                  interval shrinks.
                </p>
              )}
              {examples[id].map(([label, patch]) => (
                <div className="lifeTrial" key={label}>
                  <button onClick={() => trial(patch)}>{label}</button>
                  <Code>
                    {Object.entries(patch)
                      .map(([k, v]) => k + " = " + v)
                      .join("\n")}
                  </Code>
                </div>
              ))}
              <button onClick={() => trial({})}>Restore defaults</button>
            </>
          )}
          <fieldset disabled={!frame}>
            {agents && (
              <div className="instruments">
                <label>
                  View{" "}
                  <select
                    value={view}
                    onChange={(e) => update({ view: +e.target.value })}
                  >
                    <option value="0">Trails</option>
                    <option value="1">Points</option>
                    <option value="2">Clifford sculpture</option>
                  </select>
                </label>
              </div>
            )}
            {view === 2 && agents && (
              <p>
                The x and y coordinates set the two angles of the projected
                Clifford torus. This artistic mapping leaves the simulation
                untouched.
              </p>
            )}
            {id === 5 && (
              <button onClick={() => change("shock", 1)}>
                Remove 75% of food
              </button>
            )}
            {id === 3 && (
              <>
                <p>
                  Row responds to column. Positive attracts, negative repels.
                  Short-range repulsion remains.
                </p>
                <div className="forceMap">
                  <span />{" "}
                  {["Jade", "Blue", "Gold"].map((x) => (
                    <span key={x}>{x}</span>
                  ))}
                  {["Jade", "Blue", "Gold"].map((name, i) => (
                    <React.Fragment key={name}>
                      <span>{name}</span>
                      {["Jade", "Blue", "Gold"].map((x, j) => {
                        const key = "k" + (3 * i + j);
                        return (
                          <label
                            key={key}
                            style={{
                              color: p[key] > 0 ? "#87f5dd" : "#ffbf94",
                            }}
                          >
                            {p[key]}
                            <input
                              aria-label={name + " response to " + x}
                              type="range"
                              min="-100"
                              max="100"
                              value={p[key]}
                              onChange={(e) => change(key, +e.target.value)}
                            />
                          </label>
                        );
                      })}
                    </React.Fragment>
                  ))}
                </div>
              </>
            )}
            {grid && frame && (
              <Cell key={frame.s.n} n={frame.s.n} change={change} />
            )}
            {(page === 0 || page === 1) && (
              <div className="lifeControls">
                {Object.keys(settings[id])
                  .filter(
                    (k) =>
                      !k.startsWith("k") &&
                      (page === 1 ||
                        Object.keys(settings[id]).indexOf(k) <
                          (id === 0 ? 4 : 3)),
                  )
                  .map(control)}
              </div>
            )}
            {page === 0 && (
              <button onClick={() => tab(1)}>Explore all settings</button>
            )}
            <details>
              <summary>Seed and display quality</summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  reset({ ...cfg, seed: +seed, p, t: 0, events: [] });
                }}
              >
                <label>
                  Seed{" "}
                  <input
                    required
                    type="number"
                    min="1"
                    max="999999"
                    value={seed}
                    onChange={(e) => enter(e.target.value)}
                  />
                </label>
                <button>Start from seed</button>
              </form>
              <button
                aria-pressed={quality}
                onClick={() => qualitySet(!quality)}
              >
                Adaptive detail · {quality ? "on" : "off"}
              </button>
            </details>
            <details>
              <summary>Listen to the measurement</summary>
              <p>
                {metrics[id]} maps linearly to 140–560 Hz. Start with low device
                volume. The tone is an artistic mapping. Digital limits cannot
                guarantee listening safety. Leaving the artwork stops audio.
              </p>
              <button onClick={listen} disabled={sound}>
                Listen
              </button>
            </details>
            {sound && (
              <div className="lifeAudio">
                <span role="status">
                  {mute ? "Muted" : tone(frame?.value || 0).f + " Hz"}
                </span>
                <button onClick={() => silence(!mute)}>
                  {mute ? "Unmute" : "Mute"}
                </button>
                <button
                  onClick={() => {
                    audio.current?.close();
                    audio.current = null;
                    quiet();
                  }}
                >
                  Stop sound
                </button>
                <label>
                  Volume · {volume}%
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={volume}
                    onChange={(e) => level(+e.target.value)}
                  />
                </label>
              </div>
            )}
            <details>
              <summary>Preserve this discovery</summary>
              <p>
                Pause to save. Reopening a link recomputes the seed and up to 96
                edits on this build. Floating point differences may accumulate.
                WAV saves the current measurement as a four-second tone.
              </p>
              <div className="instruments">
                {["PNG", "Record", "WAV", "Copy link"].map((k) => (
                  <button disabled={play} key={k} onClick={() => save(k)}>
                    {k}
                  </button>
                ))}
              </div>
              {link && (
                <input
                  aria-label="Discovery link"
                  readOnly
                  value={link}
                  onFocus={(e) => e.target.select()}
                />
              )}
              {file && <a {...file}>Download {file.download} again</a>}
            </details>
          </fieldset>
          <div role="status">{note}</div>
        </div>
      </div>
    </article>
  );
}
function Restart({ label, min, max, value, apply }) {
  const [v, set] = useState(value);
  return (
    <div>
      <label>
        {label}
        <span aria-hidden="true">{v}</span>
        <input
          type="range"
          min={min}
          max={max}
          value={v}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      {v !== value && (
        <button type="button" onClick={() => apply(v)}>
          Apply {label.toLowerCase()}
        </button>
      )}
    </div>
  );
}
function Cell({ n, change }) {
  const [x, setX] = useState((n / 2) | 0),
    [y, setY] = useState((n / 2) | 0);
  return (
    <details>
      <summary>Tap a cell or choose coordinates</summary>
      <p>
        Coordinates start at zero in the upper left. An edit toggles that site.
      </p>
      <label>
        Column · {x}
        <input
          type="range"
          min="0"
          max={n - 1}
          value={x}
          onChange={(e) => setX(+e.target.value)}
        />
      </label>
      <label>
        Row · {y}
        <input
          type="range"
          min="0"
          max={n - 1}
          value={y}
          onChange={(e) => setY(+e.target.value)}
        />
      </label>
      <button onClick={() => change("cell", y * n + x)}>Toggle cell</button>
    </details>
  );
}
