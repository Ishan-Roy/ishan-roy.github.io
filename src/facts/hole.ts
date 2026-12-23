import { BLACKHOLE, grain } from "./blackhole";
import { above, BEND, clamp, COOL, NARROW, ROLL, SINK, smooth, SWAY, TILT, WHIRL, type Mouth } from "./flow";

/**
 * What cannot be done with elements: the page colour that runs into the hole or comes out as lava, and the hole itself
 * with its disc of hot gas. The hole has one canvas: small in its button, and as large as the window during the show.
 */
export interface Moment {
  out: boolean;
  /** how far everything has been pulled in, or how far the lava has come: 0 to 1 */
  p: number;
  /** how far the hole has opened */
  open: number;
  /** seconds since the start */
  t: number;
  /** 0 business (blue), 1 IT (coffee) */
  side: number;
  ground: readonly number[];
}
/** `px`: pixels to one radius of the hole. `outer`: how many of those the disc reaches. */
interface Look {
  px: number;
  outer: number;
  power: number;
  /** how high the lava stands in it, and how hot that is */
  molten: number;
  hot: number;
  /** light that spills over what is around it */
  glow: number;
}
/** The picture in the button is made to be this wide. On a phone facts.css has it smaller. */
const ART = 80;
/** How bright it is when left alone. */
export const CALM = 1.35;
const REST: Look = { px: 3.8, outer: 9.4, power: CALM, molten: 0, hot: 0, glow: 0 };

const HEAD = `#version 300 es
precision highp float;
uniform vec2 uSize, uHole;
uniform float uDpr, uTime, uOpen, uBlue, uP, uCore, uRim;
uniform bool uOut;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 1.7) * 0.15; }

/** From the window to the plane of the disc and back. The same as above() and seen() in flow.ts. */
const vec2 LIE = vec2(${Math.cos(ROLL).toFixed(5)}, ${Math.sin(ROLL).toFixed(5)});
const float K2 = ${(NARROW ** 2).toFixed(4)};
const float SWAY2 = ${(SWAY ** 2).toFixed(2)};
float narrow(float r2) { float c2 = uCore * uCore * SWAY2; return sqrt((r2 + K2 * c2) / (r2 + c2)); }
vec2 above(vec2 d) {
  vec2 q = vec2(d.x * LIE.x - d.y * LIE.y, d.x * LIE.y + d.y * LIE.x), s = q * q;
  float c2 = uCore * uCore * SWAY2, b = K2 * c2 - s.x - s.y;
  return vec2(q.x, q.y / narrow((sqrt(b * b + 4.0 * c2 * (K2 * s.x + s.y)) - b) * 0.5));
}
vec2 seen(vec2 q) {
  q.y *= narrow(dot(q, q));
  return vec2(q.x * LIE.x + q.y * LIE.y, q.y * LIE.x - q.x * LIE.y);
}
`;

/** Water running into a hole, traced back to where it came from. The same as sink() in flow.ts. */
const TRACE = `
/** half a step of colour, more or less: without it soft light would show rings */
float grain() { return (hash(gl_FragCoord.xy) - 0.5) / 255.0; }
uniform float uReach;
float whirl(float r) { return log(1.0 + (uCore / r) * (uCore / r)) * 0.5; }
float loose() { return smoothstep(0.0, 0.12, uP); }
/** \`q\`: the place in the plane of the disc. \`edge\`: how far inside the page it began, in pixels. */
void trace(vec2 q, out float r0, out vec2 ray, out vec2 from, out float edge) {
  float r = max(1.0, length(q));
  r0 = pow(pow(r, ${SINK.toFixed(2)}) + pow(uReach * 1.02, ${SINK.toFixed(2)}) * uP, 1.0 / ${SINK.toFixed(2)});
  float a = atan(q.y, q.x) + ${WHIRL.toFixed(2)} * (whirl(r) - whirl(r0)) + ${BEND.toFixed(2)} * (1.0 - r / r0);
  ray = vec2(cos(a), sin(a));
  from = uHole + seen(ray * r0);
  // the edge is liquid, not cut out with scissors
  float wave = (sin(from.x / 47.0 + from.y / 71.0 + uTime * 2.0) + sin(from.x / 23.0 - from.y / 31.0 - uTime * 3.0) * 0.5) * 11.0;
  vec2 e = min(from, uSize - from);
  edge = min(e.x, e.y) + (wave - 10.0) * loose();
}
`;

