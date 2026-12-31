import React from "react";
import { Code } from "../learning/Guide";
import source from "./signal.js?raw";
import analysis from "./analysis.js?raw";
import processor from "./processor.js?raw";
import output from "./audio.js?raw";
import drawing from "./paint.js?raw";
export const notes = [
  "Two sine waves move a point horizontally and vertically. The central thread uses the tones you hear. Neighboring threads vary their phase.",
  "One vibration repeats. Change its shape to hear a different tone color at the same frequency. The luminous sheets show nearby time offsets.",
  "Light gathers near stationary lines. The grains follow a mathematical slope toward rest. Listen to the selected natural frequency.",
  "Build a square wave from odd multiples of one frequency. Watch its corners sharpen and its edges overshoot as you add terms.",
  "Two sources illuminate a four-metre square. The white center marker is the listening point. Blue and green show opposite signs of displacement.",
  "Each study borrows a calculation from an earlier experiment. These links are artistic mappings.",
];
export const equations = [
  "x = sin(aθ)\ny = sin(bθ + φ)\ns = A(x + y)/2,  θ = 2πft",
  "p = 2πft + φ\ns = A sin(p)\nFM: sin(p + I sin(2πrt))",
  "U = sin(mπx) sin(nπy)\n  + b sin(nπx) sin(mπy)\nmembrane: f ∝ √(m² + n²)\nplate: f ∝ m² + n²",
  "s = Σ bₖ sin(kθ), k = 1,3,5,…\nbₖ ∝ 1/k for a square wave",
  "s = (sin(2πf₁(t − d₁/v))\n  + B sin(2πf₂(t − d₂/v) + φ))/2",
  "s = sin(2πft + 10D z(t))\nz = Lorenz x or torus w, scaled",
];
const science = [
  "Lissajous (LEE-sah-zhoo) used reflected light to compare vibrations. Integer ratios close after a whole number of cycles. With √2 against an integer there is no exact repeat in the ideal model. We draw four base cycles in that case. The extra depth wave and viewing angle are artistic.",
  "Timbre (TAM-ber) is the quality that helps distinguish two tones of the same pitch. A square wave uses odd harmonics. A triangle reduces higher ones faster. AM varies strength. FM varies instantaneous frequency. Beats become audible as two nearby frequencies move in and out of step.",
  "Resonance means that a repeated push can build a large response near a natural frequency. A node is a place that stays still. These square models have fixed membrane edges or simply supported plate edges. The two swapped modes share one frequency. Their mixture changes the nodes. The tone represents that frequency, without modeling how hard the surface is driven. Real Chladni (KLAHD-nee) plates can have free edges.",
  "Fourier (FOOR-ee-ay) analysis asks how much of each sinusoid is present. A harmonic is a whole-number multiple of the fundamental. An overtone is a component above it. The finite series ripples near a jump. This Gibbs overshoot persists in relative height while narrowing as terms are added.",
  "Like two sets of ripples, the waves add. A half-cycle offset can cancel equal waves at the center. A small frequency difference creates beats at the absolute difference. Opposing plane waves at equal settings form stationary nodes. The drawing uses constant strength and propagation delays, with no reflections or distance loss.",
  "A changing number can become a change of phase. Lorenz uses one coordinate of a tapered trajectory. The Clifford torus uses its rotated fourth coordinate. In Gray–Scott the tone frequency sets the feed parameter. In Emergence the second harmonic number determines the illumination of the original Bézier contours.",
];
export function formula(c) {
  if (c.id === 1)
    return (
      [
        "sin(p)",
        "Σ sin(kp)/k, odd k",
        "Σ sin(kπ/2) sin(kp)/k², odd k",
        "Σ sin(kp)/k, all k",
        "[sin(2πft) + sin(p + 2πrt)] / 2",
        "sin(p) [1 + D sin(2πrt)] / (1 + D)",
        "sin(p + 3D sin(2πrt))",
        "0.5 sin(p) + 0.3 sin(1.414θ + φ)\n+ 0.2 sin(2.71θ + D sin(2πrt))",
      ][c.wave] + "\nθ = 2πft, p = θ + φ"
    );
  if (c.id === 5 && c.link === 1) return "sin(2πft + φ)\nF = 0.025 + 0.00005 f";
  if (c.id === 5 && c.link === 3)
    return "[sin(θ) + D sin(aθ + φ)] / (1 + D)\nθ = 2πft";
  return equations[c.id];
}
export function Understand({ id }) {
  return (
    <>
      <h2>One cycle</h2>
      <p>
        Imagine a ruler vibrating at the edge of a desk. It pushes and pulls
        nearby air. A microphone could measure those pressure changes. This lab
        creates numbers directly.
      </p>
      <svg
        viewBox="0 0 300 90"
        role="img"
        aria-label="One sine cycle around a center line. Height represents amplitude. Horizontal distance represents elapsed time."
      >
        <path stroke="#677b8a" d="M10 42H290 M80 42V9" />
        <path
          fill="none"
          stroke="#91f4de"
          strokeWidth="2"
          d="M10 42C36 0 122 0 150 42S262 84 290 42"
        />
        <text x="90" y="31" fontSize="11" fill="white">
          height
        </text>
        <text x="10" y="81" fontSize="11" fill="white">
          one period →
        </text>
      </svg>
      <p>
        Amplitude is the height from center. Frequency counts cycles each second
        in hertz (Hz). Phase describes where in a cycle you start. A period is
        the time for one cycle. Wavelength is the distance it travels in that
        time.
      </p>
      <p>{science[id]}</p>
      <details>
        <summary>Read the equation</summary>
        <Code>{equations[id]}</Code>
        <p>
          t is seconds, f is cycles per second and 2π turns one cycle into
          radians. φ (phi) is a phase offset. A scales the signal. The code
          limits summed amplitudes before output.
        </p>
        <p>
          {
            [
              "a and b multiply the base frequency. θ is the base angle.",
              "I controls modulation strength. r counts modulator cycles per second.",
              "m and n count half waves across each side. b weights the swapped mode.",
              "Σ means add the terms. k labels a harmonic and bₖ sets its amplitude.",
              "d is distance, v is speed and B is the relative strength of the second source.",
              "D is depth. z varies over time. This equation applies to the two phase mappings.",
            ][id]
          }
        </p>
      </details>
      <details>
        <summary>Read the instrument traces</summary>
        <p>
          The upper line is 15 milliseconds of samples. Below it the bars show
          the relative size of frequencies from 0 to 10 kHz on a logarithmic
          amplitude scale. The last strip stacks spectra in time. New rows enter
          below. The frequency axis compresses higher frequencies. The silent
          preview shows overlapping frames of a generated signal. Live history
          advances with screen updates.
        </p>
        <p>
          A fast Fourier transform (FFT) groups 4,096 samples into frequency
          bins. A Hann window softens the frame edges. A short frame cannot
          separate every nearby pair. The largest peak can differ from the
          fundamental.
        </p>
        <p>
          Nyquist (NYE-kwist) frequency is half the sample rate. A higher
          sinusoid can masquerade as a lower one. This is aliasing. The wave
          presets limit high partials.
        </p>
      </details>
    </>
  );
}
export function Source({ c }) {
  return (
    <>
      <h2>Inside the instrument</h2>
      <p>Teaching example · one sample at time t</p>
      <Code>
        {
          "const angle = 2 * Math.PI * frequency * t\nconst sample = amplitude * Math.sin(angle)"
        }
      </Code>
      <p>
        Selected mathematical model before final amplitude scaling. D is depth,
        r is the modulation rate and k counts partials. Finite sums are
        normalized in the audio code.
      </p>
      <Code>{formula(c)}</Code>
      {[
        [
          "Actual oscillators and wave equations",
          "voice prepares one function. Its parameter t advances in seconds. omega is radians per second. Each k multiplies the angle for a new partial. norm bounds the sum.",
          source.slice(source.indexOf("export function modeHz")),
        ],
        [
          "AudioWorklet and output",
          "Each render block contains samples. The processor blends parameter changes. The analyser reads before the listening gain so muting preserves the trace.",
          processor + "\n" + output,
        ],
        [
          "Fast Fourier transform and WAV",
          "re and im hold the real and imaginary parts. Each butterfly adds and subtracts a rotated pair. span doubles until the entire block is transformed. The WAV writer stores signed samples in little-endian order.",
          analysis,
        ],
        [
          "Canvas and sculpture",
          "Paths connect projected samples. shift spreads the phase around the central thread. The optional depth coordinate is a third oscillation. sand moves grains downhill on squared displacement.",
          drawing,
        ],
      ].map(([name, help, text]) => (
        <details key={name}>
          <summary>{name}</summary>
          <p>{help}</p>
          <Code>{text}</Code>
        </details>
      ))}
    </>
  );
}
