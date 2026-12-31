# A delayed disturbance · Genesis v1

The first comparison cut resources at step 35, when controls were declining. We now test a later time against a contemporaneous control. Each seed is a separate restart. Common pseudorandom streams within each pair can diverge after a different number of events. These are illustrative deterministic runs.

## Protocol

Use Node 22.17.1 at the archive root. Run `node research/life/baseline.mjs > repeat-baseline.json`. The seed panel is drawn in order from trials.json. Default Genesis parameters include a patterned field, 164 founders and 12% mutation. Each pair has identical population and food through 1,200 steps. One arm loses 75% of remaining food before update 1,201. Both continue through 1,700.

An operational screen compares the population and food averages over 901–1,000, 1,001–1,100 and 1,101–1,200. For each variable the range must be no greater than 5% of its three-block mean. This is a practical tolerance chosen for this experiment, not a statistical stationarity test. No seed was dropped.

## Findings

Nine pairs passed both checks. Seeds 6281, 236884 and 909142 failed both. Mean baseline population across all seeds was 89.34. Mean population difference (cut minus control) was −7.425 over updates 1–50 after the cut, negative in every pair. Among the nine passing seeds the mean was −7.804. During the last 100 updates the all-seed difference was +0.732, with individual differences from −2.75 to +4.64. Neither the change in sign nor the screen proves equilibrium or improved fitness.

In baseline.json, blocks are consecutive 100-step means across the entire warm-up. Each post row is [control population, disturbed population] for one step after the cut. withinBandFrom is the first start after the initial 50-step response of a 50-step window with absolute paired differences always within 10% of baseline population. Starts ranged from 51 to 83. This describes temporary proximity, not permanent recovery. The earliest permitted start is censored by design. Trait composition can continue to drift. Other schedules, resource fields, cut sizes and independent seed panels remain untested here.

## Reading the original series

Conditions.md describes the earlier series. Image links in the original field notes refer to the local exhibition archive. Scripts, model files and data in this bundle suffice for the numerical experiments. Reproduce them with `node research/life/trials.mjs > repeat.json`. To summarize the original archived observations run `node research/life/summarize.mjs`. Browser drawing and worker files are included for inspection.