/** The page colour. Everything is in window pixels from the top left. */
const FIELD = `${HEAD}${TRACE}
uniform vec3 uGround;
uniform float uFar, uLight;
out vec4 color;

/** The page as the style sheet paints it: a pool of light on coffee, darker edges on blue. See .light in base.css. */
vec3 page(vec2 p) {
  vec3 c = uGround;
  float a = length((p - vec2(0.2 * uSize.x, 0.0)) / vec2(1.2 * uSize.x, 1.3 * uLight));
  vec3 warm = mix(vec3(0.973, 0.875, 0.729), vec3(0.925, 0.792, 0.627), clamp(a / 0.32, 0.0, 1.0));
  warm = mix(warm, vec3(0.863, 0.698, 0.514), clamp((a - 0.32) / 0.3, 0.0, 1.0));
  c = mix(c, warm, (1.0 - uBlue) * (1.0 - clamp((a - 0.62) / 0.3, 0.0, 1.0)));
  float b = length((p - vec2(0.58 * uSize.x, 0.42 * uLight)) / vec2(0.85 * uSize.x, uLight));
  vec3 deep = mix(vec3(0.051, 0.184, 0.62), vec3(0.031, 0.125, 0.435), clamp((b - 0.74) / 0.26, 0.0, 1.0));
  return mix(c, deep, uBlue * clamp((b - 0.28) / 0.46, 0.0, 1.0));
}
vec4 drained(vec2 p) {
  vec2 q = above(p - uHole), ray, from;
  float r = max(1.0, length(q)), r0, edge, loose = loose();
  trace(q, r0, ray, from, edge);
  float w = max(fwidth(edge), 0.001);
  float cover = uP <= 0.0 ? 1.0 : clamp(edge / w + 0.5, 0.0, 1.0);
  vec3 c = page(clamp(from, vec2(0), uSize));
  // the same amount of colour in less room is darker, and it is torn into threads as it speeds up
  float quick = loose * smoothstep(uReach * 0.75, 0.0, r);
  float thread = noise(ray * 7.0 + r0 / 300.0) * 0.55 + noise(ray * 19.0 - r0 / 170.0 + 9.0) * 0.45;
  float fold = (smoothstep(0.3, 0.75, thread) - 0.35) * quick;
  vec3 dark = mix(vec3(0.17, 0.075, 0.03), vec3(0.02, 0.045, 0.2), uBlue);
  c = mix(c, dark, clamp(0.96 * smoothstep(uRim * 4.2, uRim * 0.9, r) * loose + fold * 0.6, 0.0, 0.96));
  // then it gets so hot that it glows, in the same light as the disc it falls into
  float heat = smoothstep(uRim * 3.6, uRim * 0.7, r) * loose;
  float fire = heat * heat * (0.12 + 1.5 * smoothstep(0.7, 0.95, uP) + 3.4 * smoothstep(0.42, 0.78, thread)) + 0.35 * quick * smoothstep(0.6, 0.8, thread);
  c += (1.0 - c) * (1.0 - exp(-fire * vec3(1.0, 0.55, 0.17) * 1.5));
  cover *= mix(1.0, smoothstep(uRim * 0.34, uRim * 0.7, r), loose);
  c *= 1.0 - 0.22 * loose * exp(-max(edge, 0.0) / 26.0);
  float shade = (1.0 - cover) * exp(edge / 20.0) * 0.2 * loose * smoothstep(1.0, 0.55, uP) * smoothstep(uRim, uRim * 1.6, r);
  return vec4(c * cover, cover) + vec4(vec3(0.12, 0.07, 0.03) * shade, shade);
}

float run(vec2 d) { return length(vec2(d.x, d.y * (d.y > 0.0 ? 0.74 : 1.6))); }
/** Time since the edge of the lava came past. The same as since() in flow.ts. */
float since(vec2 p) {
  vec2 v = p - uHole;
  float d = run(v) / uFar, a = atan(v.y, v.x);
  float fingers = 0.45 * sin(9.0 * a + 1.6 * sin(d * 5.0)) + 0.25 * sin(17.0 * a - 2.3 + 2.0 * sin(d * 8.0)) + 0.3 * sin(v.x / 97.0 + 1.6 * sin(v.y / 83.0));
  float at = max(0.0, (d + 0.1 * fingers * smoothstep(0.02, 0.34, d) + 0.04) / 1.16);
  return uP * ${(1 + COOL).toFixed(2)} - at;
}
vec4 lava(vec2 p) {
  float s = since(p);
  vec2 v = p - uHole;
  float r = length(v);
  float w = max(fwidth(s), 1e-5);
  float cover = uP >= 1.0 ? 1.0 : uP <= 0.0 ? 0.0 : clamp(s / w + 0.5, 0.0, 1.0);
  float heat = 1.0 - clamp(s / ${COOL.toFixed(2)}, 0.0, 1.0);
  // it moves away from the crater, and a skin forms on it that tears open again
  vec2 flow = p - v / max(r, 1.0) * uTime * 90.0;
  float rough = fbm(flow / 58.0 + fbm(flow / 90.0) * 1.6);
  float vein = 1.0 - smoothstep(0.0, 0.1, abs(rough - 0.5));
  float t = clamp(heat * 1.02 + (rough - 0.5) * 0.5 * smoothstep(1.0, 0.75, heat) * smoothstep(0.0, 0.3, heat) + vein * 0.24 * smoothstep(0.05, 0.4, heat), 0.0, 1.0);
  vec3 base = page(p);
  vec3 crust = mix(vec3(0.42, 0.2, 0.09), vec3(0.05, 0.08, 0.32), uBlue);
  vec3 c = mix(base, crust, smoothstep(0.02, 0.24, t));
  c = mix(c, vec3(0.75, 0.2, 0.03), smoothstep(0.26, 0.46, t));
  c = mix(c, vec3(1.0, 0.5, 0.08), smoothstep(0.46, 0.7, t));
  c = mix(c, vec3(1.0, 0.78, 0.26), smoothstep(0.7, 0.9, t));
  c = mix(c, vec3(1.0, 0.95, 0.72), smoothstep(0.92, 1.0, t));
  // a thick, rounded edge with light on it
  float bead = clamp(s / 0.035, 0.0, 1.0);
  float high = sqrt(1.0 - (1.0 - bead) * (1.0 - bead)) * 26.0 + rough * 16.0 * heat;
  vec3 n = normalize(vec3(-dFdx(high), dFdy(high), 1.0 / uDpr));
  float lit = dot(n, normalize(vec3(-0.5, 0.65, 0.75)));
  c *= mix(1.0, 0.72 + 0.42 * lit, heat);
  c += vec3(1.0, 0.86, 0.55) * pow(max(lit, 0.0), 14.0) * 0.5 * smoothstep(0.3, 0.8, heat);
  // its glow and shadow on the paper ahead of it
  float ahead = exp(s / 0.016) * 0.34 + exp(s / 0.06) * 0.2;
  float shade = (1.0 - cover) * ahead * smoothstep(0.0, 0.04, uP);
  vec3 halo = mix(vec3(0.45, 0.16, 0.02), vec3(1.0, 0.62, 0.2), exp(s / 0.03) * 0.4);
  return vec4(c * cover, cover) + vec4(halo * shade, shade);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y * uDpr - gl_FragCoord.y) / uDpr;
  color = (uOut ? lava(p) : drained(p)) + grain();
}`;

