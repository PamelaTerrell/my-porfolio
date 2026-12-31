import React from "react";
import { Code } from "../learning/Guide";
import grid from "./grid.js?raw";
import motion from "./motion.js?raw";
import ecology from "./ecology.js?raw";
import model from "./model.js?raw";
import painter from "./paint.ts?raw";
import shader from "./life.wgsl?raw";
import worker from "./worker.js?raw";
export const notes = [
  "Eight neighbors decide what happens to a square. A glider crosses the board even though each square stays put. Gold marks cells that have persisted for seven updates.",
  "Each agent responds to nearby motion. Color groups headings into three sectors. Follow a single trail through a turn and compare it with the direction of the flock.",
  "Every site holds a shade between zero and one. A ring of neighbors determines which regions grow and which fade. Look for change even when the total hardly moves.",
  "Three colors follow nine local relationships. A particle can approach another that moves away from it. Close neighbors always repel.",
  "Each step replaces the population. The ridges show successive trait distributions, newest in front. Below, compare selected offspring in aqua with a neutral lineage in gold.",
  "Two groups compete for blue resource patches. Aqua agents search nearby. Gold agents range farther at higher cost. A dot holds energy. Its arc shows the inherited trait.",
];
const lessons = [
  [
    "Cellular automaton (aw-TOM-uh-ton)",
    "Imagine a tiled floor. Every tile checks its eight surrounding tiles, including diagonals. All decisions use the same old floor. A new floor appears at once.",
    "Under the default Life rule, a live tile stays on with two or three live neighbors. Exactly three turns on an empty tile. A glider returns to its orientation one square diagonally away after four steps. No instruction moves it.",
    "aliveNext = count === 3 || (alive && count === 2)",
    "a holds the old grid. b receives the next one. The offsets u and v skip the center. Modulo wraps opposite edges.",
  ],
  [
    "Decentralized movement",
    "Imagine walking with a crowd. Keep some space, match nearby movement and stay near the group. A computational agent is a record with position and velocity, updated by a rule.",
    "Acceleration changes velocity. Velocity changes position. Alignment measures the length of the mean unit heading. Opposite groups can cancel. Nearby counts describe the initial positions at step zero and the neighborhood used for the last update thereafter.",
    "velocity += alignment * (nearbyMean - velocity)",
    "Six entries hold x, y, z and three velocity components. head and next index nearby buckets. near selects the shortest wrapped offset. cap limits the length of the velocity.",
  ],
  [
    "Convolution (kon-vuh-LOO-shun)",
    "Look through a ring rather than at a single neighbor. Average the shades in that ring. The kernel is a list of weights saying which places matter most.",
    "With environmental loss set to zero, let u be that weighted average. Growth peaks when u equals μ (mu). σ (sigma) sets the width. Each new shade is clipped to [0, 1]. This discrete Lenia-inspired rule can also collapse to black.",
    "growth = 2 * Math.exp(-0.5 * ((u - mu) / sigma) ** 2) - 1",
    "taps stores offsets and normalized weights. b accumulates the neighborhood sum. dt sets the time increment. Float32 rounds the intermediate values.",
  ],
  [
    "An interaction matrix",
    "Read across one row to see how a color responds to the three columns. A matrix is a rectangular table of numbers. Changing one entry can change the shape of the whole group.",
    "Inside 22% of the reach, the force is repulsive. Farther out, the signed entry multiplies a triangular envelope. Damping removes a fraction of velocity each step. Asymmetric responses can inject motion. Nearby counts use initial positions at step zero and the inputs to the last update thereafter.",
    "velocity = velocity * (1 - loss) + force",
    "i and j point to two particle records. The row belongs to i. The column belongs to j. push accumulates force vectors before the position is updated.",
  ],
  [
    "Inheritance and selection",
    "Each point has one number called a trait. A child usually copies it. A mutation changes the copy. Parents closer to the chosen target get more chances to contribute.",
    "Fitness here is a programmed weight. Selection samples parents with replacement. The comparison uses equal weights, the same starting traits and an independent random stream. Resource slots set the next generation size. Drift can change either group.",
    "child = parent + (mutates ? offset : 0)",
    "weights stores cumulative chances. pick locates one parent. inherit clips the result to [0, 1]. The recorded gap is the mean absolute distance from the target.",
  ],
  [
    "A computational ecosystem",
    "Think of a shared pantry. Each visitor can consume a limited amount before the next visitor arrives. A feedback loop occurs when more agents deplete supplies, making later reproduction harder.",
    "Agents sample five sites with replacement in a local square. The best noisy score determines where to eat. Energy pays a cost each step. At six units an agent can split its energy with a copy. Diversity is Shannon entropy over two labels. One bit means equal numbers.",
    "energy += food * efficiency - cost",
    "map controls replenishment. Old agents are shuffled before eating. keep contains survivors and offspring. gen counts descent along a lineage. A ceiling of 900 is imposed.",
  ],
];
export function Guide({ id, source, benchmark, result }) {
  const [title, plain, math, example, explain] = lessons[id];
  if (source)
    return (
      <>
        <h2>Inside the rule</h2>
        <p>Simplified teaching fragment</p>
        <Code>{example}</Code>
        <p>{explain}</p>
        {[
          [
            id === 4 || id === 5
              ? "Selection and resources"
              : id === 0 || id === 2
                ? "Grid updates"
                : "Motion and neighbors",
            [grid, motion, grid, motion, ecology, ecology][id],
          ],
          ["Measurements and integration", model],
          ["Worker and replay", worker],
          ["TypeScript drawing", painter],
          ...(id === 0 ? [["WebGPU comparison kernel", shader]] : []),
        ].map(([name, src]) => (
          <details key={name}>
            <summary>{name}</summary>
            <Code>{src}</Code>
          </details>
        ))}
        {id === 0 && (
          <>
            <p>
              Compare 64 generations on a copy. The GPU uses two buffers. The
              timed CPU path also updates cell age. This leaves the original
              field unchanged.
            </p>
            <button onClick={benchmark}>Compare CPU and WebGPU</button>
            <p role="status">{result}</p>
          </>
        )}
      </>
    );
  return (
    <>
      <h2>{title}</h2>
      <p>{plain}</p>
      <svg
        width="100%"
        viewBox="0 0 310 90"
        role="img"
        aria-label="A local neighborhood feeds an update rule, which produces a new state"
      >
        {Array.from({ length: 9 }, (_, i) => (
          <circle
            key={i}
            cx={20 + (i % 3) * 21}
            cy={20 + Math.floor(i / 3) * 21}
            r="7"
            fill={i === 4 ? "#ffcb96" : "#6ce7dd"}
          />
        ))}
        <path
          stroke="#8ae4d9"
          fill="none"
          d="M82 41H110l-6 -6m6 6l-6 6 M182 41H215l-6 -6m6 6l-6 6"
        />
        <g fontSize="14" fill="white">
          <text x="128" y="46">
            Rule
          </text>
          <text x="224" y="46">
            Next state
          </text>
        </g>
      </svg>
      <details>
        <summary>Follow the calculation</summary>
        <p>{math}</p>
        <Code>{example}</Code>
      </details>
      <details>
        <summary>What does “life” mean here?</summary>
        <p>
          Artificial life studies properties associated with living systems
          through constructed models. Emergence describes a larger pattern that
          follows from smaller interactions. Self-organization means the pattern
          forms without an instruction specifying its final layout. None of
          these displays establishes biological life, awareness or intention.
        </p>
      </details>
    </>
  );
}
