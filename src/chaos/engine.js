import shader from "./flow.wgsl?raw";
import { systems, counts, samples } from "./systems.mjs";
const bg = [0.023, 0.036, 0.058];
const rad = Math.PI / 180;
function settings(canvas, c, count) {
  const s = systems[c.id],
    a = c.yaw * rad,
    b = c.pitch * rad;
  const span = Math.min(canvas.width, canvas.height);
  const radius = Math.max(1.45, span / 300);
  const gain =
    Math.min(1.3, 0.32 * Math.pow(65536 / count, 0.78)) * (s.step ? 1 : 1.3);
  return new Float32Array([
    c.id,
    c.v,
    s.step,
    s.burn,
    ...s.seed,
    0,
    ...s.center,
    s.size,
    Math.cos(a),
    Math.sin(a),
    Math.cos(b),
    Math.sin(b),
    canvas.width,
    canvas.height,
    c.zoom,
    c.depth,
    radius,
    c.phase,
    gain,
    0,
  ]);
}
// Storage becomes an instanced vertex stream at the pass boundary.
// No path data travels back to JavaScript during normal playback.
async function webGPU(canvas, lost) {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  let closed = false;
  device.lost.then(() => {
    if (!closed) lost();
  });
  device.onuncapturederror = (e) => {
    if (!closed) lost(e.error);
  };
  try {
    const format = navigator.gpu.getPreferredCanvasFormat();
    const module = device.createShaderModule({ code: shader });
    const [compute, render] = await Promise.all([
      device.createComputePipelineAsync({
        layout: "auto",
        compute: { module, entryPoint: "integrate" },
      }),
      device.createRenderPipelineAsync({
        layout: "auto",
        vertex: {
          module,
          entryPoint: "vertex",
          buffers: [
            {
              arrayStride: 16,
              stepMode: "instance",
              attributes: [
                { format: "float32x4", offset: 0, shaderLocation: 0 },
              ],
            },
          ],
        },
        primitive: { topology: "triangle-strip" },
        fragment: {
          module,
          entryPoint: "fragment",
          targets: [
            {
              format,
              blend: {
                color: { srcFactor: "one", dstFactor: "one" },
                alpha: { srcFactor: "one", dstFactor: "zero" },
              },
            },
          ],
        },
      }),
    ]);
    const ctx = canvas.getContext("webgpu");
    ctx.configure({ device, format, alphaMode: "opaque" });
    const uniform = device.createBuffer({
      size: 96,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    const binding = { binding: 0, resource: { buffer: uniform } };
    const view = device.createBindGroup({
      layout: render.getBindGroupLayout(0),
      entries: [binding],
    });
    let storage, group, key;
    return {
      name: "WebGPU",
      cap: 3,
      async draw(c, count, save) {
        const next = [c.id, c.v, count].join();
        device.queue.writeBuffer(uniform, 0, settings(canvas, c, count));
        const encoder = device.createCommandEncoder();
        if (next !== key) {
          if (storage?.size !== count * 16) {
            storage?.destroy();
            storage = device.createBuffer({
              size: count * 16,
              usage: GPUBufferUsage.STORAGE | GPUBufferUsage.VERTEX,
            });
            group = device.createBindGroup({
              layout: compute.getBindGroupLayout(0),
              entries: [binding, { binding: 1, resource: { buffer: storage } }],
            });
          }
          const pass = encoder.beginComputePass();
          pass.setPipeline(compute);
          pass.setBindGroup(0, group);
          pass.dispatchWorkgroups(count / samples / 64);
          pass.end();
          key = next;
        }
        const pass = encoder.beginRenderPass({
          colorAttachments: [
            {
              view: ctx.getCurrentTexture().createView(),
              loadOp: "clear",
              clearValue: [...bg, 1],
              storeOp: "store",
            },
          ],
        });
        pass.setPipeline(render);
        pass.setBindGroup(0, view);
        pass.setVertexBuffer(0, storage);
        pass.draw(4, count);
        pass.end();
        device.queue.submit([encoder.finish()]);
        if (save) save(canvas);
        await device.queue.onSubmittedWorkDone();
      },
      destroy() {
        closed = true;
        storage?.destroy();
        uniform.destroy();
        ctx.unconfigure();
        device.destroy();
      },
    };
  } catch (e) {
    closed = true;
    device.destroy();
    throw e;
  }
}
// Worker results are disposable. Ignore a late answer after a parameter change.
function software(canvas, request, error) {
  const ctx = canvas.getContext("2d", { alpha: false });
  let worker, points, key, frame;
  return {
    name: "Canvas",
    cap: 1,
    draw(c, count, save) {
      const next = [c.id, c.v, count].join();
      if (next !== key) {
        key = next;
        points = null;
        worker?.terminate();
        worker = new Worker(new URL("./worker.js", import.meta.url), {
          type: "module",
        });
        worker.onmessage = (e) => {
          if (next === key && e.target === worker) {
            points = e.data;
            worker.terminate();
            request();
          }
        };
        worker.onerror = error;
        worker.postMessage({ ...c, count });
      }
      if (!points) return false;
      const [ca, sa, cb, sb, w, h, zoom, depth, r, phase, gain] = settings(
        canvas,
        c,
        count,
      ).subarray(12);
      if (frame?.width !== w || frame?.height !== h)
        frame = ctx.createImageData(w, h);
      const data = frame.data;
      for (let j = 0; j < data.length; j += 4) {
        data[j] = 6;
        data[j + 1] = 9;
        data[j + 2] = 15;
        data[j + 3] = 255;
      }
      for (let i = 0; i < points.length; i += 4) {
        const x = points[i],
          y = points[i + 1],
          z = points[i + 2],
          axis = ca * y - sa * x,
          d = cb * axis + sb * z;
        const k = (Math.min(w, h) * zoom * 0.5) / Math.max(0.4, 1 - depth * d);
        const u = w / 2 + (ca * x + sa * y) * k,
          v = h / 2 - (cb * z - sb * axis) * k;
        const t = phase - points[i + 3],
          light =
            (t < 0 ? 0.09 : 0.65 + 0.95 * Math.exp(-t * 0.08)) *
            gain *
            255 *
            Math.max(0.45, Math.min(1.6, 1 + d * 0.5));
        const hue = Math.max(0, Math.min(1, 0.55 + x * 0.63 + d * 0.5));
        for (
          let a = Math.max(0, Math.floor(u - r));
          a <= Math.min(w - 1, u + r);
          a++
        )
          for (
            let b = Math.max(0, Math.floor(v - r));
            b <= Math.min(h - 1, v + r);
            b++
          ) {
            const f = 1 - ((a - u) ** 2 + (b - v) ** 2) / (r * r);
            if (f <= 0) continue;
            const n = (a + b * w) * 4,
              L = f * f * light;
            data[n] += L * (0.12 + 0.02 * hue);
            data[n + 1] += L * (0.32 + 0.68 * hue);
            data[n + 2] += L * (1 - 0.18 * hue);
          }
      }
      ctx.putImageData(frame, 0, 0);
      if (save) save(canvas);
    },
    suspend() {
      if (!points) {
        worker?.terminate();
        key = null;
      }
    },
    destroy() {
      worker?.terminate();
    },
  };
}
// Own the canvas, observers and device together. Keep only one submitted frame
// in flight, and allow explicit still exports when controls scroll below the art.
export function mount(host, initial, report) {
  let progress = initial.phase;
  let current = initial,
    engine,
    canvas,
    disposed = false,
    visible = false,
    busy = false,
    dirty = true,
    raf = 0,
    save,
    playing = false,
    then = 0,
    frames = [],
    limit = 3,
    slow = 0,
    stamp = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const active = () => (visible || !!save) && !document.hidden && !disposed;
  function schedule() {
    if (active() && engine && !busy && !raf) raf = requestAnimationFrame(tick);
  }
  function invalidate() {
    dirty = true;
    schedule();
  }
  function resize() {
    if (!canvas) return;
    const ratio = Math.min(
      devicePixelRatio,
      engine?.name === "Canvas" ? 1.25 : 2,
      1550 / host.clientWidth,
    );
    canvas.width = Math.max(1, Math.round(host.clientWidth * ratio));
    canvas.height = Math.max(1, Math.round(host.clientHeight * ratio));
    invalidate();
  }
  function stop() {
    playing = false;
    then = 0;
    report({ playing: false, phase: current.phase });
  }
  function visibility() {
    then = 0;
    frames = [];
    if (!active()) {
      cancelAnimationFrame(raf);
      raf = 0;
      engine?.suspend?.();
    } else invalidate();
  }
  const observe = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visibility();
  });
  observe.observe(host);
  const size = new ResizeObserver(resize);
  size.observe(host);
  document.addEventListener("visibilitychange", visibility);
  motion.addEventListener("change", stop);
  function replace() {
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.replaceChildren(canvas);
    resize();
  }
  function fail(e) {
    if (disposed) return;
    stop();
    report({
      notice:
        "Drawing unavailable. The equations and field notes remain accessible.",
    });
    console.warn(e);
  }
  function fallback(e) {
    if (disposed || engine?.name === "Canvas") return;
    if (e) console.warn(e);
    engine?.destroy();
    replace();
    engine = software(canvas, invalidate, fail);
    resize();
  }
  replace();
  webGPU(canvas, fallback)
    .then((g) => {
      if (!g) fallback();
      else if (disposed || engine) g.destroy();
      else {
        engine = g;
        resize();
      }
    })
    .catch(fallback);
  async function tick(time) {
    raf = 0;
    if (!active() || (!dirty && !playing)) return;
    if (
      playing &&
      !dirty &&
      then &&
      time - then < (engine.cap === 1 ? 48 : 14)
    ) {
      schedule();
      return;
    }
    if (playing && then) {
      const elapsed = time - then;
      frames.push(elapsed);
      if (frames.length > 30) frames.shift();
      progress += Math.min(80, elapsed) * 0.04;
      current = { ...current, phase: Math.min(255, Math.floor(progress)) };
      if (current.phase === 255) stop();
    }
    then = playing ? time : 0;
    const count = counts[Math.min(current.quality, engine.cap, limit)];
    busy = true;
    dirty = false;
    const t = performance.now(),
      renderer = engine,
      pendingSave = save;
    try {
      const ready = await renderer.draw(current, count, pendingSave);
      if (disposed || renderer !== engine) return;
      if (ready === false) {
        then = 0;
        report({ name: engine.name, count, loading: true });
        return;
      }
      if (save === pendingSave) save = null;
      const ms = performance.now() - t;
      slow = ms > 30 ? slow + 1 : 0;
      if (slow >= 6 && count > counts[0]) {
        limit = counts.indexOf(count) - 1;
        slow = 0;
        invalidate();
      }
      if (!playing || time - stamp > 180) {
        stamp = time;
        report({
          name: engine.name,
          count,
          phase: current.phase,
          loading: false,
          ms,
          fps: frames.length
            ? (1000 * frames.length) / frames.reduce((a, b) => a + b)
            : 0,
        });
      }
    } catch (e) {
      if (engine.cap === 3) fallback(e);
      else fail(e);
    } finally {
      busy = false;
      if (dirty || (playing && then)) schedule();
    }
  }
  return {
    update(c) {
      if (current.quality !== c.quality) limit = 3;
      if (current.phase !== c.phase) progress = c.phase;
      current = c;
      invalidate();
    },
    play() {
      if (playing) {
        stop();
      } else {
        if (current.phase === 255) current = { ...current, phase: 0 };
        progress = current.phase;
        playing = true;
        frames = [];
        then = 0;
        report({ playing: true });
      }
      invalidate();
    },
    stop,
    get() {
      return current;
    },
    export(callback) {
      stop();
      save = callback;
      invalidate();
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(raf);
      observe.disconnect();
      size.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      motion.removeEventListener("change", stop);
      engine?.destroy();
      host.replaceChildren();
    },
  };
}
