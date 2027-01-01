import { images } from "../light/model";
import archive from "./entrance-samples.txt?raw";
import { torus, transform, matrix, project } from "../dimensions/geometry";

const [path, field, tracks] = archive
  .trim()
  .split("\n")
  .map((row) => Uint8Array.from(atob(row), (s) => s.charCodeAt(0)));
const { sin, cos, PI } = Math;
const tau = PI * 2;
const rows = matrix([12, -18, 24, 10, 12, 33]);
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function phase(a, b, t) {
  const d = (b - a) / 255;
  return tau * (a / 255 + t * (d - Math.round(d)));
}

// Spatial samples are fixed. Only the viewpoint and illumination move.
export function cloud(id, count) {
  const vertices = new Float32Array(count * 5);
  let seed = 1219;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < count; i++) {
    const t = rand(),
      u = rand();
    let x,
      y,
      z,
      gold = 0,
      spread = 0.005;
    if (id === 0) {
      const j = 3 * Math.floor(t * (path.length / 3 - 1));
      const a = (lerp(path[j], path[j + 3], u) - 128) / 4;
      const b = (lerp(path[j + 1], path[j + 4], u) - 128) / 4;
      const c = (lerp(path[j + 2], path[j + 5], u) - 128) / 4;
      x = (a + b) * 0.024;
      y = c * 0.04;
      z = (a - b) * 0.024;
      gold = (0.5 + 0.5 * sin(c * 0.18 + a * 0.22)) ** 5;
      spread = 0.009 + 0.058 * rand() ** 5;
    } else if (id === 1) {
      // Bilinear sampling of the V field, raised into a circular relief.
      const r = Math.sqrt(t);
      x = r * cos(u * tau);
      y = r * sin(u * tau);
      const a = x * 47 + 47,
        b = y * 47 + 47;
      const j = Math.floor(a) + 96 * Math.floor(b);
      const v =
        lerp(
          lerp(field[j], field[j + 1], a % 1),
          lerp(field[j + 96], field[j + 97], a % 1),
          b % 1,
        ) / 200;
      z = 0.37 * v - 0.4 * r * r;
      gold = Math.max(0, Math.min(1, (v - 0.68) * 4));
      if (v < 0.25 && rand() > 0.08) {
        i--;
        continue;
      }
    } else if (id === 2) {
      // Two alternating families of circles on S¹ × S¹.
      const a = t * tau,
        b = (Math.floor(u * 52) * tau) / 52;
      const [p, q, r] = project(torus(i % 2 ? a : b, i % 2 ? b : a), 2, 2);
      x = 0.41 * p;
      y = 0.41 * (q * 0.57 - r * 0.822);
      z = 0.41 * (q * 0.822 + r * 0.57);
      gold = i % 2 ? 0.04 : 0.65;
    } else if (id === 3) {
      // Lissajous curves at a 3:2 frequency ratio, stacked by phase.
      const a = t * tau,
        phi = Math.floor(u * 44) / 43;
      x = 0.83 * sin(3 * a + phi * 1.25);
      y = 0.71 * sin(2 * a);
      z = (phi - 0.5) * 0.9;
      gold = phi ** 3;
    } else if (id === 5) {
      // A stack of source contours. Depth encodes alignment, not distance.
      const layer = Math.floor(t * 41) - 20;
      const angle = u * tau;
      const a = layer * .016 + .09 * cos(angle);
      const b = .09 * sin(angle);
      const d = Math.hypot(a, b);
      const radius = images(d)[i % 2] * .81;
      x = layer === 0 ? .81 * cos(angle) : radius * a / d;
      y = layer === 0 ? .81 * sin(angle) : radius * b / d;
      z = layer * .025;
      gold = i % 2 ? .02 : .94;
      spread = .009;
    } else {
      // Periodic interpolation between Particle Life snapshots, as in view 2.
      const j = 2 * ((i % 960) + 960 * Math.floor(t * 8));
      const a = phase(tracks[j], tracks[j + 1920], u);
      const b = phase(tracks[j + 1], tracks[j + 1921], u);
      const [p, q, r] = project(transform(rows, torus(a, b)), 1, 2.3);
      x = 0.97 * p;
      y = -0.97 * (q * 0.86 - r * 0.45);
      z = 0.97 * (q * 0.45 + r * 0.86);
      gold = i % 3 === 2 ? 1 : i % 3 === 1 ? -0.8 : 0;
      spread = 0.018;
    }
    const n = i * 5;
    vertices[n] = x + (rand() - 0.5) * spread;
    vertices[n + 1] = y + (rand() - 0.5) * spread;
    vertices[n + 2] = z + (rand() - 0.5) * spread;
    vertices[n + 3] = gold;
    vertices[n + 4] = rand();
  }
  return vertices;
}

