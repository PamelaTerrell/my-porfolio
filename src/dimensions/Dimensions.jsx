import React, {
  useState,
  useMemo,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { Code, Chapters } from "../learning/Guide";
import { planes, cells } from "./geometry";
import {
  objects,
  titles,
  stages,
  colors,
  modes,
  defaults,
  build,
  draw,
  encode,
  decode,
} from "./scene";
import math from "./geometry.ts?raw";
import art from "./scene.js?raw";
import "../nature/nature.css";
import "./space.css";
const notes = [
  "Five equally spaced points. Every point connects to the other four. Try highlighting just one.",
  "Follow a corner of this 8-cell. Four edges meet there. A smaller cube inside a larger one is one possible shadow.",
  "Each axis contributes two opposite points. Each point connects to every point except its opposite.",
  "Twenty-four octahedra meet in a form that is its own dual. Exchanging cells and vertices preserves its type.",
  "Each point comes from the center of a tetrahedron in the 600-cell, scaled to unit distance from the origin.",
  "Look for triangles. Twelve edges leave each vertex. Select a vertex in Explore to separate its neighbors from the lattice.",
  "Two circles in perpendicular planes give each point four coordinates. The luminous threads follow winding paths on that surface.",
  "Start with one location. Make a copy in a new direction and join corresponding corners. Repeat once per dimension.",
  "Imagine a thin scanner passing through a tesseract. Only the intersection with the scanner appears. These interior points need not lie on the unit hypersphere, so this study omits stereographic projection.",
];
function Help() {
  return (
    <>
      <h2>Reading a shadow</h2>
      <p>
        A coordinate tells you how far along one direction to go. A map uses
        two. Add height for three. A fourth independent direction, w, is a
        mathematical extension. Here w measures space. Time simply controls the
        animation.
      </p>
      <svg
        viewBox="0 0 300 86"
        width="100%"
        role="img"
        aria-label="One point becomes a segment, then a square and then a cube"
      >
        <g stroke="#8ae4d9" fill="none" strokeWidth="1.5">
          <circle cx="12" cy="43" r="3" fill="#8ae4d9" />
          <path d="M45 43h39 M116 22h42v42h-42z M208 28h42v42h-42z M225 12h42v42h-42z M208 28l17 -16 M250 28l17 -16 M250 70l17 -16 M208 70l17 -16" />
        </g>
      </svg>
      <p>
        Try Build dimensions above. The tesseract (TESS-uh-rakt) is what comes
        after the cube. A polytope (POL-ee-tohp) is a shape bounded by flat
        pieces. In four dimensions its boundary pieces are three-dimensional
        cells.
      </p>
      <details>
        <summary>Vectors, matrices and turning</summary>
        <p>
          A vector is a list of directed amounts, like a route two steps east
          and one north. A matrix is a table of mixing instructions. Each row
          makes one new coordinate by multiplying and adding.
        </p>
        <Code>{"x′ = cos(θ) x − sin(θ) w\nw′ = sin(θ) x + cos(θ) w"}</Code>
        <p>
          θ (THAY-tuh) is an angle. At 90°, cosine is zero and sine is one. A
          unit step along x becomes a unit step along w. The y and z values stay
          fixed.
        </p>
        <p>
          Choose two letters for a plane. Three coordinates give three pairs.
          Four give six. XY and ZW can turn independently at once. Rotations
          sharing an axis generally depend on order. This lab always applies XY,
          XZ, XW, YZ, YW, ZW in sequence.
        </p>
      </details>
      <details>
        <summary>Projection or section?</summary>
        <p>
          A shadow compresses information. Orthographic projection drops w.
          Perspective scales the remaining coordinates by d/(d − w). A larger
          eye distance d flattens the difference between near and far.
        </p>
        <p>
          Stereographic (stair-ee-oh-GRAF-ik) projection sends points on the
          unit hypersphere from a pole onto a plane of three dimensions. The
          scale is 1/(1 − w). Close to the pole the image can grow beyond the
          frame. Samples near infinity are omitted. Straight lines join
          projected vertices.
        </p>
        <p>
          A section keeps only points at a chosen w. The resulting solid is
          displayed by its edges. The camera turns the projected result before
          dropping depth for the screen.
        </p>
      </details>
      <details>
        <summary>Symmetry and the Clifford torus</summary>
        <p>
          A symmetry moves an object onto itself. Permuting the four coordinates
          or reversing any signs preserves a centered tesseract. There are 24 ×
          16 such operations, including reflections.
        </p>
        <p>
          The Clifford torus (TOR-us) pairs two angles u and v. Each circle has
          radius 1/√2. The sum of the four squared coordinates is one, so every
          point lies on the unit hypersphere.
        </p>
      </details>
    </>
  );
}
function Source() {
  return (
    <>
      <h2>From numbers to light</h2>
      <p>Teaching example · change a single angle in Experiment.</p>
      <Code>
        {
          "// Rotate x toward w by a quarter turn\nconst nextX = -w\nconst nextW = x"
        }
      </Code>
      <p>
        Actual TypeScript. cube uses one binary digit per direction. A set bit
        selects the positive side. nearest compares squared distances. The
        smallest distance identifies an edge for these regular shapes.
      </p>
      <Code>{math.slice(0, math.indexOf("// Compose"))}</Code>
      <details>
        <summary>Actual rotation, projection and slicing</summary>
        <p>
          rows begins as the identity, which leaves points alone. Each pair i, j
          selects two rows to mix. Multiplying degrees by π/180 gives radians.
          transform takes each row’s dot product with p. For sections, u and v
          measure signed distances of edge endpoints from the cut.
        </p>
        <Code>{math.slice(math.indexOf("// Compose"))}</Code>
      </details>
      <details>
        <summary>Actual JavaScript drawing pipeline</summary>
        <p>
          build samples two angles per thread. The optional field supplies V
          from Experiment 002. screen applies the camera after projection.
          lineTo joins samples, and lighter adds colors at overlaps. Brightness
          is artistic.
        </p>
        <Code>{art.slice(art.indexOf("let ink"))}</Code>
      </details>
    </>
  );
}
function load() {
  if (location.hash)
    try {
      return { c: decode(location.hash) };
    } catch {
      return {
        c: defaults(),
        error: "Invalid geometry link. Showing the Clifford torus.",
      };
    }
  return { c: defaults() };
}
export default function Dimensions() {
  const [initial] = useState(load),
    [c, set] = useState(initial.c),
    [page, tab] = useState(0),
    [play, run] = useState(false),
    [counts, count] = useState([0, 0]),
    [note, say] = useState(initial.error),
    [link, show] = useState(""),
    [file, offer] = useState(null);
  const ref = useRef(),
    drag = useRef(),
    id = c.id;
  const shape = useMemo(
    () => build(id, c.stage, c.pattern, play),
    [id, c.stage, c.pattern, play],
  );
  useLayoutEffect(() => {
    const el = ref.current;
    const n = play ? 800 : 1440;
    if (el.width !== n) el.width = el.height = n;
    const values = draw(el, c, shape);
    count((old) =>
      old[0] === values[0] && old[1] === values[1] ? old : values,
    );
  }, [c, shape, play]);
  useEffect(() => {
    const el = ref.current,
      restore = () => set((x) => ({ ...x })),
      motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => run(false);
    motion.addEventListener("change", stop);
    el.addEventListener("contextrestored", restore);
    return () => {
      motion.removeEventListener("change", stop);
      el.removeEventListener("contextrestored", restore);
    };
  }, []);
  useEffect(() => {
    if (!play) return;
    let frame,
      last,
      visible = false;
    function tick(t) {
      if (last !== undefined) {
        const dt = Math.min(t - last, 80) / 1000;
        set((x) => ({
          ...x,
          angles: x.angles.map((v, i) =>
            i === x.plane ? ((v + 180 + x.speed * dt) % 360) - 180 : v,
          ),
        }));
      }
      last = t;
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = undefined;
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    observer.observe(ref.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [play]);
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.href);
    },
    [file],
  );
  const structure =
    id === 6
      ? counts[0] + " threads"
      : counts[0] +
        (counts[0] === 1 ? " vertex · " : " vertices · ") +
        counts[1] +
        (counts[1] === 1 ? " edge" : " edges");
  function change(p) {
    set((x) => ({ ...x, ...p }));
    say("");
    show("");
  }
  function choose(i) {
    run(false);
    change(defaults(i));
  }
  function range(label, key, min, max, step = 1, index) {
    const value = index == null ? c[key] : c.angles[index];
    return (
      <label key={label}>
        {label}
        <span className="settingValue" aria-hidden="true">{+value.toFixed(2)}</span>
        <input
          type="range"
          {...{ min, max, step, value }}
          onChange={(e) => {
            const v = +e.target.value;
            run(false);
            change({
              [key]:
                index == null
                  ? v
                  : c.angles.map((a, i) => (i === index ? v : a)),
            });
          }}
        />
      </label>
    );
  }
  function menu(label, key, options) {
    return (
      <label>
        {label}{" "}
        <select
          value={c[key]}
          onChange={(e) => change({ [key]: +e.target.value })}
        >
          {options.map((v, i) => (
            <option value={i} key={v}>
              {v}
            </option>
          ))}
        </select>
      </label>
    );
  }
  async function save(kind) {
    const url = location.origin + location.pathname + encode(c);
    try {
      if (kind === "Copy link") {
        show(url);
        try {
          await navigator.clipboard.writeText(url);
          say("Discovery link copied.");
        } catch {
          say("Select and copy the link below.");
        }
        return;
      }
      const png = ref.current.toDataURL();
      const blob =
        kind === "PNG"
          ? await (await fetch(png)).blob()
          : new Blob(
              [
                `<!doctype html><html lang="en"><meta charset="utf-8"><title>Scientific Discovery Record · ${titles[id]}</title><body style="max-width:780px;margin:auto;padding:4%;background:#050c14;color:#d0f4ee;font:17px/1.6 system-ui">PamelaJTerrell.com · 003 · Beyond Three Dimensions<h1>${titles[id]}</h1><img width="100%" src="${png}" alt="Mathematical artwork"><p>${objects[id]} · ${id === 7 ? stages[c.stage] + " · " + c.stage : 4} dimensions · ${structure} · ${cells[id] || notes[id]}</p><p>${modes[c.mode]} · ${colors[c.color]} · ${id === 6 && c.pattern ? "Gray–Scott intensity" : "Additive light"} · artistic interpretation of mathematical coordinates.</p><p>Angles in degrees, ordered ${planes.join(", ")}. Replay requires this build. Rasterization can vary.</p><a style="color:aquamarine" href="${url}">Replay</a><pre>${JSON.stringify(c, null, 2)}</pre></body></html>`,
              ],
              { type: "text/html" },
            );
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = titles[id] + (kind === "PNG" ? ".png" : ".html");
      offer({ href: a.href, download: a.download });
      a.click();
    } catch {
      say("Download failed. Try Copy link.");
    }
  }
  return (
    <article className="nature guide spaceLab">
      <div className="natMark">
        <a href="/experiments#beyond-the-known">← Beyond the Known</a>　/　Experiment 003
      </div>
      <h1>
        Beyond Three <em>Dimensions</em>
      </h1>
      <p className="natLead">What would the shadow of a four-dimensional shape look like?</p>
      <div className="instruments patterns">
        {[7, 0, 1, 2, 3, 4, 5, 6, 8].map((i) => (
          <button key={i} aria-pressed={id === i} onClick={() => choose(i)}>
            {objects[i]}
          </button>
        ))}
      </div>
      <div className="labGrid">
        <div className="natStage">
          <div className="natMark">
            <span>{objects[id]}</span>
            <span>{modes[c.mode]}</span>
          </div>
          <canvas
            ref={ref}
            role="img"
            aria-label={titles[id] + ". " + notes[id] + " " + structure}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = [e.clientX, e.clientY, c.yaw, c.pitch];
            }}
            onLostPointerCapture={() => (drag.current = null)}
            onPointerMove={(e) => {
              if (!drag.current) return;
              const [x, y, a, b] = drag.current;
              change({
                yaw: Math.max(-180, Math.min(180, a + (e.clientX - x) / 2)),
                pitch: Math.max(-90, Math.min(90, b + (e.clientY - y) / 2)),
              });
            }}
          />
          <div className="natMark">
            <span>{structure}</span>
            <span>
              {planes[c.plane]}　{c.angles[c.plane].toFixed(1)}°
            </span>
          </div>
        </div>
        <div className="natDesk">
          <Chapters page={page} set={tab} />
          {page === 0 && (
            <>
              <h2>{titles[id]}</h2>
              <p>{notes[id]}</p>
              {cells[id] && (
                <p>
                  {cells[id]} · {id === 1 ? "8-cell · " : ""}regular convex
                  polytope
                </p>
              )}
            </>
          )}
          {id === 7 && (
            <>
              <h3>
                {c.stage}D · {stages[c.stage]}
              </h3>
              <div className="instruments">
                {stages.map((s, i) => (
                  <button
                    key={s}
                    aria-pressed={c.stage === i}
                    onClick={() => change({ stage: i, mark: 0 })}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <p>
                {
                  [
                    "One position. No direction to move.",
                    "A second point along x creates length.",
                    "Moving along y adds width.",
                    "Moving along z adds depth.",
                    "The fourth direction w gives two cubes joined by eight edges. Perspective makes one appear smaller.",
                  ][c.stage]
                }
              </p>
            </>
          )}
          {id === 8 && (
            <>
              {range("Section · w", "level", -1, 1, 0.01)}
              <p>
                {counts[0]
                  ? "Change the cut to watch corners appear and disappear."
                  : "The scanner is outside the shape. Move toward zero."}
              </p>
            </>
          )}
          {page === 2 && <Help />}
          {page === 3 && <Source />}
          {page === 1 && (
            <>
              <h2>Six planes</h2>
              <p>
                Each angle mixes two coordinates before projection. XW turns the
                first direction toward the fourth. Sliders pause motion.
              </p>
              <div className="angleGrid">
                {planes.map((s, i) =>
                  range(s + " · degrees", "angles", -180, 180, 1, i),
                )}
              </div>
              {range("Degrees per second", "speed", 1, 60)}
              {range("Opacity · %", "opacity", 10, 100)}
              {range(
                id === 6
                  ? "Highlight thread · 0 clears"
                  : "Highlight vertex · 0 clears",
                "mark",
                0,
                id === 6 ? 168 : Math.max(1, counts[0]),
              )}
            </>
          )}
          {page === 4 && (
            <>
              <h2>Where did x go?</h2>
              <p>
                Choosing a trial switches to Build dimensions. These trials
                place a segment along x and use an orthographic shadow. At 90°
                both ends lie along w and their shadows coincide. Change the
                angle to bring them back.
              </p>
              <Code>
                {"// Teaching example in degrees\nangles = [0, 0, 90, 0, 0, 0]"}
              </Code>
              <div className="instruments">
                {[0, 45, 90].map((v) => (
                  <button
                    key={v}
                    onClick={() => {
                      run(false);
                      change({
                        ...defaults(7),
                        stage: 1,
                        yaw: 0,
                        pitch: 0,
                        mode: 0,
                        angles: [0, 0, v, 0, 0, 0],
                      });
                    }}
                  >
                    XW = {v}°
                  </button>
                ))}
              </div>
              {range("XW · degrees", "angles", -180, 180, 1, 2)}
            </>
          )}
          <div className="instruments">
            <button
              className="natPlay"
              onClick={() => {
                say("");
                show("");
                if (!play && ref.current.getBoundingClientRect().bottom < 120)
                  ref.current.scrollIntoView({ block: "center" });
                run(!play);
              }}
            >
              {play ? "Pause" : "Play"}
            </button>
            {menu("Turn", "plane", planes)}
            <button onClick={() => choose(id)}>Reset</button>
          </div>
          <div className="instruments">
            {menu("Projection", "mode", id === 8 ? modes.slice(0, 2) : modes)}
            {menu("Light", "color", colors)}
          </div>
          {c.mode === 1 && range("Eye distance", "d", 1.2, 6, 0.1)}
          {c.mode === 2 && (
            <p>
              Near the pole, points leave the frame. Zoom out to reveal more. We
              join projected samples with straight lines.
            </p>
          )}
          {id === 6 && (
            <button
              aria-pressed={!!c.pattern}
              onClick={() => change({ pattern: 1 - c.pattern })}
            >
              Gray–Scott light
            </button>
          )}
          {id === 6 && !!c.pattern && (
            <p>
              A frozen 64 × 64 field from Experiment 002 controls thread
              brightness. The torus geometry stays unchanged.
            </p>
          )}
          <details open={page === 1}>
            <summary>3D camera · drag the artwork</summary>
            <p>This changes your view after the four-dimensional rotation.</p>
            {range("Yaw", "yaw", -180, 180)}
            {range("Pitch", "pitch", -90, 90)}
            {range("Zoom · %", "zoom", 20, 180)}
          </details>
          <details>
            <summary>Preserve this discovery</summary>
            <p>
              Pause to save full detail. Links require this local build. Pixel
              rendering may vary.
            </p>
            <div className="instruments">
              {["PNG", "Record", "Copy link"].map((k) => (
                <button key={k} disabled={play} onClick={() => save(k)}>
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
          <div role="status">{note}</div>
        </div>
      </div>
    </article>
  );
}
