import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useMemo,
} from "react";
import { Chapters, Code } from "../learning/Guide";
import { Source, Understand, notes, formula } from "./Lessons";
import {
  base,
  decode,
  encode,
  waves,
  links,
  names,
  titles,
  modeHz,
  ratio,
} from "./signal";
import { wav } from "./analysis";
import { paint, scope, trajectory } from "./paint";
import { openAudio } from "./audio";
import "../nature/nature.css";
import "./sound.css";

function load() {
  if (location.hash)
    try {
      return { c: decode(location.hash) };
    } catch {
      return {
        c: base(),
        warning: "Invalid discovery link. Showing Harmonic Echo.",
      };
    }
  return { c: base() };
}
function pitch(c) {
  if (c.id === 0)
    return c.a * c.f + " + " + (ratio(c) * c.f).toFixed(1) + " Hz";
  if (c.id === 2) return modeHz(c).toFixed(1) + " Hz";
  if (c.id === 4) return c.f + " + " + c.second + " Hz";
  return c.f + " Hz base";
}
const trials = [
  ["Unison", { a: 1, b: 1, phase: 0, space: 0, threads: 0 }],
  ["Circle", { a: 1, b: 1, phase: 90, space: 0, threads: 0 }],
  ["Open path", { irr: 1, space: 0, threads: 0 }],
  ["Pure", { wave: 0 }],
  ["Four beats/s", { wave: 4, rate: 4 }],
  ["Slow FM", { wave: 6, rate: 2 }],
  ["Single mode", { mix: 0 }],
  ["Turn symmetry", { mix: 100 }],
  ["Plate", { plate: 1 }],
  ["One sine", { terms: 1 }],
  ["Three terms", { terms: 3 }],
  ["Eight terms", { terms: 8 }],
  ["Reinforce", { phase: 0 }],
  ["Cancel", { phase: 180 }],
  ["Standing wave", { plane: 1 }],
  ["Chaos", { link: 0 }],
  ["Fourth axis", { link: 2 }],
  ["Contours", { link: 3 }],
];
export default function Sound() {
  const [initial] = useState(load),
    [c, set] = useState(initial.c),
    [page, tab] = useState(0);
  const [status, state] = useState("Silent"),
    [volume, level] = useState(12),
    [mute, muted] = useState(false),
    [animate, move] = useState(false),
    [note, say] = useState(initial.warning),
    [link, share] = useState(""),
    [file, offer] = useState(null);
  const canvas = useRef(),
    trace = useRef(),
    peak = useRef(),
    device = useRef(),
    stage = useRef();
  const id = c.id,
    live = status === "Playing",
    control = useMemo(
      () => trajectory(id === 5 ? c.link : -1, c.turn),
      [id, c.link, c.turn],
    );
  const history = useMemo(() => {
    const el = document.createElement("canvas");
    el.width = 1000;
    el.height = 100;
    return el;
  }, []);
  function stop(now = false) {
    device.current?.close(now);
    device.current = null;
    state("Silent");
    muted(false);
  }
  async function start() {
    if (device.current || document.hidden) return;
    let audio;
    try {
      state("Preparing");
      audio = openAudio(() => {
        if (device.current === audio) {
          stop(true);
          state("Unavailable");
          say("Audio processing interrupted. Try Listen again.");
        }
      });
      device.current = audio;
      await audio.start();
      if (device.current !== audio) return;
      if (audio.ctx.state !== "running") throw Error();
      audio.ctx.onstatechange = () => {
        if (device.current === audio && audio.ctx.state !== "running")
          stop(true);
      };
      state("Playing");
    } catch {
      if (audio && device.current !== audio) return;
      audio?.close(true);
      device.current = null;
      state("Unavailable");
      say("Live audio unavailable. Visual studies and WAV export still work.");
    }
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) {
        stop(true);
        move(false);
      }
    };
    const leave = () => {
      stop(true);
      move(false);
    };
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pause = () => move(false);
    media.addEventListener("change", pause);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", leave);
    return () => {
      media.removeEventListener("change", pause);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", leave);
      device.current?.close(true);
      device.current = null;
    };
  }, []);
  useEffect(() => {
    if (live) device.current?.send(c, control);
  }, [c, control, live]);
  useEffect(() => {
    if (live) device.current?.level(mute ? 0 : volume);
  }, [mute, volume, live]);
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file.href);
    },
    [file],
  );
  useLayoutEffect(() => {
    const el = canvas.current,
      chart = trace.current;
    const redraw = () => paint(el, c, control);
    redraw();
    let frame,
      last = 0,
      visible = false,
      time = 0;
    function analyse() {
      const hz = scope(
        chart,
        c,
        control,
        live ? device.current?.analyser : null,
        history,
      );
      peak.current.textContent = hz
        ? "Peak ≈ " + hz.toFixed(1) + " Hz"
        : "No measurable peak";
    }
    if (!live) {
      history.getContext("2d").clearRect(0, 0, 1000, 100);
      analyse();
    }
    function tick(t) {
      if (t - last > 48) {
        time += Math.min(100, t - last) / 1000;
        last = t;
        if (animate) paint(el, c, control, time, true);
        if (live) analyse();
      }
      frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible && (live || animate)) frame = requestAnimationFrame(tick);
    });
    observer.observe(stage.current);
    el.addEventListener("contextrestored", redraw);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      el.removeEventListener("contextrestored", redraw);
    };
  }, [c, control, live, animate, history]);
  function change(p) {
    set((old) => ({ ...old, ...p }));
    say("");
    share("");
  }
  function choose(i) {
    stop();
    move(false);
    change(base(i));
  }
  function slider(label, k, min = 0, max = 100) {
    return (
      <label key={k}>
        {label}
        <span className="settingValue" aria-hidden="true">{c[k]}</span>
        <input
          type="range"
          {...{ min, max }}
          value={c[k]}
          onChange={(e) => change({ [k]: +e.target.value })}
        />
      </label>
    );
  }
  function menu(label, k, options) {
    return (
      <label>
        {label}{" "}
        <select value={c[k]} onChange={(e) => change({ [k]: +e.target.value })}>
          {options.map((x, i) => (
            <option key={x} value={i}>
              {x}
            </option>
          ))}
        </select>
      </label>
    );
  }
  const odd = c.odd.map((x, i) => (
    <label key={i}>
      H{2 * i + 1} · {(2 * i + 1) * c.f} Hz <span className="settingValue" aria-hidden="true">{x}%</span>
      <input
        type="range"
        min="0"
        max="100"
        disabled={i >= c.terms}
        value={x}
        onChange={(e) =>
          change({ odd: c.odd.map((v, j) => (i === j ? +e.target.value : v)) })
        }
      />
    </label>
  ));
  async function save(kind) {
    const url = location.origin + location.pathname + encode(c);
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
      const sample =
        kind === "WAV" || kind === "Record"
          ? new Blob([wav(c, control)], { type: "audio/wav" })
          : null;
      let data = sample;
      if (kind === "PNG")
        data = await (await fetch(canvas.current.toDataURL())).blob();
      if (kind === "Record") {
        const art = canvas.current.toDataURL(),
          illustration = trace.current.toDataURL();
        const src = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(r.result);
          r.onerror = reject;
          r.readAsDataURL(sample);
        });
        data = new Blob(
          [
            `<!doctype html><html lang="en"><meta charset="utf-8"><title>Scientific Discovery Record · ${titles[id]}</title><body style="background:#06111b;color:#def6ef;max-width:760px;padding:4%;margin:auto;font:17px/1.6 system-ui">PamelaJTerrell.com · 004 · The Geometry of Sound<h1>${titles[id]}</h1><p>${names[id]} · ${pitch(c)} · ${id === 1 ? waves[c.wave] : id === 5 ? links[c.link] : ""}</p><img width="100%" alt="Signal artwork" src="${art}"><p>${notes[id]}</p><pre>${formula(c)}</pre><img width="100%" alt="Waveform and frequency spectrum" src="${illustration}"><p>15 ms · 0–10 kHz compressed axis · 4096 samples · Hann window</p><audio controls preload="none" src="${src}"></audio><p>4 seconds, mono 48 kHz, 16-bit, gain 0.08. Start with a low device volume. Live timing, sample rate and rendering can differ. The link requires this build.</p><a style="color:aquamarine" href="${url}">Replay silently</a><pre>${JSON.stringify(c, null, 2)}</pre></body></html>`,
          ],
          { type: "text/html" },
        );
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(data);
      a.download =
        titles[id] + "." + (kind === "Record" ? "html" : kind.toLowerCase());
      offer({ href: a.href, download: a.download });
      a.click();
    } catch {
      say("Could not prepare this file. Try Copy link.");
    }
  }
  return (
    <article className="nature guide soundLab">
      <div className="natMark">
        <a href="/experiments#beyond-the-known">← Beyond the Known</a>　/　Experiment 004
      </div>
      <h1>
        The Geometry <em>of Sound</em>
      </h1>
      <p className="natLead">
        What shape do two waves draw together? Start in silence or choose to listen.
      </p>
      <div className="instruments patterns">
        {names.map((name, i) => (
          <button key={name} aria-pressed={id === i} onClick={() => choose(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="soundBar">
        <button
          className="listen"
          disabled={live || status === "Preparing"}
          onClick={start}
        >
          Listen
        </button>
        <button
          disabled={!live}
          aria-pressed={mute}
          onClick={() => muted(!mute)}
        >
          {mute ? "Unmute" : "Mute"}
        </button>
        <button
          disabled={!live && status !== "Preparing"}
          onClick={() => stop()}
        >
          Stop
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
        <span role="status">
          {mute ? "Muted" : status}
          {live ? " · " + device.current?.ctx.sampleRate + " Hz" : ""}
        </span>
      </div>
      <div className="labGrid">
        <div ref={stage} className="natStage">
          <div className="natMark">
            <span>{names[id]}</span>
            <span>{pitch(c)}</span>
          </div>
          <canvas
            className="soundArt"
            ref={canvas}
            width="1200"
            height="1200"
            role="img"
            aria-label={titles[id] + ". " + notes[id]}
          />
          <div className="natMark">
            <span>{live ? "Live · pre-volume" : "Preview · 48 kHz"}</span>
            <span ref={peak} />
          </div>
          <canvas
            className="traces"
            width="1000"
            height="320"
            ref={trace}
            role="img"
            aria-label="Time waveform, amplitude spectrum and recent spectra. The strongest frequency is displayed above."
          />
          <div className="natMark">
            <span>15 ms　/　0–10 kHz</span>
            <span>FFT · 4096</span>
          </div>
        </div>
        <div className="natDesk">
          <Chapters page={page} set={tab} />
          {page === 0 && (
            <>
              <h2>{titles[id]}</h2>
              <p>{notes[id]}</p>
              <p className="caution">
                Start with low device volume. Digital limits cannot guarantee a
                safe listening level. Every study works silently.
              </p>
            </>
          )}
          {page === 2 && <Understand id={id} />}
          {page === 3 && <Source c={c} />}
          {page === 4 && (
            <>
              <h2>Change one rule</h2>
              <p>
                Each trial starts from this study’s defaults. Select Listen for
                live comparisons. Reset stops audio.
              </p>
              {trials.slice(3 * id, 3 * id + 3).map(([name, p]) => (
                <div key={name} className="trial">
                  <button
                    onClick={() => {
                      move(false);
                      change({ ...base(id), ...p });
                    }}
                  >
                    {name}
                  </button>
                  <Code>
                    {Object.entries(p)
                      .map(([k, v]) => k + " = " + v)
                      .join("\n")}
                  </Code>
                </div>
              ))}
            </>
          )}
          {page === 1 && <h2>Shape the signal</h2>}
          <div className="instruments">
            {id === 0 && (
              <>
                {menu("Drawing", "space", ["Plane", "Sculpture"])}
                {menu("Threads", "threads", ["Single", "Family"])}
                {menu("Ratio", "irr", ["Integers", "Irrational √2"])}
              </>
            )}
            {id === 1 && menu("Wave", "wave", waves)}
            {id === 2 &&
              menu("Surface", "plate", ["Fixed membrane", "Supported plate"])}
            {id === 4 &&
              menu("Sources", "plane", ["Circular", "Opposing planes"])}
            {id === 5 && menu("Mapping", "link", links)}
            <button onClick={() => choose(id)}>Reset</button>
          </div>
          {id !== 2 &&
            slider(
              id === 4 ? "Source A · Hz" : "Base frequency · Hz",
              "f",
              80,
              660,
            )}
          {id === 0 && (
            <>
              <div className="pair">
                {slider("Horizontal · a", "a", 1, 7)}
                {!c.irr && slider("Vertical · b", "b", 1, 7)}
              </div>
              {!!c.space && slider("View angle", "turn", -180, 180)}
            </>
          )}
          {id === 1 && (
            <p>
              Base period · {(1000 / c.f).toFixed(2)} ms. At 343 m/s, a wave at
              this frequency travels {(343 / c.f).toFixed(2)} m per cycle.
            </p>
          )}
          {id === 1 &&
            c.wave >= 4 &&
            slider(
              c.wave === 4 ? "Beat difference · Hz" : "Modulator · Hz",
              "rate",
              1,
              40,
            )}
          {id === 1 && c.wave >= 5 && slider("Modulation depth", "depth")}
          {id === 2 && (
            <>
              <div className="pair">
                {slider("Mode · m", "m", 1, 6)}
                {slider("Mode · n", "n", 1, 6)}
              </div>
              {slider("Swapped mode · %", "mix", -100, 100)}
              {slider("Grain settling steps", "grain", 0, 20)}
              {c.m === c.n && c.mix === -100 && (
                <p role="status">
                  The two shapes cancel everywhere. Change either mode.
                </p>
              )}
              <p>
                Both models use 60 Hz for mode (1,1). The frequency follows the
                mode. Settling changes only the image.
              </p>
            </>
          )}
          {id === 3 && (
            <>
              {slider("Odd partials", "terms", 1, 8)}
              <p>
                Each slider scales the ideal 1/k weight of its harmonic k. Set
                it to zero to remove that term.
              </p>
              <div className="pair">{odd}</div>
            </>
          )}
          {id === 4 && (
            <>
              {slider("Source B · Hz", "second", 80, 660)}
              {slider("B relative strength · %", "gain")}
              <p>Frequency difference · {Math.abs(c.f - c.second)} Hz</p>
              {!c.plane && (
                <div className="pair">
                  {["x", "y", "X", "Y"].map((k, i) =>
                    slider(
                      (i < 2 ? "A" : "B") + " · " + k.toLowerCase() + " %",
                      k,
                    ),
                  )}
                </div>
              )}
            </>
          )}
          {id === 5 && (
            <>
              {(c.link === 0 || c.link === 2) &&
                slider("Scan rate · cycles per 16 s", "rate", 1, 40)}
              {c.link === 2 && slider("YW rotation", "turn", -180, 180)}
              {c.link === 3 && slider("Harmonic", "a", 1, 7)}
              {c.link !== 1 && slider("Depth", "depth")}
              <p>
                {
                  [
                    "Lorenz x controls phase and radial distance.",
                    "Frequency sets feed F = " +
                      (0.025 + c.f * 0.00005).toFixed(5) +
                      " for 850 Gray–Scott steps.",
                    "The rotated torus coordinate w drives the phase and silhouette.",
                    "A second sine lights the original contours according to its harmonic number and phase.",
                  ][c.link]
                }
              </p>
            </>
          )}
          {id !== 2 &&
            !(id === 5 && (c.link === 0 || c.link === 2)) &&
            slider("Phase · degrees", "phase", 0, 360)}
          {slider("Signal amplitude · %", "amp")}
          {(id === 0 || id === 4) && (
            <>
              <button aria-pressed={animate} onClick={() => move(!animate)}>
                {animate
                  ? "Return to still"
                  : id === 0
                    ? "Sweep visual phase"
                    : "Slow wave motion"}
              </button>
              <p>
                {id === 0
                  ? "The sweep varies the drawing alone. Return to still to see the exact phase."
                  : "Visual time runs at 1/220 speed. The tone runs in real time."}
              </p>
            </>
          )}
          <details>
            <summary>Preserve this discovery</summary>
            <p>
              Stop listening and return to still for a file. WAV and Record
              contain four seconds at a fixed low gain, independent of listening
              volume. Start playback with low device volume. Links reopen
              silently on this build.
            </p>
            <div className="instruments">
              {["PNG", "WAV", "Record", "Copy link"].map((k) => (
                <button
                  key={k}
                  disabled={
                    k !== "Copy link" &&
                    (live || animate || status === "Preparing")
                  }
                  onClick={() => save(k)}
                >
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
