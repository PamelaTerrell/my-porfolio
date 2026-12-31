# The Conditions of Life
## Experiment 005 · Paired computational studies

[Data](trials.json) · [Run protocol](trials.mjs) · [Summary calculations](summarize.mjs) · [Interactive conditions](../../src/life/pairs.js) · [Earlier observations](Research.md)

The question behind each pair is what changes when one condition changes. The most useful result was a disagreement. At seed 31415 the flock with stronger local matching ended with **less** global agreement. At seed 392071 it ended with much more. You can reproduce both outcomes in the second chapter.

### Reproduce locally

Run from the repository root with Node 22.17.1. The first two commands generate a separate copy and check it against the stored run. The third summarizes the stored data. Node may print a module-type warning on stderr.

```sh
node research/life/trials.mjs > /private/tmp/conditions-replication.json
cmp research/life/trials.json /private/tmp/conditions-replication.json
node research/life/summarize.mjs
npm run dev
```

On the local origin open `/experiments/emergence-of-life#conditions=0.31415.2.0`. The four numbers are study index, shared seed, B option and comparison step. Choose a prediction before starting. Change B to match A as a control. Step or play both worlds, then pause to inspect either in the full laboratory. **Copy replay** preserves the comparison at that instant. The prediction stays private to the current view. The laboratory handles PNG, WAV, HTML records and individual replay links.

### Design and limits

Each stochastic condition starts a fresh generator for each of the same 12 distinct seeds. The island convergence panel uses the first six. Both arms begin with identical initial states. Deterministic patterns need only one run per setting. Independent restarts do not guarantee statistical independence of pseudorandom sequences. Within pairs the streams are intentionally coupled and can diverge as events change the number of draws. The 12 numbers are a fixed exploratory panel. No population inference, significance test or biological validation is intended.

| Panel | Values |
| --- | --- |
| First six | 31415, 6281, 172903, 850662, 392071, 564712 |
| Remaining six | 93055, 769318, 467291, 236884, 909142, 685621 |

Unspecified parameters follow [model defaults](../../src/life/config.js). Summary values are arithmetic means across seeds, with equal weight per run. Paired ranges are the smallest and largest observed within-seed differences. They are not confidence intervals. The [raw file](trials.json) includes the individual outcomes, unsuccessful conditions and the tested comparison options. The intermediate selection setting 40% and earlier shock at 15 are interactive extensions outside the reference panel.

### 01 · Order from simplicity

**Cellular Genesis.** A simultaneous 64 × 64 binary grid was initialized at 28% random fill. For each seed, three rules were crossed with two boundaries, giving 72 runs. At step 60 the live fractions were as follows.

| Rule | Dead exterior | Wrap | Wrapped grids identical at 60 and 62 |
| --- | ---: | ---: | ---: |
| Life | 0.10590 | 0.10626 | 0/12 |
| HighLife | 0.13381 | 0.13973 | 0/12 |
| Life without death | 0.69073 | 0.68058 | 12/12 |

Wrap changed Life coverage in both directions, from −0.0220 to +0.0271. Permanent survival produced a stationary grid by 60 in every run tested. Because live sites cannot turn off, equality two updates apart implies no additions between those updates. High occupancy is not itself evidence of greater complexity.

Eight additional runs compared exact binary grids through step 256 for a block, blinker, glider and Gosper gun at both boundaries. The block repeated every step and the blinker every two. A wrapped glider returned to its starting grid after 256 updates. Against a dead exterior it ended in a four-cell still life from step 123. The bounded gun entered a 60-step whole-grid cycle at 93. No whole-grid recurrence was found for the wrapped gun in this window. The gun core's 30-step repetition is a different measurement. Relative motion and global persistence can disagree.

### 02 · Collective behavior

**Boids.** 36 runs of 420 agents in two dimensions, obstacle and circulation disabled, 7% sensing radius, separation 60 and cohesion 42. At step 120 the length of the mean unit heading was measured alongside speed and the number of occupied boxes in a fixed 10 × 10 partition.

