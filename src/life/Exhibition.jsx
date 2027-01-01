import React, { useEffect, useRef, useState } from "react";
import { getPageMetadata } from "../data/pageMetadata.mjs";
import { recipe, encode, maxTicks } from "./config";
import { comparison, pairs, pairLink } from "./pairs";
import { paint } from "./paint";
import cover from "./symbiosis.webp";
import Constellation from "./Constellation";
import "./exhibition.css";

const works = [
  [
    "Afterimage",
    "Watch the dark islands shrink. A square lights up when exactly three neighbors are lit. Here, once a square lights up, it stays on. Gold marks lights that have stayed on for at least seven steps.",
    "Gold and turquoise squares surrounding pockets of darkness.",
  ],
  [
    "Common Flight",
    "Pick one arrow. It can sense only the arrows nearby. As each one turns to follow its neighbors, separate flocks form. Can two flocks agree inside their groups and travel in opposite directions?",
    "Small clusters of arrows following one another across a dark field.",
  ],
  [
    "Two Clocks",
    "Each point takes a reading from a ring around it. Depending on that reading, the point brightens or fades. A shorter pause between readings can change the whole picture.",
    "Pale islands and broken blue filaments in a continuous field.",
  ],
  [
    "Pursuit",
    "The jade dots move toward blue. Blue moves away. Follow a streak of light to see how a simple mismatch can keep a group moving.",
    "Blue, jade and amber particles gathering into knots with luminous trails.",
  ],
  [
    "The Narrowing",
    "Each ridge represents a generation. A point near the chosen target has a better chance of being copied. Follow the peaks from back to front. The gold bars show what happens without that advantage.",
    "Layered blue and green ridges concentrating to the right of center.",
  ],
  [
    "After the Cut",
    "Three quarters of the food disappeared after step 35. The dots carry stored energy. At first, the two worlds had the same number of dots. Can a single picture tell you which world lost food?",
    "Aqua and gold agents foraging across blue patches of food.",
  ],
];
const paths = [
  [
    "Experience",
    "#experience-1",
    "Start here. Watch six patterns come to life.",
  ],
  [
    "Investigate",
    pairLink(0, 31415, 2, 0),
    "Make a prediction. Watch two worlds unfold.",
  ],
  ["Research", "#research", "Explore the evidence, methods and code."],
];
export default function Exhibition({ index }) {
  const home = index === null;
  const [cfg] = useState(() =>
    home
      ? { ...recipe(3), t: 96, view: 2 }
      : comparison(index, index === 1 ? 392071 : 31415, 2, pairs[index].end)[1],
  );
  // The cover is a capture of this exact seed, step and projection.
  // Visitors can read or leave the page without starting a simulation.
  const [started, setStarted] = useState(!home);
  const [time, setTime] = useState(null),
    [playing, play] = useState(false),
    [failed, fail] = useState(false);
  const canvas = useRef(),
    worker = useRef(),
    visible = useRef(true),
    touring = useRef(false);
  const [title, copy, alt] = home
    ? [
        "Symbiosis",
        "",
        "Three colors of particles tracing a luminous ring. Positions are mapped onto a projected Clifford torus.",
      ]
    : works[index];
  useEffect(() => {
    document.title = home
      ? getPageMetadata("/experiments/emergence-of-life").title
      : title + " · The Emergence of Life | Pamela J. Terrell";
    if (!started) return;
    let w, observer;
    const stop = () => play(false);
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    try {
      if (!window.Worker || !canvas.current.getContext("2d")) throw Error();
      w = new Worker(new URL("./worker.js", import.meta.url), {
        type: "module",
      });
      worker.current = w;
      w.onmessage = ({ data }) => {
        if (w !== worker.current || !canvas.current || data.progress !== undefined) return;
        paint(canvas.current, data, cfg.view, false);
        setTime(data.t);
        if (data.t >= maxTicks[cfg.id] || (!home && data.t === cfg.t)) {
          touring.current = false;
          stop();
        }
      };
      w.onerror = () => {
        stop();
        fail(true);
      };
      w.postMessage({ init: cfg });
      if (window.IntersectionObserver) {
        observer = new IntersectionObserver(([e]) => {
          visible.current = e.isIntersecting;
          if (!e.isIntersecting) stop();
        });
        observer.observe(canvas.current);
      }
      document.addEventListener("visibilitychange", stop);
      media?.addEventListener("change", stop);
    } catch {
      fail(true);
    }
    return () => {
      worker.current = null;
      w?.terminate();
      observer?.disconnect();
      media?.removeEventListener("change", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [cfg, title, home, started]);
  useEffect(() => {
    if (!playing || time === null || failed) return;
    const timer = setTimeout(
      () => {
        if (!visible.current || document.hidden) {
          play(false);
          return;
        }
        const event = cfg.events.find(([at]) => at === time);
        worker.current.postMessage({ steps: 1, event: event?.slice(1) });
      },
      cfg.id === 4 ? 260 : 72,
    );
    return () => clearTimeout(timer);
  }, [playing, time, failed, cfg]);
  let action = home ? "Play" : touring.current ? "Resume" : "Watch from start";
  if (playing) action = "Pause";
  if (time === maxTicks[cfg.id]) action = "Restore print";
  if (started && time === null) action = "Drawing…";
  const icon =
    action === "Pause"
      ? "Ⅱ"
      : ["Play", "Watch from start"].includes(action)
        ? "▷"
        : "";
  const art = (
    <figure className="livePrint">
      <canvas
        style={
          home && time === null
            ? { backgroundImage: "url(" + cover + ")", backgroundSize: "cover" }
            : undefined
        }
        ref={canvas}
        width="1200"
        height="1200"
        role="img"
        aria-label={alt}
      />
      <figcaption>
        {failed ? (
          <span role="status">
            Live drawing unavailable. <a href="#research">Read the findings</a>
          </span>
        ) : (
          <>
            <button
              aria-disabled={started && time === null}
              onClick={() => {
                if (!started) {
                  setStarted(true);
                  play(true);
                  return;
                }
                if (time === null) return;
                if (!home && !touring.current) {
                  touring.current = true;
                  setTime(null);
                  worker.current.postMessage({
                    init: { ...cfg, t: 0, events: [] },
                  });
                  play(true);
                  return;
                }
                if (time === maxTicks[cfg.id]) {
                  worker.current.postMessage({ init: cfg });
                  setTime(null);
                  return;
                }
                if (!playing && !visible.current)
                  canvas.current.scrollIntoView({
                    block: "center",
                    behavior: "instant",
                  });
                play(!playing);
              }}
            >
              {icon && <span aria-hidden="true">{icon}　</span>}
              {action}
            </button>
            <span>
              {home
                ? "Symbiosis　/　Particle trails"
                : "Seed " + cfg.seed + "　/　Step " + (time ?? "…")}
            </span>
          </>
        )}
      </figcaption>
    </figure>
  );
  return (
    <article className="exhibition guide">
      {home ? (
        <>
          <section className="lifeCover">
            <div className="coverTitle">
              <a className="lifeKicker" href="/experiments#beyond-the-known">
                Beyond the Known　/　005
              </a>
              <h1>
                The Emergence <br />
                <em>of Life</em>
              </h1>
              <p>How can tiny points of light move as if they were alive?</p>
            </div>
            {art}
          </section>
          <nav aria-label="Explore the exhibition" className="lifePaths">
            {paths.map(([name, href, desc], i) => (
              <a key={name} href={href}>
                <span>0{i + 1}</span>
                <strong>{name} ↗</strong>
                <small>{desc}</small>
              </a>
            ))}
          </nav>
          <p className="lifeCredit">
            An exhibition of computational art by Pamela J. Terrell
          </p>
          <aside className="lifeThanks" aria-label="A personal thank-you">
            <Constellation />
            <div>
              <span className="lifeKicker">A personal thank-you</span>
              <h2>For <em>dogs and cats.</em></h2>
              <blockquote>
                <p>
                  When I needed help with a colony of very sick cats,{" "}
                  <a href="https://bestfriends.org/">Best Friends Animal Society</a>{" "}
                  was the only organization that came to my aid. I’m grateful.
                </p>
                <p>— Pamela J. Terrell</p>
              </blockquote>
              <p className="lifeInvitation">
                If you’d like to help, here are three ways to get involved with Best Friends.
              </p>
              <div className="lifeGiving">
                <a href="https://bestfriends.org/foster">Foster a pet</a>
                <a href="https://bestfriends.org/volunteer">Volunteer</a>
                <a href="https://bestfriends.org/donate">Donate</a>
              </div>
            </div>
          </aside>
        </>
      ) : (
        <>
          <a href={location.pathname}>← The Emergence of Life</a>
          <section className="lifePrint">
            {art}
            <div>
              <div className="lifeKicker">
                Experience　/　0{index + 1} of 06
              </div>
              <h1>{title}</h1>
              {!failed && (
                <p className="tourCue">
                  Watch from the beginning or take your time with the still
                  image.
                </p>
              )}
              <p>{copy}</p>
              <p>
                <a href={pairLink(index, cfg.seed, 2, 0)}>
                  Compare two worlds →
                </a>
              </p>
              <p>
                <a
                  href={encode({
                    ...cfg,
                    t: time ?? cfg.t,
                    events: cfg.events.filter(([t]) => t < (time ?? cfg.t)),
                  })}
                >
                  Inspect this frame in the lab ↗
                </a>
              </p>
              <div className="tourNext">
                {index > 0 && <a href={"#experience-" + index}>← Previous</a>}
                <a
                  href={
                    index === 5 ? "#research" : "#experience-" + (index + 2)
                  }
                >
                  {index === 5 ? "Read the research" : works[index + 1][0]} →
                </a>
              </div>
            </div>
          </section>
          <nav aria-label="Six compositions" className="lifeShelf">
            {works.map(([name], i) => (
              <a
                key={name}
                aria-current={index === i ? "page" : undefined}
                href={"#experience-" + (i + 1)}
              >
                {name}
              </a>
            ))}
          </nav>
        </>
      )}
    </article>
  );
}
