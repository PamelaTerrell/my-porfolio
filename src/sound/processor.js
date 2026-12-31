import { voice } from "./signal";
class Instrument extends AudioWorkletProcessor {
  constructor() {
    super();
    this.t = 0;
    this.port.onmessage = ({ data }) => {
      this.pending = data;
    };
  }
  process(inputs, outputs) {
    const out = outputs[0][0];
    // Coalesce rapid edits and crossfade between complete signals over 25 ms.
    if (this.pending && !this.old) {
      this.old = this.current;
      this.current = voice(this.pending.c, sampleRate, this.pending.control);
      this.pending = null;
      this.blend = 0;
    }
    if (!this.current) return true;
    for (let i = 0; i < out.length; i++) {
      const t = this.t++ / sampleRate;
      let x = this.current(t);
      if (this.old) {
        x = this.old(t) * (1 - this.blend) + x * this.blend;
        this.blend += 40 / sampleRate;
        if (this.blend >= 1) this.old = null;
      }
      // Fade from the first actual sample even if setup messages arrived late.
      x *= Math.min(1, t / 0.03);
      out[i] = Number.isFinite(x) ? Math.max(-1, Math.min(1, x)) : 0;
    }
    return true;
  }
}
registerProcessor("geometry-tone", Instrument);
