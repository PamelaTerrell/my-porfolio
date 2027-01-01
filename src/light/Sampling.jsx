import React, { useState } from "react";
import { grids, comparisons } from "./checks.json";

export default function Sampling() {
  const [beta, set] = useState(0.4);
  const match = (d) => d.beta === beta && d.rho === 0.02;
  const runs = grids.filter((d) => match(d) && d.width === 6);
  const gain = comparisons.find((d) => match(d) && d.mass === 1).diskGain;
  return (
    <div className="lightSamples">
      <p>
        Imagine laying graph paper over thin arcs. Count a square only if its
        center falls inside an arc. A square can contain light even when its
        center misses. A hit can also count too much area.
      </p>
      <div className="choices">
        {[
          [0.4, "Off center"],
          [0, "Aligned"],
        ].map(([value, label]) => (
          <button
            key={label}
            aria-pressed={beta === value}
            onClick={() => set(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <p role="status">
        Offset {beta.toFixed(2)} · integrated gain {gain.toFixed(3)}×
      </p>
      <table className="lensFit">
        <caption>Same sky at four resolutions</caption>
        <thead>
          <tr>
            <th scope="col">Grid side</th>
            <th scope="col">Pixel gain</th>
            <th scope="col">Error</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((r) => (
            <tr key={r.n}>
              <th scope="row">{r.n}</th>
              <td>{r.value.toFixed(3)}×</td>
              <td>{(100 * r.relativeError).toFixed(2)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {beta === 0
          ? "Look at 512 and 1024. Even though the squares shrink, their centers move relative to the ring. The finer grid misses more area here."
          : "Only two pixel centers hit the arcs on the 256 grid. That suggests dimming to 0.874×. Integrating the image area gives 2.648× instead. Choose Aligned and see whether a finer grid always gets closer."}
      </p>
      <p>
        These saved trials use a uniform disk of radius 0.02, a field six
        reference angles wide and one reference mass. Error is the absolute
        difference relative to the integrated gain. Doubling resolution
        increased error in eight of 54 comparisons across the full dataset.
      </p>
    </div>
  );
}