function gpu(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
  if (!gl) return null;
  const program = gl.createProgram();
  function compile(kind, code) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, "#version 300 es\n" + code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  compile(
    gl.VERTEX_SHADER,
    `
    layout(location=0) in vec3 position;
    layout(location=1) in vec2 tint;
    uniform vec4 view;
    uniform vec2 turn;
    out vec4 light;
    mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      vec3 p=position;
      float t=view.z;
      p.xz=rot(turn.x+.38*sin(t*.32))*p.xz;
      p.yz=rot(turn.y+.15+.19*sin(.51*t))*p.yz;
      p.xy=rot(.29+.11*sin(.35*t))*p.xy;
      float size=1./(1.-.18*p.z);
      gl_Position=vec4(p.xy*size*view.xy,0.,1.);
      float spark=pow(tint.y,38.)*(.72+.28*sin(t*2.+position.y*8.));
      gl_PointSize=(1.65+4.1*spark)*view.w*size;
      vec3 rgb=mix(vec3(.15,.8,.98),vec3(.4,1.,.78),smoothstep(-.7,.6,position.y));
      rgb=mix(rgb,vec3(.28,.4,1.),max(0.,-tint.x));
      rgb=mix(rgb,vec3(1.,.59,.24),max(0.,tint.x));
      light=vec4(rgb+spark*.42,(.52+.8*spark)*size);
    }`,
  );
  compile(
    gl.FRAGMENT_SHADER,
    `
    precision mediump float;
    in vec4 light;
    out vec4 pixel;
    void main(){
      vec2 v=gl_PointCoord*2.-1.;
      float a=max(0.,1.-dot(v,v));
      pixel=vec4(light.rgb*light.a*a*a,light.a*a*a);
    }`,
  );
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3 - i, gl.FLOAT, false, 20, i * 12);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const view = gl.getUniformLocation(program, "view"),
    turn = gl.getUniformLocation(program, "turn");
  let previous;
  return {
    draw(data, t, x, y) {
      if (previous !== data)
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      previous = data;
      const { width: w, height: h } = canvas,
        s = Math.min(w, h);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(
        view,
        (0.78 * s) / w,
        (0.78 * s) / h,
        t,
        Math.max(1, s / 470),
      );
      gl.uniform2f(turn, x, y);
      gl.drawArrays(gl.POINTS, 0, data.length / 5);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export function mount(host) {
  let canvas = document.createElement("canvas");
  let renderer;
  try {
    renderer = gpu(canvas);
  } catch {
    renderer = null;
  }
  if (!renderer) canvas = document.createElement("canvas");
  let ctx = renderer ? null : canvas.getContext("2d");
  if (!ctx && !renderer) throw new Error("No drawing surface");
  host.append(canvas);
  let data,
    current = -1,
    visible = false,
    playing = false,
    frame = 0,
    last = 0,
    time = 0;
  const cache = new Map();
  let compact;
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0;
  function paint(now) {
    frame = 0;
    if (!visible || document.hidden || !data) return;
    if (playing) {
      if (last && now - last < (compact || !renderer ? 40 : 31)) {
        frame = requestAnimationFrame(paint);
        return;
      }
      time += Math.min(60, now - last) / 1000;
      last = now;
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      frame = requestAnimationFrame(paint);
    }
    if (renderer) renderer.draw(data, time, x, y);
    else if (ctx) {
      const { width: w, height: h } = canvas,
        s = Math.min(w, h);
      ctx.clearRect(0, 0, w, h);
      ctx.setTransform(0.38 * s, 0, 0, -0.38 * s, w / 2, h / 2);
      ctx.rotate(0.29 + 0.12 * sin(time * 0.42));
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < data.length; i += 5) {
        ctx.fillStyle =
          data[i + 3] < 0
            ? "#7096ffa0"
            : data[i + 3] > 0.4
              ? "#ffc67890"
              : "#65ffe690";
        ctx.fillRect(
          data[i] + data[i + 2] * (x + 0.25 * sin(time * 0.32)),
          data[i + 1] + data[i + 2] * y,
          0.005,
          0.005,
        );
      }
      ctx.resetTransform();
    }
  }
  function schedule() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden) frame = requestAnimationFrame(paint);
  }
  function choose(id) {
    if (!cache.has(id))
      cache.set(id, cloud(id, renderer ? (compact ? 24000 : 60000) : 9000));
    data = cache.get(id);
    current = id;
  }
  function resize() {
    const small = host.clientWidth < 600;
    if (compact !== small) {
      compact = small;
      cache.clear();
      if (current >= 0) choose(current);
    }
    const ratio = Math.min(
      devicePixelRatio || 1,
      compact ? 1.6 : 2,
      1600 / Math.max(1, host.clientWidth),
    );
    canvas.width = Math.round(host.clientWidth * ratio);
    canvas.height = Math.round(host.clientHeight * ratio);
    schedule();
  }
  function point(e) {
    if (e.pointerType === "mouse" && playing) {
      tx = (e.offsetX / canvas.clientWidth - 0.5) * 0.9;
      ty = (e.offsetY / canvas.clientHeight - 0.5) * 0.9;
    }
  }
  function reset() {
    tx = ty = 0;
  }
  function lost(e) {
    e.preventDefault();
    const replacement = document.createElement("canvas");
    const software = replacement.getContext("2d");
    if (!software) return;
    canvas.replaceWith(replacement);
    canvas = replacement;
    ctx = software;
    renderer = null;
    cache.clear();
    if (current >= 0) choose(current);
    resize();
  }
  const size = new ResizeObserver(resize);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  resize();
  size.observe(host);
  observer.observe(host);
  document.addEventListener("visibilitychange", schedule);
  host.addEventListener("pointermove", point);
  host.addEventListener("pointerleave", reset);
  canvas.addEventListener("webglcontextlost", lost, { once: true });
  return {
    update(id, motion) {
      if (id !== current) {
        choose(id);
        reset();
        if (motion)
          canvas.animate?.([{ opacity: 0.45 }, { opacity: 1 }], {
            duration: 310,
            easing: "ease-out",
          });
      }
      if (!motion) canvas.getAnimations?.().forEach((a) => a.cancel());
      playing = motion;
      schedule();
    },
    dispose() {
      size.disconnect();
      observer.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", schedule);
      host.removeEventListener("pointermove", point);
      host.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", lost);
      renderer?.dispose();
      canvas.remove();
    },
  };
}
