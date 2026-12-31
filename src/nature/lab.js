import { initialize, disturb, currentRates, maxStep } from "./model.mjs";
import { cpu, gpu } from "./solver";
import { renderer } from "./render";

export function mount(canvas, initial, report) {
  let paint = renderer(canvas),
    engine,
    dead = false,
    visible = false,
    lost = false,
    busy = false,
    frame,
    revision = 0;
  let c,
    field,
    goal,
    pending,
    upload,
    playing = false,
    message = "",
    limit = 32;
  function wake() {
    if (
      !dead &&
      !lost &&
      visible &&
      !document.hidden &&
      engine &&
      !frame &&
      !busy &&
      (playing || goal > c.t)
    )
      frame = requestAnimationFrame(tick);
  }
  function show(draw = true) {
    if (dead) return;
    if (draw && !lost) paint.draw(field, c);
    report({
      c,
      playing,
      goal,
      flat: paint.flat,
      engine: engine?.name,
      message,
    });
    wake();
  }
  function reset(next) {
    revision++;
    goal = next.t;
    pending = next.events.slice();
    c = {
      ...next,
      t: 0,
      events: [],
      view: paint.flat && next.view === 2 ? 1 : next.view,
    };
    field = initialize(c.n, c.seed);
    upload = true;
    playing = false;
    message = "";
    replay();
    show();
  }
  function apply(e) {
    if (e.length === 3) {
      disturb(field, c.n, e[1], e[2]);
      upload = true;
    }
    c = { ...c, events: [...c.events, e] };
  }
  function replay() {
    while (pending[0]?.[0] === c.t) apply(pending.shift());
  }
  function fallback() {
    if (dead || engine?.name === "CPU worker") return;
    engine?.destroy();
    engine = cpu();
    upload = true;
    revision++;
    message = "Using the CPU worker. The last completed grid is preserved.";
    show(false);
  }
  async function tick() {
    frame = 0;
    if (
      dead ||
      lost ||
      !visible ||
      document.hidden ||
      (!playing && goal <= c.t)
    )
      return;
    busy = true;
    const id = revision,
      fast = goal > c.t;
    const count = Math.min(
      fast ? (engine.name === "WebGPU" ? 192 : 48) : Math.min(limit, c.speed),
      (pending[0]?.[0] ?? (fast ? goal : maxStep)) - c.t,
    );
    const start = performance.now();
    try {
      const out = await engine.run(
        upload ? field : null,
        c.n,
        currentRates(c),
        count,
      );
      if (dead || revision !== id) return;
      for (let j = 0; j < out.length; j++)
        if (!(out[j] >= 0 && out[j] <= 2)) {
          playing = false;
          upload = true;
          goal = c.t;
          pending = [];
          message = "Numerical limit reached. Try a different preset.";
          show();
          return;
        }
      if (!fast && count > 1 && performance.now() - start > 45)
        limit = Math.max(1, Math.floor(count * 0.75));
      field = out;
      upload = false;
      c = { ...c, t: c.t + count };
      replay();
      if (c.t === maxStep) {
        playing = false;
        message = "Step limit reached. Reset to start again.";
      }
      show(!fast || c.t === goal);
    } catch {
      if (engine.name === "WebGPU") fallback();
      else if (!dead && revision === id) {
        playing = false;
        goal = c.t;
        message = "Simulation interrupted. Reload to retry.";
        show();
      }
    } finally {
      busy = false;
      wake();
    }
  }
  function edit(change) {
    if (change.reset) return reset(change.reset);
    if (change.play === false || change.rate || change.pulse) {
      playing = false;
      if (busy) {
        revision++;
        upload = true;
      }
    }
    if (change.rate || change.pulse) {
      if (
        change.rate &&
        c.events.at(-1)?.length === 2 &&
        c.events.at(-1)[0] === c.t
      )
        c = { ...c, events: c.events.slice(0, -1) };
      if (c.events.length >= 48) {
        message = "48 changes recorded. Reset to edit again.";
        show(false);
        return;
      }
      apply(change.rate ? [c.t, change.rate] : [c.t, ...change.pulse]);
    }
    if (change.play && c.t < maxStep) playing = true;
    if (change.one && c.t < maxStep) goal = c.t + 1;
    if (change.patch) c = { ...c, ...change.patch };
    show(!!(change.patch || change.pulse));
  }
  function suspend(e) {
    e.preventDefault();
    lost = true;
    message = "Graphics paused until the display recovers.";
    show(false);
  }
  function recover() {
    lost = false;
    paint = renderer(canvas);
    message = "Display restored.";
    show();
  }
  canvas.addEventListener("webglcontextlost", suspend);
  canvas.addEventListener("webglcontextrestored", recover);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  observer.observe(canvas);
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const stop = () => {
    if (playing) edit({ play: false });
  };
  motion.addEventListener("change", stop);
  document.addEventListener("visibilitychange", wake);
  reset(initial);
  gpu(fallback)
    .catch(() => null)
    .then((result) => {
      if (dead || engine) {
        result?.destroy();
        return;
      }
      engine = result ?? cpu();
      show(false);
    });
  return {
    edit,
    destroy() {
      dead = true;
      observer.disconnect();
      motion.removeEventListener("change", stop);
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("webglcontextlost", suspend);
      canvas.removeEventListener("webglcontextrestored", recover);
      engine?.destroy();
      paint.destroy();
    },
  };
}
