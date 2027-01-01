import { source } from "./model";

// Seeded luminous disk. All filaments are generated locally, in the source plane.
function disk() {
  const tex = document.createElement("canvas");
  const n = (tex.width = tex.height = 1024);
  const c = tex.getContext("2d");
  c.fillStyle = "#000";
  c.fillRect(0, 0, n, n);
  c.translate(n / 2, n / 2);
  c.globalCompositeOperation = "lighter";
  let seed = 608;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function halo(x, y, r, tint) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, tint);
    g.addColorStop(1, "transparent");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  halo(0, 0, 480, "#084569");
  halo(0, 0, 195, "#b35427");
  halo(0, 0, 66, "#ffbd68");
  halo(0, 0, 22, "#ffffde");
  for (let i = 0; i < 63000; i++) {
    const r = 465 * random() ** 1.45;
    const arm = i % 3;
    const a =
      arm * 2.094395 +
      6 * Math.log1p(r / 125) +
      0.85 * (random() - random()) +
      Math.sin(r * 0.11) * 0.05;
    const x = r * Math.cos(a),
      y = r * Math.sin(a);
    const hot = arm === 1 || r < 82;
    const f = (1 - r / 465) ** 1.4;
    if (i % 24 === 0)
      halo(x, y, 8 + random() * 27, hot ? "#e2762720" : "#128ca320");
    c.fillStyle = hot ? "#ffb15c" : "#6deaff";
    c.globalAlpha = f * (0.15 + random() * 0.85);
    const size = 0.5 + random() ** 6 * 3;
    c.fillRect(x, y, size, size);
    c.globalAlpha = 1;
  }
  return tex;
}

function webgl(canvas, texture) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, src] of [
    [
      gl.VERTEX_SHADER,
      `
  out vec2 pos;
  void main(){
    pos=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
    gl_Position=vec4(pos,0.,1.);
  }`,
    ],
    [
      gl.FRAGMENT_SHADER,
      `
  precision highp float;
  in vec2 pos;
  uniform sampler2D disk;
  uniform vec2 setup;
  out vec4 pixel;
  void main(){
    vec2 p=vec2(pos.x,-pos.y)*1.95;
    float r2=max(dot(p,p),.000001);
    vec2 ray=p*(1.-setup.y/r2);
    vec2 uv=(ray-vec2(setup.x,0.))*.85+.5;
    vec3 light=texture(disk,uv).rgb;
    if(any(greaterThan(abs(uv-.5),vec2(.5))) || (setup.y>0. && r2<.00001))light=vec3(0.);
    pixel=vec4(light,1.);
  }`,
    ],
  ]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, "#version 300 es\n" + src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const setup = gl.getUniformLocation(program, "setup"),
    tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const dir of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, dir, gl.CLAMP_TO_EDGE);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texture);
  gl.generateMipmap(gl.TEXTURE_2D);
  return {
    draw(beta, lens) {
      const n = Math.min(
        1800,
        Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)),
      );
      if (canvas.width !== n) canvas.width = canvas.height = n;
      gl.viewport(0, 0, n, n);
      gl.uniform2f(setup, beta, lens ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(tex);
      gl.deleteProgram(program);
    },
  };
}

function software(canvas, tex) {
  const n = (canvas.width = canvas.height = 600);
  const c = canvas.getContext("2d");
  const pixels = c.createImageData(n, n);
  const src = new Uint32Array(
    tex.getContext("2d").getImageData(0, 0, 1024, 1024).data.buffer,
  );
  const dst = new Uint32Array(pixels.data.buffer);
  const u = new Float32Array(n * n),
    v = new Int32Array(n * n);
  let last;
  return {
    draw(beta, lens) {
      if (last !== lens) {
        for (let i = 0; i < dst.length; i++) {
          const p = source(
            (((i % n) + 0.5) / n - 0.5) * 3.9,
            ((Math.floor(i / n) + 0.5) / n - 0.5) * 3.9,
            lens,
          );
          u[i] = (p[0] * 0.85 + 0.5) * 1024;
          v[i] = Math.floor((p[1] * 0.85 + 0.5) * 1024);
        }
        last = lens;
      }
      for (let i = 0; i < dst.length; i++) {
        const x = Math.floor(u[i] - beta * 0.85 * 1024);
        dst[i] =
          x >= 0 && x < 1024 && v[i] >= 0 && v[i] < 1024
            ? src[x + v[i] * 1024]
            : src[0];
      }
      c.putImageData(pixels, 0, 0);
    },
    dispose() {},
  };
}
export function instrument(host, failed) {
  const texture = disk();
  let canvas = document.createElement("canvas");
  let device;
  try {
    device = webgl(canvas, texture);
  } catch {
    device = null;
  }
  if (!device) {
    canvas = document.createElement("canvas");
    device = software(canvas, texture);
  }
  host.append(canvas);
  let beta = 0,
    lens = true;
  function draw() {
    device.draw(beta, lens);
  }
  const resize = new ResizeObserver(draw);
  resize.observe(host);
  function lost(e) {
    e.preventDefault();
    try {
      const next = document.createElement("canvas");
      const cpu = software(next, texture);
      resize.unobserve(canvas);
      canvas.replaceWith(next);
      canvas = next;
      device = cpu;
      resize.observe(canvas);
      draw();
    } catch {
      failed();
    }
  }
  canvas.addEventListener("webglcontextlost", lost, { once: true });
  return {
    update(b, l) {
      beta = b;
      lens = l;
      draw();
    },
    dispose() {
      resize.disconnect();
      device.dispose();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.remove();
    },
  };
}