| Matching | Alignment | Mean speed × 1,000 | Occupied boxes |
| --- | ---: | ---: | ---: |
| 0 | 0.04343 | 3.307 | 56.67 |
| 48 | 0.12562 | 0.821 | 44.75 |
| 100 | 0.12306 | 0.679 | 43.83 |

The strongest setting increased alignment relative to zero in 11 of 12 pairs, by −0.0131 to +0.2278. The intermediate mean exceeded the strongest mean. Local matching can slow movement and form clusters with different headings. Global alignment alone misses that structure. Seed 392071 was deliberately selected for its large contrast, 0.0808 versus 0.3086. Seed 31415 gave 0.0516 versus 0.0384.

### 03 · Persistence

**Lenia-inspired field.** Compare the same six 80 × 80 island fields at model times 2 and 4. Use a normalized ring kernel of radius 6, center 0.15, width 0.024, no loss and clipped explicit updates. Compare individual sites at time 4 against the same seed with increment 0.01.

| Increment | Updates to time 4 | Mean at 2 | Mean at 4 | Mean absolute site difference at 4 |
| --- | ---: | ---: | ---: | ---: |
| 0.10 | 40 | 0.12457 | 0.17916 | 0.22749 |
| 0.05 | 80 | 0.13473 | 0.18597 | 0.17008 |
| 0.02 | 200 | 0.13875 | 0.18867 | 0.08063 |
| 0.01 | 400 | 0.13994 | 0.18953 | reference |

All 24 island runs retained at least 1,675 sites above 0.1 at time 4. This measures finite persistence. It does not identify a self-maintaining organism or establish long-term stability. Mean values approached one another faster than local shapes. The finest run is a numerical reference, with spatial resolution and Float32 arithmetic fixed. A continuum limit has not been established.

Four uniform controls produced successive means of 0.15040 → 0.25037, 0.16144 → 0.20070, 0.17826 → 0.17826 and 0.17826 → 0.17826 in the table's order. The coarse pulse disappeared with refinement. A separate 20-condition visual search at seed 31415, increment 0.05 and step 120 crossed centers 0.10, 0.12, 0.15, 0.18, 0.21 with widths 0.018, 0.024, 0.032, 0.040. Two fields collapsed completely at width 0.018 and centers 0.18 and 0.21. The lab includes both a surviving filament preset and an extinction example.

### 04 · Competition and cooperation

**Particle Life.** 36 runs of 420 agents in two dimensions, 10% reach, 12% velocity loss and force scale 46. Rows respond to columns in jade, blue, gold order. The baseline rows were [38, 90, −60], [90, 45, −60] and [−60, −60, 40]. Only the first entry of the blue row changed. The common repulsive core still acts within 22% of reach. Symmetry refers to the response coefficients. Damping, the velocity cap and discrete updates limit physical interpretation.

| Blue response to jade | Occupied boxes at 120 | Speed × 1,000 | Mean neighbors used in last update |
| --- | ---: | ---: | ---: |
| +90 | 71.75 | 0.191 | 13.389 |
| 0 | 70.58 | 0.345 | 14.318 |
| −90 | 80.00 | 1.917 | 15.098 |

All conditions began with 98.25 occupied boxes on average. Uneven occupancy emerged without a prescribed cluster layout. Strong asymmetry produced greater coverage than reciprocity in nine pairs, with differences from −1 to +17. It also produced a higher mean neighbor count. Dense local groups can occupy a wider region. Neither measure counts discrete clusters, and the partition is scale dependent. A zero outer response did not yield a clear intermediate coverage result. There is no inference of intention or actual cooperation.

### 05 · Adaptation

**Evolution.** 48 trials, each with 200 initial traits and 30 generations. Selection pressure 0 or 80% was crossed with mutation probability 0 or 10%. Offspring sample parents with replacement. Fitness favors 0.76. Mutations add a uniform offset in [−0.12, 0.12] before clipping. Spread is the within-run population standard deviation. Gap is average absolute distance to the target.

