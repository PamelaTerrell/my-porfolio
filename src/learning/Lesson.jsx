import React, { useMemo, useState } from "react";
import { section } from "../sculpture/Emergence";
import { generate } from "../sculpture/geometry";
import curves from "../sculpture/geometry.js?raw";
import loft from "../sculpture/Emergence.jsx?raw";
import { systems, advance, project } from "../chaos/systems.mjs";
import orbits from "../chaos/systems.mjs?raw";
import compute from "../chaos/flow.wgsl?raw";
import { Chapters, Code } from "./Guide";

const drawings = [
  [
    "Emergence",
    "Find the bright rim. Can you follow a single thread back to its start?",
    "A cubic Bézier (BEZ-ee-ay) curve has two ends and two steering points. Imagine stretching a thread from the start toward the first handle, then arriving from the direction of the second. Three such bends close each outline.",
    "i selects one of 192 contours. u divides its index by 191. The sine correction makes t advance slowly near the rims. x and y begin the path, curl shifts handles, M moves and C draws cubic spans.",
    "M 0 60 C 20 0 80 0 100 60",
    "section",
  ],
  [
    "Convergence",
    "Look at the neck between the two fans. How many lines does it take to suggest a surface?",
    "An ellipse (ih-LIPS) is a circle stretched along an axis. Sine and cosine locate a point on the circle. Multiplying them by different lengths stretches the circle before rotation.",
    "side chooses the fan. t moves through 86 ellipses. tilt is an angle in radians. The last two expressions rotate x and y and shift their center.",
    "x = 80 * cos(a)\ny = 40 * sin(a)",
    "convergence",
  ],
  [
    "Continuum",
    "Follow a loop through a crossing. When does it return to its starting point?",
    "A trefoil (TREE-foyl) is a three-lobed knot. Think of winding thread around a doughnut. The thread circles the hole twice as it winds around the tube three times.",
    "a goes from zero to 2π. b marks the turn around the tube. t shifts the starting angle and tube radius. r is the distance from the central axis. sin(b) contributes projected height.",
    "r = 175 + 46 * cos(3*a)\nx = r * sin(2*a)",
    "continuum",
  ],
  [
    "Possibility",
    "Count the crests along the edge. Compare an inner ring with an outer ring.",
    "A saddle rises along one axis and falls along the other. A harmonic (har-MON-ik) adds a repeating wave. Five cycles fit around each ring.",
    "t chooses a ring. r increases outward. x² − y² creates the saddle. t² amplifies the wave toward the rim. The final pair projects height h onto the page.",
    "h = (x*x - y*y)/420 + 51*sin(5*a)",
    "possibility",
  ],
];
function trace(s, v) {
  let point = s.seed;
  const samples = [];
  for (let i = 0; i < s.burn + 600; i++) {
    point = advance(s, point, v);
    if (!point.every(Number.isFinite)) return null;
    if (i >= s.burn) {
      const [x, , z] = project(s, point);
      samples.push([340 + x * 255, 355 - z * 255]);
    }
  }
  return samples;
}
export default function Lesson({ index, id, v }) {
  const [page, set] = useState(0),
    s = systems[id],
    d = drawings[index];
  const initial = s ? v : 0,
    [value, update] = useState(initial);
  const lines = useMemo(
    () =>
      s
        ? trace(s, value)
        : index
          ? generate(index)
          : Array.from({ length: 192 }, (_, i) => section(i)),
    [s, value, index],
  );
  const [min, max, step] = s ? s.range : [0, lines.length - 1, 1];
  const actual = s
    ? orbits
        .slice(
          orbits.indexOf("field:", orbits.indexOf('name: "' + s.name + '"')),
        )
        .split("\n  },")[0] +
      "\n" +
      orbits.slice(
        orbits.indexOf("export function advance"),
        orbits.indexOf("export function start"),
      )
    : index
      ? curves.slice(0, curves.indexOf("// Two facing")) +
        curves.slice(curves.indexOf("function " + d[5])).split("\n}")[0] +
        "\n}"
      : loft.slice(loft.indexOf("// Preserve"), loft.indexOf("const bands"));
  const label = s ? s.parameter : "Contour index";
  const draw = (line, i) =>
    index ? <polyline key={i} points={line} /> : <path key={i} d={line} />;
  return (
    <div className="guide">
      <Chapters page={page} set={set} />
      <h3>{s ? s.name : d[0]}</h3>
      {page === 0 && <p>{s ? s.explore : d[1]}</p>}
      {page === 2 && (
        <>
          <p>
            {s
              ? s.step
                ? "An attractor (uh-TRAK-ter) is a set that nearby trajectories approach. A dot over a letter means its rate of change. Follow many small steps to see where one starting point travels."
                : "A map takes a point and gives the next position directly. The subscript n counts jumps."
              : d[2]}
          </p>
          {s && <Code>{s.equations.join("\n")}</Code>}
          <p>{s ? s.definitions : d[3]}</p>
        </>
      )}
      {page === 3 && (
        <>
          <p>Simplified example</p>
          <Code>
            {s
              ? s.step
                ? "next = x + h * slope // Euler estimate"
                : "nextX = Math.sin(a*y)"
              : d[4]}
          </Code>
          <p>
            {s
              ? s.step
                ? "Actual CPU rule. p is position and v is the chosen parameter. field gives a slope. advance samples four slopes across h and averages them with extra weight on the middle two."
                : "Actual CPU map. With h zero, advance returns field immediately. The old pair supplies both inputs."
              : d[3]}
          </p>
          {index > 0 && (
            <p>
              line samples the curve at equally spaced fractions u and joins its
              points. tau is one full turn.
            </p>
          )}
          <Code>{actual}</Code>
          {s && (
            <details>
              <summary>Actual GPU calculation</summary>
              <p>
                Each invocation follows its own path. k represents the selected
                parameter.
              </p>
              <Code>{compute}</Code>
            </details>
          )}
        </>
      )}
      {page !== 0 && page !== 3 && (
        <>
          <p>
            {s
              ? "One path projected onto the x and z axes. " + s.tryIt
              : "The pale contours provide context. Move the bright contour to see how its neighbors differ."}
          </p>
          {lines ? (
            <svg
              viewBox="0 0 680 710"
              role="img"
              aria-label={label + " " + value + " study"}
              fill="none"
              stroke="#91f9e0"
              strokeWidth="4"
            >
              {s ? (
                s.step ? (
                  <polyline points={lines.join(" ")} />
                ) : (
                  lines.map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r="1" />
                  ))
                )
              ) : (
                <>
                  <g opacity=".24" strokeWidth="2">
                    {lines.map((l, i) => i % 6 === 0 && draw(l, i))}
                  </g>
                  {draw(lines[value], value)}
                </>
              )}
            </svg>
          ) : (
            <p role="alert">Path exceeded numerical range. Reset the study.</p>
          )}
          {page === 4 && (
            <>
              <p>
                Choose a line to change this drawing. The original work stays
                intact.
              </p>
              <div className="instruments">
                {[min, max].map((x) => (
                  <button key={x} onClick={() => update(x)}>
                    <code>
                      {s ? "v" : "i"} = {x}
                    </code>
                  </button>
                ))}
              </div>
            </>
          )}
          <label>
            {label} · {value}
            <input
              type="range"
              {...{ min, max, step }}
              value={value}
              onChange={(e) => update(+e.target.value)}
            />
          </label>
          <button onClick={() => update(initial)}>Reset study</button>
        </>
      )}
    </div>
  );
}
