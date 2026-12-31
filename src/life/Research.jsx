import React, { useEffect } from "react";
import { names, modelVersion, recipe, encode } from "./config";
import { pairLink } from "./pairs";
import observations from "../../research/life/trials.json?url";
import baseline from "../../research/life/baseline.json?url";
import archive from "../../research/life/release/methods.zip?url";

const studies = [
  [
    "Each square reads eight neighbors at the same instant. Under Conway’s Life rule, three neighbors turn a square on. Two keep a lit square on.",
    "72 random grids, 64 × 64, with 28% initial fill. At step 60 wrapped Life averaged 10.63% live cells. With permanent survival it averaged 68.06%. Eight pattern runs also tested exact recurrence. A wrapped glider repeated at 256. A wrapped gun did not repeat within that window.",
    [
      [
        "Martin Gardner introducing John Conway’s Life, 1970",
        "https://www.ibiblio.org/lifepatterns/october1970.html",
      ],
    ],
  ],
  [
    "Alignment is the length of the average unit velocity. A value near zero can hide two tightly coordinated groups moving in opposite directions.",
    "36 runs of 420 agents with circulation and the obstacle disabled. Matching at 100 increased global alignment at step 120 in 11 of 12 pairs. Seed 31415 reversed the result. The mean at 48 slightly exceeded the mean at 100.",
    [
      [
        "Craig Reynolds · Flocks, Herds, and Schools, 1987",
        "https://www.red3d.com/cwr/papers/1987/boids.html",
      ],
    ],
  ],
  [
    "For local weighted mean u, growth is 2 exp(−½((u − μ)/σ)²) − 1. Each update adds the time increment times net growth, then clips to [0, 1]. This is a discrete Lenia-inspired field.",
    "Six island fields at time 4. Against the 0.01 reference, average absolute cell error fell from 0.2275 at 0.10 to 0.0806 at 0.02. Four uniform runs showed the coarse pulse disappearing with refinement. Two of 20 additional field settings collapsed. Finite persistence cannot establish a stable organism.",
    [["Bert Wang-Chak Chan · Lenia, 2018", "https://arxiv.org/abs/1812.05433"]],
  ],
  [
    "The response of color i to color j is a signed coefficient. The reverse coefficient may differ. The inner 22% of the reach repels. Friction and speed limits affect the motion.",
    "36 trials of 420 particles. Reversing blue’s response to jade increased average occupied boxes from 71.75 to 80 out of 100 at step 120. In three pairs coverage did not increase. A box count depends on scale and cannot count individual clusters.",
    [
      ["Jeffrey Ventrella · Clusters", "https://ventrella.com/Clusters/"],
      [
        "Tom Mohr · Particle Life and its origins",
        "https://particle-life.com/about/project.html",
      ],
    ],
  ],
  [
    "Each generation samples parents with replacement. Weight depends on distance from a fixed target, 0.76. A mutation adds a bounded offset. This simplified trait model draws on the population genetics of drift.",
    "48 runs, 200 traits and 30 generations. At 10% mutation, selection at 80% reduced the mean absolute target gap from 0.3180 to 0.0454 across the seed panel. Neutral populations drifted even with mutation disabled. The target is programmed.",
    [
      [
        "Sewall Wright · Evolution in Mendelian Populations, 1931",
        "https://doi.org/10.1093/genetics/16.2.97",
      ],
    ],
  ],
  [
    "Genesis is a custom resource model. Energy changes with intake, efficiency and cost. Diversity is −Σ p log₂ p over two search types. A Gray–Scott field or Lorenz motion can shape food supply.",
    "48 early trials. With mutation at 12%, the step-35 cut reduced population by an average 7.42 at step 60. Even undisturbed populations failed to regain their initial level by 240. This prompted the longer baseline test below.",
    [
      [
        "Claude Shannon · A Mathematical Theory of Communication, 1948",
        "https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf",
      ],
      [
        "J. E. Pearson · Complex Patterns in a Simple System, 1993",
        "https://doi.org/10.1126/science.261.5118.189",
      ],
      [
        "Edward Lorenz · Deterministic Nonperiodic Flow, 1963",
        "https://journals.ametsoc.org/doi/10.1175/1520-0469%281963%29020%3C0130%3ADNF%3E2.0.CO%3B2",
      ],
    ],
  ],
];
export default function Research() {
  useEffect(() => {
    document.title = "Research · The Emergence of Life | Pamela J. Terrell";
  }, []);
  return (
    <article className="nature guide lifeResearch">
      <a href={location.pathname}>← The Emergence of Life</a>
      <h1>
        Research <em>notes</em>
      </h1>
      <p className="natLead">What can one image tell us about a system?</p>
      <p>
        These are computational experiments with invented worlds. Each pair
        starts from the same state. The reference panel uses 12 fixed seeds,
        with six for the island comparison. A seed is a number that lets us
        recreate the starting choices.
      </p>
      <p>
        The first series contains 296 runs. A later Genesis study adds 12 pairs.
        Results describe these implementations. Color, projection and sound are
        artistic mappings. None of the studies demonstrates biological life or
        intention.
      </p>
      <div className="researchFiles">
        <a href="#lab">Open the laboratory →</a>
        <a href={archive} download="life-methods-v1.zip">
          Methods and source · ZIP
        </a>
        <a href={observations} download="trials.json">
          296 runs · JSON
        </a>
        <a href={baseline} download="baseline.json">
          12 baseline pairs · JSON
        </a>
      </div>
      {studies.map(([method, result, refs], i) => (
        <details key={i}>
          <summary>
            0{i + 1}　{names[i]}
          </summary>
          <h2>Model</h2>
          <p>{method}</p>
          <h2>Observations and limits</h2>
          <p>{result}</p>
          <p>
            <a href={pairLink(i, 31415, 2, 0)}>Compare the pair</a>　
            <a href={"#source-" + (i + 1)}>Explore the code</a>
          </p>
          <h2>Foundations</h2>
          {refs.map(([name, url]) => (
            <p key={url}>
              <a href={url}>{name} ↗</a>
            </p>
          ))}
        </details>
      ))}
      <section>
        <div className="lifeKicker">Genesis　/　A second test</div>
        <h2>When is a population settled?</h2>
        <p>
          We waited 1,200 steps before removing 75% of the food. For population
          and food separately, we compared three consecutive 100-step averages.
          A range within 5% of their mean counted as locally steady. Nine of
          twelve seeds passed both screens. All twelve stayed in the analysis.
        </p>
        <p>
          Compared with matched controls, the disturbed populations averaged
          7.425 fewer agents over the first 50 updates and 0.73 more over the
          last 100 of 500. The final differences ranged from −2.75 to +4.64. A
          small average can hide very different paths. This screen cannot
          establish equilibrium or lasting recovery.
        </p>
        <a
          href={encode({ ...recipe(5), t: 1250, events: [[1200, "shock", 1]] })}
        >
          Inspect the delayed cut · seed 31415 →
        </a>
      </section>
      <details>
        <summary>Reproduce the evidence · model v{modelVersion}</summary>
        <p>
          Unzip the methods archive. From its root, use Node 22.17.1. Run each
          script separately and compare the generated files with the archived
          JSON. Different engines can accumulate rounding differences. The
          scripts require no third-party packages.
        </p>
        <pre tabIndex={0}>
          {
            "node research/life/trials.mjs > repeat.json\nnode research/life/baseline.mjs > repeat-baseline.json\nnode research/life/summarize.mjs"
          }
        </pre>
        <p>
          Discovery records store the model version, starting parameters, seed,
          step and edits. Paired links store the study, seed, condition and
          shared step. Legacy links use model 1. An unsupported version stops
          replay. The saved PNG remains a visual record.
        </p>
      </details>
    </article>
  );
}