| Pressure | Mutation | Mean trait | Spread | Gap |
| --- | --- | ---: | ---: | ---: |
| 0 | 0 | 0.4952 | 0.2662 | 0.3205 |
| 0 | 10% | 0.4972 | 0.2780 | 0.3180 |
| 80% | 0 | 0.7650 | 0.0313 | 0.0283 |
| 80% | 10% | 0.7633 | 0.0577 | 0.0454 |

At 10% mutation, selection reduced the gap in all 12 pairs by 0.126 to 0.415. Mutation widened the selected distribution and increased the final gap on average. Neutral runs with no mutation still changed their mean by 0.0753 on average in absolute terms, despite a group mean near 0.5. A small pooled shift can conceal drift. The prescribed target determines the favorable traits. These results do not imply that changing environments always favor lower mutation.

### 06 · Emergence

**Genesis.** 48 trials, each with 164 initial agents, patterned resources, replenishment 42, cost 40, target 0.63. At each mutation setting, two copies ran identically through step 35. One then lost 75% of available food immediately before update 36. Other rules stayed fixed through step 240. Recovery means returning to at least the step-35 population after first falling below it. The trough is the minimum during steps 36–240. Founder novelty is the fraction of final agents whose exact stored trait is absent from that run's initial population. It is a proxy for inherited change, not a count of mutations.

| Mutation | Cut | Before | Trough | At 60 | At 100 | At 240 | Mean maximum descent | Founder novelty |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | No | 171.42 | 60.08 | 93.33 | 61.17 | 92.92 | 2.75 | 0% |
| 0 | Yes | 171.42 | 60.50 | 87.08 | 61.50 | 89.58 | 2.58 | 0% |
| 12% | No | 171.42 | 60.58 | 94.00 | 61.92 | 92.08 | 2.83 | 8.32% |
| 12% | Yes | 171.42 | 61.25 | 86.58 | 61.67 | 90.58 | 2.92 | 5.41% |

The step-60 deficit at 12% mutation ranged from 3 to 12 agents, averaging 7.42. At 100 the average deficit was 0.25, even though seed 31415 had reversed the ordering. At zero mutation, two disturbed populations exceeded their controls at 60. No population went extinct and none met the return criterion. The control decline points to a transient initial population, making this a poor baseline for claiming resilience. The next study should vary the shock time after measuring a longer undisturbed baseline. Extending the observation window matters as much as adding seeds.

### Reading the six paired prints

The compositions are intentionally selected illustrations. Choose **Open the selected pair** in each chapter. The seed changes to the listed value. Restart to watch the same picture accumulate. The two traces share a zero baseline and a vertical maximum computed from both runs so far. Their horizontal extent is the full comparison horizon. A solid aqua line identifies A and a dashed gold line identifies B. The largest gap uses the first time the maximum absolute difference appears. Numeric readouts use unrounded underlying values.

| Frame | Seed | Moment | Look for |
| --- | ---: | ---: | --- |
| [Afterimage](conditions/pair-0.jpg) | 31415 | 60 | Permanent occupation around dark islands |
| [Common flight](conditions/view-1440.jpg) | 392071 | 120 | Locally aligned groups with opposing headings |
| [Two clocks](conditions/pair-2.jpg) | 31415 | time 4 | Related means and displaced edges |
| [Pursuit](conditions/pair-3.jpg) | 31415 | 120 | Long directional strokes against quieter clusters |
| [The narrowing](conditions/pair-4.jpg) | 31415 | 30 | A ridge near the target and broader neutral bars |
| [After the cut](conditions/pair-5.jpg) | 31415 | 100 | A late reversal with a visible earlier deficit |

The x and y coordinates can also be projected as two angles on a Clifford torus in the pursuit study. The embedding, hue, light, trace length and tone are artistic choices. They never feed back into the simulated state.
