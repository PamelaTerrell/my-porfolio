import React, { useState, useRef, useEffect } from "react";
import { Chapters, Code } from "../learning/Guide";
import { mount } from "./lab";
import {
  recipe,
  presets,
  rates,
  sizes,
  seeds,
  palettes,
  views,
  encode,
  decode,
  currentRates,
  maxStep,
} from "./model.mjs";
import shader from "./grid.wgsl?raw";
import model from "./model.mjs?raw";
import "./nature.css";

function Theory() {
  return (
    <>
      <h2>A rule with four neighbors</h2>
      <p>
        Imagine two inks called U and V. Diffusion means each spreads toward
        places with less of it. Reaction means the inks change one another
        locally. V helps convert U into more V, but can exhaust its local
        supply.
      </p>
      <svg
        viewBox="0 0 300 124"
        role="img"
        aria-label="Four neighbors with value one surround a zero. Diffusion raises the center."
        width="100%"
        height="138"
      >
        {[
          [60, 60],
          [60, 22],
          [60, 98],
          [22, 60],
          [98, 60],
        ].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="16" fill={i ? "#8ae4d9" : "#223a45"} />
            <text
              x={x}
              y={y + 5}
              textAnchor="middle"
              fill={i ? "#081015" : "white"}
            >
              {i ? 1 : 0}
            </text>
          </g>
        ))}
        <text x="135" y="49" fill="white">
          4 − 4 × 0 = 4
        </text>
        <text x="135" y="77" fill="#8ae4d9">
          0.16 × 4 = 0.64
        </text>
      </svg>
      <p>
        For U, diffusion alone adds 0.64 here in one step. U usually spreads
        faster than V. The grid wraps, so a neighbor across the left edge lives
        on the right.
      </p>
      <details>
        <summary>From a point to a pattern</summary>
        <p>
          Emergence is a large-scale result of many small interactions.
          Self-organization means no rule draws the final stripes. Try Uniform,
          then add a pulse to break the sameness, or symmetry, of the grid.
        </p>
        <p>
          Morphogenesis (mor-foh-JEN-uh-sis) means the development of form.
          Turing described how tiny differences can grow when diffusion
          destabilizes an otherwise stable mixture. Our uniform starting state
          resists small differences. We give it a substantial push. Resemblance
          to a living tissue is a visual analogy.
        </p>
      </details>
      <details>
        <summary>Read the Gray–Scott equations</summary>
        <Code>
          {"∂U/∂t = Du ∇²U − UV² + F(1−U)\n∂V/∂t = Dv ∇²V + UV² − (F+k)V"}
        </Code>
        <p>
          ∂/∂t reads “rate of change over time.” The Laplacian
          (luh-PLAY-see-un), ∇², measures how a value differs from its
          surroundings. Du and Dv scale spreading. UV² consumes U and produces
          V. F supplies U and flushes V. k removes more V.
        </p>
        <p>
          Euler (OY-ler) stepping adds the estimated rate times a short time
          interval. Our interval and cell spacing both equal one in model units.
          Smaller intervals can change the result.
        </p>
      </details>
    </>
  );
}
function Source() {
  return (
    <>
      <h2>One cell, one invocation</h2>
      <p>Teaching example for diffusion alone</p>
      <Code>
        {
          "// All four neighbors contribute\nnext = u + du * (sumOfNeighbors - 4*u)"
        }
      </Code>
      <p>
        Actual WebGPU shader. Each group covers 8 × 8 cells. The index i counts
        across rows. The two components x and y of center are U and V. The
        remainder operator % wraps coordinates. The computer reads old and
        writes nextGrid, then swaps their roles.
      </p>
      <Code>{shader}</Code>
      <p>
        Actual CPU function. Each pair starts at p. Adding one selects V. The
        worker swaps src and dst after step returns. dt sets the time interval.
      </p>
      <Code>{model.slice(model.indexOf("// One explicit"))}</Code>
    </>
  );
}
function start() {
  try {
    if (location.hash) return { c: decode(location.hash) };
  } catch {
    return {
      c: recipe(),
      warning: "Invalid discovery link. Showing Labyrinths.",
    };
  }
  return {
    c: recipe(
      0,
      window.innerWidth < 600 || navigator.hardwareConcurrency <= 4 ? 144 : 192,
    ),
  };
}
function Position({ n, send }) {
  const [point, move] = useState([n / 2, n / 2]);
  return (
    <details>
      <summary>Position a pulse by keyboard</summary>
      <p>Coordinates begin at the lower left. Plane shows the whole grid.</p>
      {point.map((value, i) => (
        <label key={i}>
          {i ? "Vertical" : "Horizontal"} · {value}
          <input
            type="range"
            min="0"
            max={n - 1}
            value={value}
            onChange={(e) =>
              move(point.map((v, j) => (i === j ? +e.target.value : v)))
            }
          />
        </label>
      ))}
      <button onClick={() => send({ pulse: point })}>Add pulse here</button>
    </details>
  );
}
export default function Nature() {
  const [initial] = useState(start),
    [state, set] = useState({ c: { ...initial.c, t: 0 }, goal: initial.c.t }),
    [page, chapter] = useState(0),
    [note, say] = useState(initial.warning),
    [link, share] = useState(""),
    [file, offer] = useState(null);
  const canvas = useRef(),
    lab = useRef();
  useEffect(() => {
    lab.current = mount(canvas.current, initial.c, set);
    return () => lab.current.destroy();
  }, [initial]);
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.href);
    },
    [file],
  );
  const { c, playing, goal, engine, flat, message } = state;
  const [name, , , , , description] = presets[c.i],
    r = currentRates(c),
    waiting = !engine || goal > c.t;
  function edit(change) {
    const box = canvas.current.getBoundingClientRect();
    if (
      (change.play || change.one || change.reset || change.pulse) &&
      (box.bottom <= 0 || box.top >= window.innerHeight)
    )
      canvas.current.scrollIntoView({ block: "center" });
    say("");
    share("");
    lab.current.edit(change);
  }
  const patch = (p) => edit({ patch: p });
  const reset = (p = {}) =>
    edit({ reset: { ...c, initial: r, events: [], t: 0, ...p } });
  const pulse = () => edit({ pulse: [c.n / 2, c.n / 2] });
  function touch(e) {
    if (waiting || c.view === 2) return;
    const b = canvas.current.getBoundingClientRect(),
      x = (e.clientX - b.left) / b.width,
      y = 1 - (e.clientY - b.top) / b.height;
    if (!c.view && Math.hypot(x - 0.5, y - 0.5) > 0.4925) return;
    const cell = (v) => Math.max(0, Math.min(c.n - 1, Math.floor(v * c.n)));
    edit({ pulse: [cell(x), cell(y)] });
  }
  async function save(kind) {
    const url = location.origin + location.pathname + encode(c);
    try {
      if (kind === "link") {
        share(url);
        try {
          await navigator.clipboard.writeText(url);
          say("Discovery link copied.");
        } catch {
          say("Select and copy the link below.");
        }
        return;
      }
      const png = canvas.current.toDataURL();
      const blob =
        kind === "png"
          ? await (await fetch(png)).blob()
          : new Blob(
              [
                `<!doctype html><meta charset="utf-8"><title>Scientific Discovery Record · ${name}</title><body style="max-width:750px;margin:auto;padding:4%;font:18px/1.6 system-ui;color:#dbedef;background:#080c11"><small>PamelaJTerrell.com · Scientific Discovery Record · 002</small><h1>The Mathematics of Nature · ${name}</h1><img width="100%" alt="Field of V" src="${png}"><p>Gray–Scott · ${engine} · ${views[c.view]} / ${palettes[c.palette]} · ${c.angle}°</p><p>${c.n}² · ${c.seed} · seed 271828 · step ${c.t} · final F, k, Du, Dv = ${r.join(", ")}</p><p>V promotes its own production while consuming U. Both diffuse. The shading interprets V artistically. Explicit Euler, five-point stencil, periodic boundaries, Δt = Δx = 1. Replay can diverge with arithmetic and hardware.</p><a style="color:aquamarine" href="${url}">Replay in this lab</a><pre style="white-space:pre-wrap">${JSON.stringify(c, null, 2)}</pre>`,
              ],
              { type: "text/html" },
            );
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download =
        "Nature-" + name + "-" + c.t + (kind === "png" ? ".png" : ".html");
      offer({ href: a.href, download: a.download });
      a.click();
    } catch {
      say("Export unavailable. Try a smaller grid or save the link.");
    }
  }
  return (
    <article className="nature guide">
      <div className="natMark">
        <a href="/experiments#beyond-the-known">← Beyond the Known</a>　/　Experiment 002
      </div>
      <h1>
        The Mathematics <em>of Nature</em>
      </h1>
      <p className="natLead">How do two spreading colors find their way into stripes and spots?</p>
      <div
        className="instruments patterns"
        role="group"
        aria-label="Pattern presets"
      >
        {presets.map(([title], i) => (
          <button
            key={title}
            aria-pressed={i === c.i}
            onClick={() => reset(recipe(i, c.n))}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="labGrid">
        <div className="natStage">
          <div className="natMark">
            <span>Gray–Scott　/　{c.n}²</span>
            <span>
              {engine || "Preparing"} · {flat ? "2D" : "WebGL 2"}
            </span>
          </div>
          <div className={"specimen view" + c.view}>
            <canvas
              ref={canvas}
              width="1080"
              height="1080"
              role="img"
              aria-label={
                name + " study in " + palettes[c.palette] + ". " + description
              }
              onClick={touch}
            />
            {waiting && (
              <span>Computing {Math.floor((100 * c.t) / (goal || 1))}%</span>
            )}
          </div>
          <div className="natMark">
            <span>
              {views[c.view]}　/　{palettes[c.palette]}
            </span>
            <span>
              Step <b>{c.t}</b>
            </span>
          </div>
        </div>
        <div className="natDesk">
          <Chapters page={page} set={chapter} />
          {goal > c.t && <button onClick={() => reset()}>Cancel and return to seed</button>}
          {page === 0 && (
            <>
              <h2>{name}</h2>
              <p>
                {c.seed === "Uniform" && !c.events.some((e) => e.length === 3)
                  ? "A uniform field stays dark. Add a pulse to break its symmetry."
                  : description}
              </p>
              <p>
                Light traces the concentration of V. Choose{" "}
                <strong>From seed</strong> and press Play to see how it began.
              </p>
            </>
          )}
          {page === 2 && <Theory />}
          {page === 3 && <Source />}
          <fieldset disabled={waiting}>
            {page === 1 && (
              <>
                <h2>Change one quantity</h2>
                <p>
                  Rate edits pause the field. A new grid or seed starts at zero.
                  Larger grids cover more space.
                </p>
                {rates.map(([label, min, max, step], i) => (
                  <label key={label}>
                    {label} <span className="settingValue" aria-hidden="true">{r[i].toFixed(4)}</span>
                    <input
                      type="range"
                      {...{ min, max, step }}
                      value={r[i]}
                      onChange={(e) =>
                        edit({
                          rate: r.map((x, j) =>
                            i === j ? +e.target.value : x,
                          ),
                        })
                      }
                    />
                  </label>
                ))}
                <div className="instruments">
                  <label>
                    Seed{" "}
                    <select
                      value={c.seed}
                      onChange={(e) => reset({ seed: e.target.value })}
                    >
                      {seeds.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Grid{" "}
                    <select
                      value={c.n}
                      onChange={(e) => reset({ n: +e.target.value })}
                    >
                      {sizes.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <Position key={c.n} n={c.n} send={edit} />
                <label>
                  Steps per frame, up to {c.speed}
                  <input
                    type="range"
                    min="1"
                    max="32"
                    value={c.speed}
                    onChange={(e) => patch({ speed: +e.target.value })}
                  />
                </label>
              </>
            )}
            {page === 4 && (
              <>
                <h2>Can a spot survive?</h2>
                <p>
                  Start uniform. Play for a few seconds, then pause. Add a
                  center pulse. Predict what raising the removal rate would do.
                  Compare these two trials with the same starting patch.
                </p>
                <Code>
                  {
                    "// Teaching trials · feed fixed at 0.035\nkill = 0.055  // A\nkill = 0.070  // B"
                  }
                </Code>
                <div className="instruments">
                  <button onClick={() => reset({ seed: "Uniform" })}>
                    Uniform
                  </button>
                  {[0.055, 0.07].map((k, i) => (
                    <button
                      key={k}
                      onClick={() =>
                        reset({
                          seed: "Center",
                          initial: [0.035, k, 0.16, 0.08],
                          t: 800,
                        })
                      }
                    >
                      Trial {"AB"[i]} · 800 steps
                    </button>
                  ))}
                </div>
                <p>
                  Open Explore to change k and repeat from seed. Reset restores
                  the selected preset.
                </p>
              </>
            )}
            <div className="instruments">
              <button
                className="natPlay"
                disabled={c.t === maxStep}
                onClick={() => edit({ play: !playing })}
              >
                {playing ? "Pause" : "Play"}
              </button>
              <button
                disabled={playing || c.t === maxStep}
                onClick={() => edit({ one: true })}
              >
                Step
              </button>
              <button onClick={() => reset()}>From seed</button>
              <button onClick={() => reset(recipe(c.i, c.n))}>Reset</button>
            </div>
            <div className="instruments">
              {[views, palettes].map((list, i) => (
                <label key={i}>
                  {i ? "Color" : "View"}{" "}
                  <select
                    value={i ? c.palette : c.view}
                    onChange={(e) =>
                      patch({ [i ? "palette" : "view"]: +e.target.value })
                    }
                  >
                    {list.map((x, j) => (
                      <option
                        key={x}
                        disabled={!i && flat && j === 2}
                        value={j}
                      >
                        {x}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {c.view === 2 && (
              <label>
                Rotation · {c.angle}°
                <input
                  type="range"
                  min="-180"
                  max="180"
                  value={c.angle}
                  onChange={(e) => patch({ angle: +e.target.value })}
                />
              </label>
            )}
            <p>
              {c.view === 2
                ? "The flat field wraps around a rippled ring inspired by Possibility. Switch to Plane to place a pulse."
                : "Tap the field to add a local pulse. The field pauses so you can inspect the change."}
            </p>
            <button onClick={pulse}>Center pulse</button>
            <details>
              <summary>Preserve this discovery</summary>
              <p>
                Pause before saving. Links replay up to 48 edits on this lab
                build. Rounding can change the outcome. Save the image for an
                exact visual record.
              </p>
              <div className="instruments">
                {["PNG", "Record", "Link"].map((x) => (
                  <button
                    disabled={playing}
                    key={x}
                    onClick={() => save(x.toLowerCase())}
                  >
                    {x === "Link" ? "Copy link" : x}
                  </button>
                ))}
              </div>
              {link && (
                <input
                  aria-label="Discovery link"
                  value={link}
                  readOnly
                  onFocus={(e) => e.target.select()}
                />
              )}
              {file && <a {...file}>Download {file.download} again</a>}
            </details>
          </fieldset>
          <div role="status">{note || message}</div>
        </div>
      </div>
    </article>
  );
}
