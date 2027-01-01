import React, { useEffect, useRef, useState } from "react";
import "./entrance.css";

const works = [
  [
    "The Architecture of Chaos",
    "architecture-of-chaos",
    "Follow a single path as it loops between the two wings of the Lorenz attractor.",
  ],
  [
    "The Mathematics of Nature",
    "mathematics-of-nature",
    "Trace a Gray–Scott pattern in relief. How do two diffusing chemicals form a maze?",
  ],
  [
    "Beyond Three Dimensions",
    "beyond-three-dimensions",
    "Follow the circles of a Clifford torus as its four-dimensional geometry unfolds in three dimensions.",
  ],
  [
    "The Geometry of Sound",
    "geometry-of-sound",
    "Trace a 3∶2 rhythm with your eyes. A shift in timing draws each new thread.",
  ],
  [
    "The Emergence of Life",
    "emergence-of-life",
    "Follow Particle Life trails wrapped around a ring. How do local forces shape a crowd?",
  ],
  [
    "The Shape of Light",
    "shape-of-light",
    "One source, two arcs. Depth traces changing alignment. At the center, a point of light becomes a ring.",
  ],
];
const link = (i) => "/experiments/" + works[i][1];

export default function Entrance() {
  const [index, select] = useState(0);
  const [moving, play] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, fail] = useState(false);
  const host = useRef(null);
  const art = useRef(null);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    play(!media.matches);
    const stop = () => play(false);
    media.addEventListener("change", stop);
    let disposed = false;
    if (!window.IntersectionObserver || !window.ResizeObserver) {
      fail(true);
      return () => media.removeEventListener("change", stop);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./sculpture")
          .then(({ mount }) => {
            if (disposed) return;
            art.current = mount(host.current);
            setReady(true);
          })
          .catch(() => {
            if (!disposed) fail(true);
          });
      },
      { rootMargin: "200px" },
    );
    observer.observe(host.current);
    return () => {
      disposed = true;
      media.removeEventListener("change", stop);
      observer.disconnect();
      art.current?.dispose();
    };
  }, []);
  useEffect(() => {
    art.current?.update(index, moving);
  }, [index, moving, ready]);

  return (
    <section className="known" aria-labelledby="beyond-the-known">
      <div className="knownScene">
        <div className="knownIntro">
          <small>Scientific collection</small>
          <h2 id="beyond-the-known" tabIndex={-1}>
            Beyond
            <br />
            <em>the Known</em>
          </h2>
        </div>
        <div className="knownSky" ref={host} aria-hidden="true">
          {failed && index === 5 ? (
            <svg viewBox="0 0 400 360" width="100%" height="100%">
              <circle
                cx="200"
                cy="180"
                r="110"
                fill="none"
                stroke="#9ee9df"
                strokeWidth="8"
              />
              <circle cx="200" cy="180" r="103" fill="none" stroke="#e4c69b" />
            </svg>
          ) : (
            failed && (
              <img
                alt=""
                src={
                  index === 4
                    ? "/life-exhibition.jpg"
                    : "/images/beyond/" + works[index][1] + ".jpg"
                }
              />
            )
          )}
        </div>
        <div className="knownPicker">
          <div className="knownControls">
            <button
              aria-label="Previous artwork"
              onClick={() => select((index + works.length - 1) % works.length)}
            >
              ←
            </button>
            <span aria-hidden="true">
              0{index + 1} / 0{works.length}
            </span>
            <button
              aria-label="Next artwork"
              onClick={() => select((index + 1) % works.length)}
            >
              →
            </button>
            {ready && (
              <button
                className="knownPlay"
                aria-label={moving ? "Pause sculpture" : "Play sculpture"}
                onClick={() => play(!moving)}
              >
                {moving ? "Pause" : "Play"}
              </button>
            )}
          </div>
          <div className="knownLabel" aria-live="polite" aria-atomic="true">
            <a href={link(index)}>
              {works[index][0]} <span aria-hidden="true">↗</span>
            </a>
            <p>{works[index][2]}</p>
          </div>
        </div>
      </div>
      <nav
        className="knownWorks"
        style={{ "--count": works.length }}
        aria-label="Beyond the Known"
      >
        {works.map(([title, slug], i) => (
          <a
            key={slug}
            href={link(i)}
            onFocus={() => select(i)}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") select(i);
            }}
            aria-current={i === index ? "true" : undefined}
            className={i === index ? "lit" : ""}
          >
            <span>00{i + 1}</span>
            {title}
          </a>
        ))}
      </nav>
    </section>
  );
}
