import audit from "../../research/light/audit.mjs?raw";
import Sampling from "./Sampling";
import React from "react";
import results from "./checks.json?raw";
import engine from "./measure.mjs?raw";
import protocol from "./validate.mjs?raw";
const code = (text, name) => (
  <a
    download={name}
    href={"data:text/plain;charset=utf-8," + encodeURIComponent(text)}
  >
    {name} ↓
  </a>
);
export default function Research() {
  return (
    <section className="lensChapter papers">
      <small>Research · methods and evidence</small>
      <h2>Discovering the Invisible</h2>
      <p>
        A telescope measures arriving light. A mass map is an interpretation
        built from those measurements and assumptions about the intervening
        space. What evidence could separate two explanations?
      </p>
      <p>
        The spiral is generated artwork. The numerical trials test an idealized
        lens and a uniform disk. These are internal computational checks.
        No independent specialist has validated this exhibition.
      </p>
      <section>
        <small>01 / From spacetime to a lens</small>
        <h3>What the model leaves out</h3>
        <p>
          In general relativity, light in vacuum follows null geodesics through
          curved spacetime. We replace a distributed deflection with a bend at
          one plane. This approximation assumes weak fields, small angles and
          geometric optics. It cannot describe the light near a black hole’s
          photon orbit.
        </p>
        <p>
          For a static point mass M, the weak deflection at impact parameter b
          is approximately 4GM/(bc²). Use b ≈ Dₗ θ and project the deflection by
          Dₗₛ/Dₛ. For an aligned source the resulting angular radius is
        </p>
        <p className="equation">θᴇ² = (4GM/c²) Dₗₛ / (Dₗ Dₛ)</p>
        <p>
          G is the gravitational constant and c is the speed of light. Dₗ, Dₛ
          and Dₗₛ are angular diameter distances to lens, to source and from
          lens to source. The last generally cannot be found by simple
          subtraction. We keep distances fixed, with no measured redshifts or
          calibration in arcseconds.
        </p>
        <p>
          Measure all angles in Einstein angles of a reference mass M₀. Write m
          = M/M₀. The signed source offset β and image position x obey β = x −
          m/x. Multiplication by x gives a quadratic with roots
        </p>
        <p className="equation">x± = (β ± √(β² + 4m)) / 2</p>
        <p>
          At β = 0 the two intersections belong to one ring of radius √m. The
          singular lens center is excluded. For a circular lens, a measured ring
          and known distances can constrain projected mass inside the ring. Its
          full profile remains undetermined.
        </p>
        <p>
          <a href="https://doi.org/10.1126/science.84.2188.506">
            Einstein (1936) · stellar lensing
          </a>{" "}
          ·{" "}
          <a href="https://arxiv.org/abs/1010.3416">
            Perlick · spacetime review
          </a>{" "}
          · <a href="https://arxiv.org/abs/0811.0441">Mao · lens equations</a>
        </p>
      </section>
      <section>
        <small>02 / Photometry</small>
        <h3>More light from the same surface</h3>
        <p>
          With a transparent, static lens, surface brightness is conserved. The
          apparent area changes. For a point source at distance u = |β|, sum the
          absolute image area ratios |(x/u) dx/du|. A reversed image still
          contributes positive flux.
        </p>
        <p className="equation">A(u) = (u² + 2m) / (u √(u² + 4m))</p>
        <p>
          At u = 0 this ideal point expression diverges. A uniform disk of
          radius ρ has finite gain. Integrate A(r) over its source area and
          divide by πρ². In polar coordinates about the lens, the radial
          integrand rA(r) has primitive F(r) = r√(r² + 4m)/2. Subtract F at the
          entry radius from F at the exit radius along each ray. At alignment
          the result simplifies to √(ρ² + 4m)/ρ.
        </p>
        <p>
          For angular integration we use reflection symmetry and midpoint
          samples after θ = θmax sin v, 0 ≤ v ≤ π/2. The half-angle θmax is π
          for a disk containing the origin, otherwise arcsin(ρ/u). This
          concentrates samples near the tangent. The computation is bounded and
          runs locally on demand.
        </p>
        <p>
          <a href="https://articles.adsabs.harvard.edu/pdf/1986ApJ...304....1P">
            Paczyński (1986) · microlensing
          </a>{" "}
          ·{" "}
          <a href="https://ntrs.nasa.gov/citations/19950029296">
            Witt &amp; Mao (1994) · finite sources
          </a>{" "}
          ·{" "}
          <a href="https://arxiv.org/pdf/0811.0441#page=5">
            Mao · image magnification
          </a>
        </p>
      </section>
      <section>
        <small>03 / Computational observations · v1</small>
        <h3>When counting pixels fails</h3>
        <Sampling />
        <p>
          For m = 1 and ρ = 0.10, the aligned disk gains about 20.025×. Offset
          it by 0.40 and the gain drops to 2.669×. These are model outputs. The
          generated spiral uses color blending, texture filtering and a finite
          field. Its pixels are never used to estimate flux.
        </p>
        <dl className="checks">
          <div>
            <dt>12 aligned cases</dt>
            <dd>
              Maximum relative error below 0.00004% against the analytic disk
              solution.
            </dd>
          </div>
          <div>
            <dt>108 disk cases</dt>
            <dd>
              Maximum relative difference below 0.0024% against a second
              integral in the image plane.
            </dd>
          </div>
          <div>
            <dt>72 raster trials</dt>
            <dd>
              27 exceeded 1% relative error against the area integrator. The
              worst differed by about 67%.
            </dd>
          </div>
          <div>
            <dt>483 sheet checks</dt>
            <dd>
              Maximum absolute source residual below 6 × 10⁻¹⁶ in reference
              angular units.
            </dd>
          </div>
        </dl>
        <details>
          <summary>Sample design and independent numerical check</summary>
          <p>
            Cross m ∈ [0.25, 1, 4], ρ ∈ [0.02, 0.05, 0.10, 0.20] and u ∈ [0,
            0.01, 0.02, 0.05, 0.10, 0.20, 0.29, 0.40, 0.80]. The largest
            relative change from 256 to 512 angles was below 0.00012%.
          </p>
          <p>
            Independently integrate covered arcs of 16,384 concentric
            image-plane annuli. A circle at radius R maps to radius |R − m/R|.
            The cosine rule gives the arc lying in the source disk. Compare
            summed image area against the source-plane integral. This checks two
            numerical methods within the same physics. It is neither external
            replication nor a guarantee at unsampled parameters.
          </p>
          <p>
            For m = 1, three disk sizes (0.02, 0.05, 0.10) and three offsets (0,
            0.10, 0.40), count covered pixel centers on grids of side 256, 512,
            1024 and 2048 over widths 4 and 6. Divide by exact source area. A
            wider field can reduce sampling density. No failed grid was
            discarded.
          </p>
          <p>
            For 161 signed offsets from −0.80 to 0.80 and three sheet scales
            (0.5, 0.75, 1), substitute the two roots into the transformed
            equation. At zero, check ring intersections. The checks are
            deterministic, without random noise or observational error bars.
          </p>
        </details>
        <div className="downloads">
          <a
            href={"data:application/json;charset=utf-8," + encodeURIComponent(results)}
            download="checks.json"
          >
            All trials · JSON ↓
          </a>
          {code(engine, "measure.mjs")}
          {code(protocol, "validate.mjs")}
          {code(audit, "audit.mjs")}
        </div>
        <p>
          Save all four downloads in one folder. From that folder with Node 22.17.1,
          run <code>node validate.mjs &gt; repeat.json</code>. Compare numerical
          fields with checks.json. Small floating-point differences are
          possible.
        </p>
        <p>
          For a second calculation run <code>node audit.mjs checks.json</code>.
          If your browser renamed the JSON file, substitute its actual filename
          in quotes. This
          integrates source annuli with Simpson’s rule, recounts raster hits
          using reflection and solves the transformed quadratic directly.
          Maximum relative disk difference was below 0.000040% in this sample.
        </p>
        <p>
          To repeat an Investigate record, import <code>measure</code> from
          measure.mjs and pass each saved object, <code>control</code> and{" "}
          <code>trial</code>, separately. The inputs are beta, rho, mass and
          lambda.
        </p>
      </section>
      <section>
        <small>04 / Mass-sheet degeneracy</small>
        <h3>One sky, more than one explanation</h3>
        <p>
          Replace a fraction of the point mass with a uniform convergence term.
          For a single source plane, κ′ = λκ + (1 − λ), where κ is projected
          density in units of the critical density. The ideal sheet extends
          without limit. It is a mathematical illustration of a degeneracy.
        </p>
        <p className="equation">β′ = x − λm/x − (1 − λ)x = λβ</p>
        <p>
          Scaling both the original source offset and its radius by λ keeps the
          lensed outlines, positions and relative fluxes unchanged. Its unlensed
          area changes by λ², so absolute magnification changes by 1/λ².
          Independent source size or luminosity information can help. Real mass
          reconstruction also involves line-of-sight structure and observational
          uncertainty.
        </p>
        <p>
          <a href="https://doi.org/10.1086/184422">
            Falco, Gorenstein &amp; Shapiro (1985) · original transformation
          </a>{" "}
          ·{" "}
          <a href="https://arxiv.org/abs/1306.0901">
            Schneider &amp; Sluse (2013) · mass-sheet degeneracy
          </a>
        </p>
      </section>
      <section>
        <small>05 / Published observations</small>
        <h3>Testing the analogy against the sky</h3>
        <p>
          <strong>SDP.81 · radio and millimeter astronomy.</strong> The ALMA
          Partnership reported two main arcs at a radius of roughly 1.5
          arcseconds in continuum observations of a distant galaxy. Our
          illustration can resemble those arcs. Its unit ring has no measured
          angular scale and is not a fit to SDP.81.
        </p>
        <a href="https://arxiv.org/abs/1503.02652">
          ALMA Partnership (2015) · observations and images ↗
        </a>
        <p>
          <strong>Bullet Cluster · weak lensing and X-rays.</strong> Clowe and
          colleagues inferred a projected mass distribution displaced from the
          hot gas traced by X-rays. Comparing these measurements supports a dark
          matter interpretation. This involves the statistical distortion of
          many background sources, well beyond our one-source model.
        </p>
        <p>
          Lensing probes total gravitational effects. Separating the
          contributions of gas, stars and dark matter requires other
          observations and assumptions. This exhibit cannot establish the
          existence or composition of dark matter.
        </p>
        <a href="https://arxiv.org/abs/astro-ph/0608407">
          Clowe et al. (2006) · lensing reconstruction ↗
        </a>
        <p>
          The links lead to original observations and analyses. All images drawn
          inside this exhibit are simulations or artistic interpretations.
        </p>
      </section>
    </section>
  );
}
