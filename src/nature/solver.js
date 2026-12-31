import shader from "./grid.wgsl?raw";

export function cpu() {
  const worker = new Worker(new URL("./cpu.js", import.meta.url), {
    type: "module",
  });
  let rejectPending;
  return {
    name: "CPU worker",
    run(field, n, rates, steps) {
      return new Promise((resolve, reject) => {
        rejectPending = reject;
        worker.onmessage = (e) => resolve(e.data);
        worker.onerror = () => reject(Error("Worker unavailable"));
        worker.postMessage({ field, n, rates, steps });
      });
    },
    destroy() {
      worker.terminate();
      rejectPending?.(Error("Closed"));
    },
  };
}

export async function gpu(onLoss) {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  let closed = false;
  const loss = () => {
    if (!closed) onLoss();
  };
  device.lost.then(loss);
  device.onuncapturederror = loss;
  try {
    const pipeline = await device.createComputePipelineAsync({
      layout: "auto",
      compute: {
        module: device.createShaderModule({ code: shader }),
        entryPoint: "evolve",
      },
    });
    const params = device.createBuffer({
      size: 32,
      usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
    });
    let grids = [],
      groups,
      read,
      index = 0;
    const free = () => {
      grids.forEach((g) => g.destroy());
      read?.destroy();
    };
    return {
      name: "WebGPU",
      async run(field, n, rates, steps) {
        const bytes = n * n * 8;
        if (read?.size !== bytes) {
          free();
          grids = [0, 1].map(() =>
            device.createBuffer({
              size: bytes,
              usage:
                GPUBufferUsage.STORAGE |
                GPUBufferUsage.COPY_DST |
                GPUBufferUsage.COPY_SRC,
            }),
          );
          read = device.createBuffer({
            size: bytes,
            usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
          });
          groups = [0, 1].map((i) =>
            device.createBindGroup({
              layout: pipeline.getBindGroupLayout(0),
              entries: [params, grids[i], grids[1 - i]].map(
                (buffer, binding) => ({ binding, resource: { buffer } }),
              ),
            }),
          );
        }
        if (field) {
          index = 0;
          device.queue.writeBuffer(grids[0], 0, field);
        }
        const values = new Float32Array(8);
        values.set(rates);
        new Uint32Array(values.buffer)[4] = n;
        device.queue.writeBuffer(params, 0, values);
        const encoder = device.createCommandEncoder();
        const pass = encoder.beginComputePass();
        pass.setPipeline(pipeline);
        for (let j = 0; j < steps; j++) {
          pass.setBindGroup(0, groups[index]);
          pass.dispatchWorkgroups(Math.ceil(n / 8), Math.ceil(n / 8));
          index = 1 - index;
        }
        pass.end();
        // One readback per batch keeps a recovery copy and feeds the shared renderer.
        encoder.copyBufferToBuffer(grids[index], 0, read, 0, bytes);
        device.queue.submit([encoder.finish()]);
        await read.mapAsync(GPUMapMode.READ);
        const out = new Float32Array(read.getMappedRange()).slice();
        read.unmap();
        return out;
      },
      destroy() {
        closed = true;
        free();
        params.destroy();
        device.destroy();
      },
    };
  } catch (e) {
    closed = true;
    device.destroy();
    throw e;
  }
}