/** The hole and its disc. More than one look per pixel, or the fine threads would crawl. */
const HOLE = `${HEAD}${TRACE}
uniform vec2 uAt;
uniform float uPx;
uniform int uFine;
out vec4 color;
${BLACKHOLE}
void main() {
  color = vec4(0.0);
  float veil = 0.0;
  if (uFall > 0.0) {
    // what falls in comes from the front, so it hides the lower half of the ring
    vec2 q = above(vec2(gl_FragCoord.x - uAt.x, uAt.y - gl_FragCoord.y) / uDpr), ray, from;
    float r0, edge;
    trace(q, r0, ray, from, edge);
    veil = uFall * smoothstep(-2.0, 2.0, edge) * smoothstep(0.0, 0.25, q.y / max(length(q), 1.0)) * smoothstep(uRim * 0.3, uRim * 0.6, length(q));
  }
  for (int i = 0; i < uFine; i++) for (int j = 0; j < uFine; j++) color += blackhole((gl_FragCoord.xy - 0.5 + (vec2(i, j) + 0.5) / float(uFine) - uAt) / uPx, veil);
  color /= float(uFine * uFine);
  color += grain();
}`;

/** Gold dust going in, glowing drops coming out: short streaks, from where it was a moment ago to where it is. */
const DUST = `${HEAD}
in vec4 aSeed;
uniform float uPx, uSpray;
out vec4 vColor;
out vec3 vAt;
flat out float vLong;

/** round the hole and in, in the plane of the disc; what passes behind the hole is seen bent over it */
vec3 falling(float t) {
  float k = clamp(fract(uTime * (0.55 + aSeed.y * 0.6) + aSeed.x) - t, 0.0, 1.0);
  float r = mix(uRim * (1.15 + aSeed.w * aSeed.w * 1.9), uPx * 2.8, pow(k, 0.7));
  float a = aSeed.z * 6.2831853 + 2.3 * log(r / uRim) - (uTime - t) * 1.5;
  vec2 q = vec2(cos(a), sin(a)) * r, d = seen(q);
  float b = max(length(d), 0.1), behind = max(0.0, -q.y);
  float lens = (b + sqrt(b * b + 8.0 * uPx * behind)) * 0.5;
  float lit = (q.y < 0.0 ? smoothstep(2.6, 2.9, lens / uPx) : 1.0) * (0.55 + 0.45 * sin(uTime * (14.0 + aSeed.y * 20.0) + aSeed.x * 40.0));
  return vec3(uHole + d * lens / b, lit * smoothstep(0.0, 0.25, k) * smoothstep(1.0, 0.92, k));
}
vec2 thrown(float age) {
  float a = -1.5708 + (aSeed.z - 0.62) * 2.5, v = 190.0 + aSeed.w * aSeed.w * 620.0;
  return uHole + vec2(cos(a) * v * 0.9, sin(a) * v * 0.62) * age + vec2(0.0, 450.0 * age * age);
}
void main() {
  vec2 head, tail; float size;
  if (uOut) {
    float born = aSeed.x * aSeed.x * uSpray + 0.22, age = uTime - born, life = 0.7 + aSeed.y * 0.9;
    float left = clamp(1.0 - age / life, 0.0, 1.0);
    head = thrown(age);
    tail = thrown(max(0.0, age - 0.035));
    size = age < 0.0 || left <= 0.0 ? 0.0 : (0.7 + aSeed.y * aSeed.y * 2.0) * (0.4 + 0.6 * left);
    vec3 c = mix(vec3(0.72, 0.16, 0.02), vec3(1.0, 0.62, 0.14), smoothstep(0.0, 0.5, left));
    vColor = vec4(mix(c, vec3(1.0, 0.95, 0.72), smoothstep(0.6, 1.0, left)), smoothstep(0.0, 0.25, left) * smoothstep(0.0, 0.07, age));
  } else {
    vec3 now = falling(0.0), before = falling(0.018);
    head = now.xy; tail = before.xy;
    size = (0.6 + aSeed.y * 0.8) * min(uOpen, 1.0);
    vColor = vec4(mix(vec3(1.0, 0.72, 0.28), vec3(1.0, 0.96, 0.82), aSeed.y), now.z * min(uOpen, 1.0) * smoothstep(1.0, 0.9, uP));
  }
  vec2 way = head - tail;
  vLong = length(way);
  way = vLong > 0.01 ? way / vLong : vec2(1.0, 0.0);
  float end = float(gl_VertexID >> 1), edge = float(gl_VertexID & 1) * 2.0 - 1.0;
  vAt = vec3(mix(-size, vLong + size, end), edge * size, size);
  vec2 p = tail + way * vAt.x + vec2(-way.y, way.x) * vAt.y;
  gl_Position = vec4(p.x / uSize.x * 2.0 - 1.0, 1.0 - p.y / uSize.y * 2.0, 0.0, 1.0);
}`;
const DOT = `#version 300 es
precision highp float;
in vec4 vColor;
in vec3 vAt;
flat in float vLong;
out vec4 color;
void main() {
  float d = length(vec2(vAt.x - clamp(vAt.x, 0.0, vLong), vAt.y)) / max(vAt.z, 0.001);
  float a = smoothstep(1.0, 0.35, d) * vColor.a * mix(0.15, 1.0, clamp(vAt.x / max(vLong, 0.01), 0.0, 1.0));
  color = vec4(vColor.rgb * a, a);
}`;
const FLAT = `#version 300 es
in vec2 aAt; void main() { gl_Position = vec4(aAt, 0.0, 1.0); }`;

