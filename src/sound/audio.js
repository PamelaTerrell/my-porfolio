import url from "./processor.js?worker&url";
export function openAudio(fail) {
  const ctx = new AudioContext({ latencyHint: "interactive" });
  const gain = ctx.createGain(),
    analyser = ctx.createAnalyser();
  analyser.fftSize = 4096;
  gain.gain.value = 0;
  let node,
    closed = false;
  return {
    ctx,
    analyser,
    async start() {
      if (ctx.sampleRate < 24000 || !ctx.audioWorklet)
        throw Error("Unsupported audio context");
      await Promise.all([ctx.resume(), ctx.audioWorklet.addModule(url)]);
      if (closed) return;
      node = new AudioWorkletNode(ctx, "geometry-tone", {
        numberOfInputs: 0,
        outputChannelCount: [1],
      });
      node.onprocessorerror = fail;
      node.connect(analyser).connect(gain).connect(ctx.destination);
    },
    send(c, control) {
      node?.port.postMessage({ c, control });
    },
    level(percent) {
      if (!closed)
        gain.gain.setTargetAtTime(
          Math.min(0.12, percent * 0.0012),
          ctx.currentTime,
          percent ? 0.012 : 0.003,
        );
    },
    close(now = false) {
      if (closed) return;
      closed = true;
      const finish = () => {
        node?.port.close();
        node?.disconnect();
        analyser.disconnect();
        gain.disconnect();
        ctx.close().catch(() => {});
      };
      if (now || !node) finish();
      else {
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.003);
        setTimeout(finish, 28);
      }
    },
  };
}
