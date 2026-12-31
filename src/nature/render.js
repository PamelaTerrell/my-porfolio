import vertex from "./vertex.glsl?raw";
import fragment from "./fragment.glsl?raw";

function flat(canvas) {
  const context = canvas.getContext("2d");
  const tile = document.createElement("canvas"),
    paint = tile.getContext("2d");
  return {
    flat: true,
    draw(field, { n, palette, view }) {
      tile.width = tile.height = n;
      const pixels = paint.createImageData(n, n);
      for (let i = 0; i < n * n; i++) {
        const v = field[2 * i + 1];
        const rgb = [
          [350, 710, 680],
          [610, 530, 740],
          [780, 430, 240],
        ][palette];
        for (let j = 0; j < 3; j++) pixels.data[i * 4 + j] = 10 + rgb[j] * v;
        pixels.data[i * 4 + 3] = 255;
      }
      paint.putImageData(pixels, 0, 0);
      const w = canvas.width;
      context.fillStyle = "#080c11";
      context.fillRect(0, 0, w, w);
      context.save();
      if (!view) {
        context.beginPath();
        context.arc(w / 2, w / 2, 0.4925 * w, 0, Math.PI * 2);
        context.clip();
      }
      context.translate(0, w);
      context.scale(1, -1);
      context.drawImage(tile, 0, 0, w, w);
      context.restore();
    },
    destroy() {},
  };
}
export function renderer(canvas) {
  const g = canvas.getContext("webgl2", {
    alpha: false,
    antialias: true,
    preserveDrawingBuffer: true,
  });
  if (!g) return flat(canvas);
  const program = g.createProgram();
  for (const [type, code] of [
    [g.VERTEX_SHADER, vertex],
    [g.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = g.createShader(type);
    g.shaderSource(shader, code);
    g.compileShader(shader);
    if (!g.getShaderParameter(shader, g.COMPILE_STATUS))
      throw Error(g.getShaderInfoLog(shader));
    g.attachShader(program, shader);
    g.deleteShader(shader);
  }
  g.linkProgram(program);
  if (!g.getProgramParameter(program, g.LINK_STATUS))
    throw Error(g.getProgramInfoLog(program));
  g.useProgram(program);
  const texture = g.createTexture();
  g.bindTexture(g.TEXTURE_2D, texture);
  for (const filter of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER])
    g.texParameteri(g.TEXTURE_2D, filter, g.NEAREST);
  const loc = (name) => g.getUniformLocation(program, name);
  const viewId = loc("view"),
    paletteId = loc("palette"),
    angleId = loc("angle");
  g.clearColor(0.031, 0.047, 0.067, 1);
  g.enable(g.DEPTH_TEST);
  return {
    draw(field, { n, view, palette, angle }) {
      g.viewport(0, 0, canvas.width, canvas.height);
      g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
      g.uniform1i(viewId, view);
      g.uniform1i(paletteId, palette);
      g.uniform1f(angleId, (angle * Math.PI) / 180);
      g.texImage2D(g.TEXTURE_2D, 0, g.RG32F, n, n, 0, g.RG, g.FLOAT, field);
      g.drawArrays(g.TRIANGLES, 0, view === 2 ? 192 * 96 * 6 : 6);
    },
    destroy() {
      g.deleteTexture(texture);
      g.deleteProgram(program);
    },
  };
}
