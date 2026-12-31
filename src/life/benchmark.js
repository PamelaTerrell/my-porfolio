import shader from "./life.wgsl?raw";
import { life } from "./grid.js";
// Disposable comparison on a copy. The simulation worker keeps its own state.
export async function compare(snapshot) {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) return "WebGPU unavailable. The worker remains active.";
  const device = await adapter.requestDevice();
  try {
    const {
      s: { n, a },
      p,
    } = snapshot;
    const pipeline = await device.createComputePipelineAsync({
      layout: "auto",
      compute: {
        module: device.createShaderModule({ code: shader }),
        entryPoint: "generation",
      },
    });
    const usage = GPUBufferUsage,
      bytes = 4 * a.length;
    const grids = [0, 1].map(() =>
      device.createBuffer({
        size: bytes,
        usage: usage.STORAGE | usage.COPY_SRC | usage.COPY_DST,
      }),
    );
    const read = device.createBuffer({
      size: bytes,
      usage: usage.MAP_READ | usage.COPY_DST,
    });
    const params = device.createBuffer({
      size: 16,
      usage: usage.UNIFORM | usage.COPY_DST,
    });
    device.queue.writeBuffer(
      params,
      0,
      new Uint32Array([n, p.wrap, p.rule, 0]),
    );
    const groups = [0, 1].map((i) =>
      device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [grids[i], grids[1 - i], params].map((buffer, binding) => ({
          binding,
          resource: { buffer },
        })),
      }),
    );
    const start = performance.now();
    device.queue.writeBuffer(grids[0], 0, new Uint32Array(a));
    const encoder = device.createCommandEncoder(),
      pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);
    for (let i = 0; i < 64; i++) {
      pass.setBindGroup(0, groups[i % 2]);
      pass.dispatchWorkgroups(Math.ceil(n / 8), Math.ceil(n / 8));
    }
    pass.end();
    encoder.copyBufferToBuffer(grids[0], 0, read, 0, bytes);
    device.queue.submit([encoder.finish()]);
    await read.mapAsync(GPUMapMode.READ);
    const result = new Uint32Array(read.getMappedRange()).slice();
    read.unmap();
    const gpu = performance.now() - start;
    const copy = {
      a: a.slice(),
      b: a.slice(),
      age: new Uint16Array(a.length),
      n,
    };
    const before = performance.now();
    for (let i = 0; i < 64; i++) life(copy, p);
    const cpu = performance.now() - before;
    const same = result.every((x, i) => x === copy.a[i]);
    return (
      n +
      "² · 64 steps · CPU " +
      cpu.toFixed(1) +
      " ms · GPU " +
      gpu.toFixed(1) +
      " ms · " +
      (same ? "All cells match" : "Mismatch")
    );
  } finally {
    device.destroy();
  }
}