type Values = Record<string, number | boolean | readonly number[]>;

function layer(z: number) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false })!;
  if (!gl) throw new Error("no WebGL");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const size = { w: 0, h: 0, dpr: 1 };

  /** `each`: the numbers belong to one streak of four corners, not to a corner. Compiling goes on while the page does. */
  function program(vertex: string, fragment: string, data: Float32Array, width: number, each = false) {
    const p = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, each ? "aSeed" : "aAt");
    gl.linkProgram(p);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, width, gl.FLOAT, false, 0, 0);
    if (each) gl.vertexAttribDivisor(0, 1);
    const places = new Map<string, WebGLUniformLocation | null>();
    return (values: Values) => {
      if (!places.size && !gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)).join("") || "no program");
      gl.useProgram(p);
      gl.bindVertexArray(vao);
      for (const [name, v] of Object.entries({ uSize: [size.w, size.h], uDpr: size.dpr, ...values })) {
        if (!places.has(name)) places.set(name, gl.getUniformLocation(p, name));
        const u = places.get(name)!;
        if (typeof v === "boolean" || name === "uFine") gl.uniform1i(u, Number(v));
        else if (typeof v === "number") gl.uniform1f(u, v);
        else if (v.length === 2) gl.uniform2fv(u, v as number[]);
        else gl.uniform3fv(u, v as number[]);
      }
      if (each) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, data.length / width);
      else gl.drawArrays(gl.TRIANGLES, 0, data.length / width);
    };
  }
  return {
    canvas, gl, program, size,
    fit(w: number, h: number, dpr: number) {
      if (size.w === w && size.h === h && size.dpr === dpr) return;
      Object.assign(size, { w, h, dpr });
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    clear() {
      gl.disable(gl.SCISSOR_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    /** over the whole window */
    spread(sharp: number) {
      this.fit(innerWidth, innerHeight, Math.min(devicePixelRatio || 1, sharp));
      canvas.className = "show";
      canvas.style.cssText = `z-index: ${z}`;
      document.body.append(canvas);
    },
  };
}
const SCREEN = new Float32Array([-1, -1, 3, -1, -1, 3]);
const SEEDS = 260;

export function createHole() {
  const over = layer(30);
  grain(over.gl);
  const hole = over.program(FLAT, HOLE, SCREEN, 2);
  let under: ReturnType<typeof layer> | undefined;
  let field: ReturnType<ReturnType<typeof layer>["program"]>;
  let dust: typeof field;
  let mouth: Mouth, tall: number;
  let spin = 0, then = 0;
  /** pixels to one radius while it is at rest, and how bright it was last */
  let small = REST.px, lit = CALM;

  /** The gas turns by the clock, whatever else is going on. */
  function turn(speed: number) {
    const now = performance.now();
    spin += Math.min(0.05, Math.max(0, now - then) / 1000) * speed;
    then = now;
  }
  function picture(x: number, y: number, { px, outer, power, molten, hot, glow }: Look, stream: Values = { uFall: 0, uFeed: 0 }) {
    const { gl, canvas, size: { dpr } } = over;
    const at = [x * dpr, canvas.height - y * dpr];
    // only the square round the hole has to be worked out
    const box = px * outer * (glow > 0 ? 1.9 : 1.06) * dpr;
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(Math.floor(at[0] - box), Math.floor(at[1] - box), Math.ceil(box * 2), Math.ceil(box * 2));
    hole({ uAt: at, uPx: px * dpr, uFine: px * dpr < 9 ? 3 : 2, uSpin: spin, uPower: power, uTilt: TILT, uRoll: ROLL, uOuter: outer, uMolten: molten, uHot: hot, uGlow: glow, ...stream });
    gl.disable(gl.SCISSOR_TEST);
  }

  return {
    canvas: over.canvas,
    /** Gets ready for the show, so that nothing has to be made at the moment of the press. */
    warm() {
      if (under) return;
      under = layer(-1);
      field = under.program(FLAT, FIELD, SCREEN, 2);
      const seeds = Float32Array.from({ length: SEEDS * 4 }, (_, i) => Math.abs((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1));
      dust = over.program(DUST, DOT, seeds, 4, true);
    },
    /** Small, in its button. */
    settle(home: HTMLElement) {
      under?.canvas.remove();
      under?.fit(1, 1, 1);
      over.canvas.className = "";
      over.canvas.style.cssText = "";
      home.append(over.canvas);
    },
    idle(speed: number, power: number) {
      const wide = over.canvas.offsetWidth || ART;
      over.fit(wide, wide, Math.max(1, Math.min(devicePixelRatio || 1, 3)));
      turn(speed);
      over.clear();
      small = (REST.px * wide) / ART;
      lit = power;
      picture(wide / 2, wide / 2, { ...REST, px: small, power });
    },
    /** `light` is the height of the page's light: 100lvh. `wide`: the size of the picture it starts from. */
    spread(at: Mouth, light: number, wide: number) {
      this.warm();
      mouth = at;
      tall = light;
      small = (REST.px * wide) / ART;
      under!.spread(1.5);
      over.spread(2);
    },
    draw(m: Moment) {
      const o = m.open;
      const outer = REST.outer, px = small + (mouth.rim / outer - small) * o;
      // the last of it goes in with a flash
      const flash = m.out ? 0 : smooth(0.9, 0.995, m.p) * clamp(o);
      // where the stream reaches the disc: the way of what comes from the furthest corner
      const [x, y] = above(-mouth.x, innerHeight - mouth.y, mouth.core);
      const fall = m.out ? 0 : smooth(0, 0.12, m.p) * smooth(1, 0.94, m.p);
      const feed = Math.atan2(y, x) - WHIRL * Math.log(1 + (mouth.core / mouth.rim) ** 2) / 2 - BEND;
      const all = { uHole: [mouth.x, mouth.y], uOut: m.out, uTime: m.t, uOpen: o, uBlue: 1 - m.side, uP: m.p, uCore: mouth.core, uRim: mouth.rim, uReach: mouth.reach };
      under!.clear();
      field({ ...all, uGround: m.ground.map((c) => c / 255), uFar: mouth.far, uLight: tall });
      turn(0.55 + 2.6 * o);
      over.clear();
      picture(mouth.x, mouth.y, { px, outer, power: lit + ((m.out ? 2.6 : 1.5) - lit) * o + flash, molten: m.out ? smooth(0.1, 0.8, o) * smooth(0.92, 0.66, m.p) : 0, hot: smooth(0.6, 0.15, m.p), glow: (m.out ? 0.7 : 0.12) * clamp(o) + 0.75 * flash }, { ...all, uFall: fall, uFeed: m.out ? 0 : smooth(0.05, 0.3, m.p) * smooth(1.02, 0.9, m.p), uJoin: feed });
      dust({ ...all, uPx: px, uSpray: 1.35 });
    },
    end() {
      for (const l of [under, over]) {
        l?.canvas.remove();
        l?.gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    },
  };
}
export type Hole = ReturnType<typeof createHole>;
