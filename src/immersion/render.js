import { paths, view } from "./geometry";
const vertex = `#version 300 es
layout(location=0) in vec4 a;
layout(location=1) in vec4 b;
layout(location=2) in float ink;

uniform mat4 rotation, camera;
uniform vec2 size, center;
uniform float d,scale,width;
out float across;out float along;
out vec3 light;
vec3 lens(vec4 point){
 vec4 p=rotation*point;
 return (camera*p).xyz/(d-p.w);
}
void main(){
 vec3 p=lens(a), q=lens(b);
 vec2 axis=(q-p).xy;
 vec2 tangent=axis/max(length(axis),.000001);
 float side=float(gl_VertexID%2)*2.-1.;
 vec3 v=gl_VertexID<2?p:q;
 vec2 pixel=(v.xy-center)*scale+vec2(-tangent.y,tangent.x)*width*side;
 along=0.;
 if(ink>1.){
 along=gl_VertexID<2?-1.:1.;
 pixel=(v.xy-center)*scale+vec2(along,side)*width*(ink>2.5?(5.6):1.7);
 }
 gl_Position=vec4(pixel*2./size,0.,1.);
 across=side;
 float w=(rotation*(gl_VertexID<2?a:b)).w;
 float shell=smoothstep(-.25,.98,w);
 float front=smoothstep(-1.85,2.0,v.z);
 float dual=(ink==3.||ink==.92)?1.:0.;
 float glint=pow(abs(dot(tangent,vec2(.8,.6))),14.);
 float orientation=tangent.x*tangent.x-tangent.y*tangent.y;
 float fire=.5+.5*cos(6.28318*w+orientation*1.7);
 vec3 pearl=vec3(1.,.97,.91);
 vec3 tone;
 float shine=.025+.17*front*front+.44*glint;
   tone=mix(vec3(.19,.085,.76),vec3(.018,.42,1.),shell);
   tone=mix(tone,vec3(.1,1.,.95),smoothstep(.31,1.,front)*(1.-dual*.77));
   if(ink==3.)tone=vec3(1.,.56,.14);
   shine*=.62;
 float energy=(.12+1.08*shell)*(.37+.98*front+.24*fire)*(1.-.26*dual);
 light=mix(tone,pearl,clamp(shine,0.,1.))*energy;
 if(ink>1.)light=mix(tone,pearl,ink==3.?.04:.4)*(.12+1.92*shell)*(.36+front);
}
`;
const fragment = `#version 300 es
precision highp float;
in float across;in float along;
in vec3 light;
out vec4 color;
void main(){
 float r=length(vec2(across,along));
 color=vec4(light*(.90*exp(-195.*r*r)+.15*exp(-26.*r*r)+.025*exp(-4.*r*r)),1.);
}`;
export function mount(canvas, still, failed) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
  });
  let lines, program, buffer, vao, count, width, height, low;
  function clear() {
    if (gl && program) {
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      program = null;
    }
  }
  function init() {
    program = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, i === 2 ? 1 : 4, gl.FLOAT, false, 36, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.clearColor(0, 0, 0, 1);
  }
  function resize(simple) {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    const ratio = Math.min(
      slow > 12 ? 1 : 2,
      Math.max(1.35, devicePixelRatio),
      Math.sqrt(3200000 / (width * height)),
    );
    const target = program ? canvas : still;
    target.width = Math.ceil(width * ratio);
    target.height = Math.ceil(height * ratio);
    if (low !== simple || !lines) {
      low = simple;
      lines = paths();
      if (program) {
        const data = [];
        for (const { points, ink } of lines)
          for (let i = 1; i < points.length; i++)
            data.push(...points[i - 1], ...points[i], ink);
        count = data.length / 9;
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      }
    }
  }
  function draw(time) {
    const {
      rot,
      rows,
      d,
      project,
      cx,
      cy,
      k: fit,
    } = view(time * 0.48, width / height, lines);
    const aspect = width / height;
    const zoom = Math.min(2.08, 1.52 + 0.36 * Math.abs(Math.log(aspect)));
    const k = fit * zoom;
    if (!program) {
      const ctx = still.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, still.width, still.height);
      ctx.translate(still.width / 2, still.height / 2);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = still.height / height;
      for (const { points, ink } of lines) {
        if (ink > 1) {
          if (ink === 3) {
            const [x, y, z] = project(points[0]);
            ctx.fillStyle =
              "rgba(255,166,64," +
              Math.min(0.82, Math.max(0.12, 0.38 + z * 0.2)) +
              ")";
            ctx.beginPath();
            ctx.arc(
              ((x - cx) * k * still.height) / 2,
              ((cy - y) * k * still.height) / 2,
              (1.8 * still.height) / height,
              0,
              2 * Math.PI,
            );
            ctx.fill();
          }
          continue;
        }
        ctx.beginPath();
        for (const p of points) {
          const [x, y] = project(p);
          ctx.lineTo(
            ((x - cx) * k * still.height) / 2,
            ((cy - y) * k * still.height) / 2,
          );
        }
        const depth = project(points[0])[2] + project(points[1])[2];
        ctx.globalAlpha = Math.max(0.09, Math.min(0.76, 0.27 + 0.12 * depth));
        ctx.strokeStyle = ink > 0.5 ? "#5049de" : "#24dfff";
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      return;
    }
    const loc = (name) => gl.getUniformLocation(program, name);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    for (const [name, m] of [
      ["rotation", rot],
      ["camera", rows],
    ])
      gl.uniformMatrix4fv(
        loc(name),
        false,
        m[0].flatMap((_, i) => m.map((r) => r[i])),
      );

    gl.uniform2f(loc("size"), canvas.width, canvas.height);
    gl.uniform2f(loc("center"), cx, cy);
    gl.uniform1f(loc("scale"), (k * canvas.height) / 2);
    gl.uniform1f(loc("d"), d);
    gl.uniform1f(loc("width"), ((low ? 5.8 : 6.9) * canvas.height) / height);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
  }
  let time = 0,
    frame,
    last,
    slow = 0,
    paused = true;
  function tick(now) {
    if (!last) last = now;
    const dt = now - last;
    if (dt >= 32) {
      if (dt > 55 && ++slow === 13) resize(true);
      time += Math.min(dt, 80) / 1000;
      draw(time);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!paused && !document.hidden && program)
      frame = requestAnimationFrame(tick);
  }
  function fit() {
    resize(!program || slow > 12 || canvas.clientWidth < 620);
    draw(time);
  }
  function reset() {
    clear();
    lines = null;
    if (gl && !gl.isContextLost())
      try {
        init();
      } catch (e) {
        console.warn(e);
        clear();
      }
    canvas.style.visibility = program ? "visible" : "hidden";
    still.hidden = !!program;
    failed(!program);
    fit();
    run();
  }
  function lost(e) {
    e.preventDefault();
    reset();
  }
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", reset);
  document.addEventListener("visibilitychange", run);
  const observer = new ResizeObserver(fit);
  observer.observe(canvas);
  reset();
  return {
    pause(value) {
      paused = value;
      run();
    },
    dispose() {
      paused = true;
      run();
      observer.disconnect();
      clear();
      document.removeEventListener("visibilitychange", run);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", reset);
    },
  };
}
