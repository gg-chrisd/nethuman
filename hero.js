// Hero: a breathing point-cloud sphere with an orbit ring, in raw WebGL2.
// A few "hot" nodes glow in the accent colour. No dependencies.

const canvas = document.querySelector(".hero__canvas");
const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: false });
const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");

if (gl) init();
else canvas.remove();

function init() {
  const vert = `#version 300 es
  in vec3 aPos;
  in float aSeed;
  uniform float uTime, uAspect, uScroll, uDpr, uScale, uDim;
  uniform vec2 uMouse, uOffset;
  out float vAlpha;
  out float vHot;

  mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0, -s, 0, 1, 0, s, 0, c); }
  mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1, 0, 0, 0, c, s, 0, -s, c); }

  void main() {
    vec3 p = aPos;
    float n = sin(p.x * 3.0 + uTime * 0.6 + aSeed * 6.283)
            * sin(p.y * 4.0 - uTime * 0.4)
            * sin(p.z * 3.5 + uTime * 0.5);
    p *= 1.0 + n * 0.09 + uScroll * 0.9 * aSeed;
    p = rotX(0.35 + uMouse.y * 0.25) * rotY(uTime * 0.07 + uMouse.x * 0.6) * p;

    float z = p.z + 3.4;
    vec2 proj = p.xy / z * 2.3 * uScale;
    proj.x /= uAspect;
    gl_Position = vec4(proj + uOffset, 0.0, 1.0);

    float depth = 1.0 - smoothstep(2.3, 4.6, z);
    vHot = step(0.988, aSeed);
    gl_PointSize = (1.3 + depth * 2.4 + vHot * 3.5) * uDpr;
    vAlpha = (0.2 + depth * 0.95) * (1.0 - uScroll * 0.8) * uDim;
  }`;

  const frag = `#version 300 es
  precision highp float;
  in float vAlpha;
  in float vHot;
  uniform float uTime;
  out vec4 outColor;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = (1.0 - smoothstep(0.05, 0.5, d)) * vAlpha;
    vec3 base = vec3(0.91, 0.914, 0.894);
    vec3 hot = vec3(1.0, 0.353, 0.122);
    float pulse = 0.6 + 0.4 * sin(uTime * 2.0 + gl_FragCoord.x * 0.05);
    outColor = vec4(mix(base, hot, vHot), a * mix(0.75, pulse, vHot));
  }`;

  const program = link(compile(gl.VERTEX_SHADER, vert), compile(gl.FRAGMENT_SHADER, frag));
  gl.useProgram(program);

  // Geometry: fibonacci sphere + tilted orbit ring
  const SPHERE = 5200, RING = 900;
  const pos = new Float32Array((SPHERE + RING) * 3);
  const seed = new Float32Array(SPHERE + RING);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < SPHERE; i++) {
    const y = 1 - (i / (SPHERE - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const t = golden * i;
    pos.set([Math.cos(t) * r, y, Math.sin(t) * r], i * 3);
    seed[i] = Math.random();
  }
  const tilt = 0.42;
  for (let j = 0; j < RING; j++) {
    const i = SPHERE + j;
    const t = (j / RING) * Math.PI * 2;
    const R = 1.55 + (Math.random() - 0.5) * 0.04;
    const x = Math.cos(t) * R, z = Math.sin(t) * R;
    pos.set([x, z * Math.sin(tilt), z * Math.cos(tilt)], i * 3);
    seed[i] = Math.random() * 0.9; // ring never "hot"
  }
  buffer("aPos", pos, 3);
  buffer("aSeed", seed, 1);

  const u = Object.fromEntries(
    ["uTime", "uAspect", "uScroll", "uDpr", "uScale", "uDim", "uMouse", "uOffset"].map((n) => [n, gl.getUniformLocation(program, n)])
  );

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

  let dpr = 1, aspect = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    aspect = w / h;
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  addEventListener("resize", resize);
  resize();

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", (e) => {
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  // `still` tracks the live reduced-motion preference: one static frame when set,
  // continuous rendering (while the canvas is visible) when not.
  let visible = true, running = false, still = motionQuery.matches;
  const loop = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) loop(); }).observe(canvas);
  motionQuery.addEventListener("change", (e) => { still = e.matches; loop(); });
  addEventListener("resize", () => { if (still) loop(); });

  const start = performance.now();
  function frame(now) {
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    const scroll = Math.min(1, scrollY / innerHeight);
    const wide = aspect > 1.1;

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.uTime, still ? 8 : (now - start) / 1000);
    gl.uniform1f(u.uAspect, aspect);
    gl.uniform1f(u.uScroll, scroll);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform2f(u.uMouse, mouse.x, mouse.y);
    gl.uniform1f(u.uScale, wide ? 1 : Math.max(0.55, aspect * 1.15));
    gl.uniform2f(u.uOffset, wide ? 0.48 : 0, wide ? 0 : 0.42);
    // On narrow screens the sphere sits behind the text, so dim it to keep the label readable.
    // Brightness falls off roughly with the cube of alpha (blend + unpremultiplied canvas),
    // so 0.8 shows at about half brightness.
    gl.uniform1f(u.uDim, wide ? 1 : 0.8);
    gl.drawArrays(gl.POINTS, 0, SPHERE + RING);

    if (visible && !still) requestAnimationFrame(frame);
    else running = false;
  }
  loop();

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function link(vs, fs) {
    const p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  function buffer(name, data, size) {
    const loc = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
  }
}
