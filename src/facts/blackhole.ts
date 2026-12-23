/**
 * A black hole as light would show it. Everything is measured in its own radius: 1 is the point of no return.
 *
 * A ray of light that passes it stays in one plane, and in that plane its path is u'' = 1.5 u² - u, with u = 1 / distance.
 * So for every pixel the ray is followed back round the hole, and wherever it cuts through the flat disc of hot gas, that
 * gas is what can be seen there. The far side of the disc bends up over the shadow by itself, and so does the thin ring.
 *
 * public/assets/images/hole.webp is a still of this, at spin 0.
 */
export const BLACKHOLE = `
uniform highp sampler3D uNoise;
uniform float uSpin, uPower, uTilt, uRoll, uOuter, uMolten, uHot, uGlow;
/** how much falls in, how much of that lights up the disc, and at which angle it gets there */
uniform float uFall, uFeed, uJoin;
const float PI = 3.14159265;
/** where the gas can no longer keep its orbit and falls in */
const float INNER = 2.7;
/** a ray aimed closer than this does not come out again */
const float SHADOW = 2.598;

vec2 along(vec2 s, float angle) {
  const int N = 18;
  float h = angle / float(N);
  for (int i = 0; i < N; i++) {
    s.y += 0.5 * h * (1.5 * s.x - 1.0) * s.x;
    s.x += h * s.y;
    s.y += 0.5 * h * (1.5 * s.x - 1.0) * s.x;
    if (s.x >= 1.0) return vec2(2.0, 0.0);
    if (s.x <= 0.0) return vec2(-1.0, 0.0);
  }
  return s;
}

float noise3(vec3 p) {
  vec3 i = floor(p), f = p - i;
  return texture(uNoise, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 32.0).r;
}
/** Threads of gas, drawn out along their orbit. The last number is how many sparks fly there. */
vec2 threads(float r, float a, float seed) {
  float l = log(r);
  a -= 2.1 * l;
  vec2 e = vec2(cos(a), sin(a));
  float swell = noise3(vec3(e * 1.3, l * 2.2 + seed));
  l += (swell - 0.5) * 0.22;
  float n = swell * 0.42;
  n += noise3(vec3(e * 3.4, l * 9.0 + seed * 1.7)) * 0.32;
  n += noise3(vec3(e * 8.0, l * 24.0 + seed * 2.3)) * 0.18;
  float fine = noise3(vec3(e * 15.0, l * 55.0 + seed * 3.1));
  return vec2(n + fine * 0.08, smoothstep(0.84, 0.97, fine));
}
/** The closer in, the faster round. Two takes that fade into each other, or it would wind itself up for ever. */
vec2 gas(float r, float a) {
  float w = 9.0 * pow(r, -1.5), t = uSpin / 5.0;
  float k0 = fract(t), k1 = fract(t + 0.5);
  vec2 n0 = threads(r, a + w * (k0 - 0.5) * 5.0, mod(floor(t), 9.0) * 7.0), n1 = threads(r, a + w * (k1 - 0.5) * 5.0, mod(floor(t + 0.5), 9.0) * 7.0 + 31.0);
  return mix(n0, n1, abs(k0 * 2.0 - 1.0));
}

/** Light and cover of the disc where a ray cuts through it. */
vec2 disc(float r, float a) {
  vec2 g = gas(r, a);
  float x = r / INNER, n = smoothstep(0.26, 0.74, g.x);
  float edge = smoothstep(1.0, 1.1, x) * smoothstep(uOuter, uOuter * 0.72, r + (0.5 - n) * uOuter * 0.3);
  // white hot where it is about to fall in, and quickly cooler further out
  float heat = pow(x, -3.0) * (0.12 + 1.7 * n * n + 1.4 * g.y) * smoothstep(uOuter, uOuter * 0.5, r);
  // the side that turns towards us is brighter and whiter, the other one dimmer and redder
  float speed = sqrt(0.5 / (r - 1.0));
  float shift = sqrt(1.0 - 1.5 / r) / (1.0 + speed * cos(a) * cos(uTilt));
  float light = heat * pow(shift, 2.6) * 14.0;
  if (uFeed > 0.0) {
    // a bright wave from where the stream lands, that winds on inwards and fades
    float past = mod(uJoin - 2.1 * log(uOuter / r) - a + 0.35, 2.0 * PI) - 0.35;
    float crest = past < 0.0 ? exp(past * 14.0) : exp(-past * 0.75);
    light += uFeed * crest * edge * (0.5 + 1.8 * n) * 1.3;
    edge = max(edge, uFeed * crest * smoothstep(uOuter, uOuter * 0.9, r) * step(INNER, r) * 0.9);
  }
  return vec2(light, 0.6 + 0.4 * n) * edge;
}

/** p from the middle, y up. The veil hides what is behind the front of the disc. The colour already has its cover in it. */
vec4 blackhole(vec2 p, float veil) {
  vec2 level = p / SHADOW;
  float b = max(length(p), 0.02), cr = cos(uRoll), sr = sin(uRoll);
  p = mat2(cr, -sr, sr, cr) * p;
  // when it is at work its light spills over the page around it
  float spill = uGlow * exp(-max(0.0, length(p * vec2(0.75, 1.3)) - 3.4) * 0.42) * smoothstep(1.9, 1.2, b / uOuter);
  vec4 halo = vec4(mix(vec3(1.0, 0.74, 0.3), vec3(1.0, 0.55, 0.14), uMolten), 1.0) * spill;
  if (b > uOuter * 1.05) return halo;
  float up = p.y / b, side = p.x / b;
  float ct = cos(uTilt), st = sin(uTilt);
  vec2 s = vec2(0.0, 1.0 / b);
  float angle = 0.0, light = 0.0, through = 1.0, front = 1.0;
  bool gone = false;
  for (int n = 0; n < 3; n++) {
    if (!gone) {
      float turn = n == 0 ? atan(st, -up * ct) : PI;
      s = along(s, turn);
      angle += turn;
      gone = s.x <= 0.0 || s.x >= 1.0;
      float r = gone ? 0.0 : 1.0 / s.x;
      if (r > INNER && r < uOuter) {
        vec2 d = disc(r, atan(cos(angle) * ct - sin(angle) * up * st, sin(angle) * side));
        // under the shadow only the dense inside of the disc shows: a thin arc with a soft edge
        if (n > 0) d *= smoothstep(uOuter * 0.6, INNER * 1.15, r);
        light += through * d.x;
        through *= 1.0 - d.y;
      }
    }
    if (n == 0) {
      front = through;
      through *= 1.0 - veil;
    }
  }
  float w = fwidth(b);
  float shadow = 1.0 - smoothstep(SHADOW - w, SHADOW + w, b);
  // light that went round more than once: a ring as thin as a hair. Lava in the shadow outshines it.
  light += through * (1.0 - shadow) * exp(-(b - SHADOW) * 9.0) * 2.2 * (1.0 - 0.55 * side) * (1.0 - uMolten);
  light *= uPower;
  light /= 1.0 + 0.03 * light; // or all of it would burn out to white
  vec3 c = 1.0 - exp(-light * vec3(1.0, 0.55, 0.17));
  // around it the page gets darker, so that gold shows on any colour; even the coolest gas has some colour of its own
  float dark = max(shadow, 0.96 * smoothstep(mix(4.5, 5.2, smoothstep(-0.3, 0.3, up)), 3.0, b));
  float cover = 1.0 - front * veil - (1.0 - dark) * through;
  c = max(c, vec3(0.24, 0.12, 0.045) * (1.0 - front * veil - through) * (1.0 - shadow));
  if (uMolten > 0.0) {
    // The volcano: lava wells up in the shadow, boils over the rim and runs down in front of it. When it has all come
    // out it sinks back. It must never fill the circle neatly, or the whole looks like a record with a label on it.
    float full = smoothstep(0.55, 1.0, uMolten);
    float slow = noise3(vec3(level * 1.7, uSpin * 0.8)), wave = slow * 0.7 + noise3(vec3(p * 1.2, uSpin * 1.2 + 9.0)) * 0.3;
    float boil = noise3(vec3(p * 0.8 + slow * 2.4, uSpin * 0.7 + 5.0)) * 0.65 + noise3(vec3(level * 4.6 - slow * 3.0, uSpin * 1.1)) * 0.35;
    float tongue = smoothstep(0.3, 0.72, noise3(vec3(level.x * 2.1 + 4.0, 0.5, uSpin * 0.3))) * full;
    vec2 v = vec2(level.x, level.y / (level.y < 0.0 ? 1.0 + 1.15 * tongue : 1.0));
    float q = length(v) / max(uMolten * (1.0 + 0.1 * full), 0.02) + (wave - 0.5) * (0.4 + 0.45 * full);
    // as hot as what it feeds at first, then it cools
    float cold = q * mix(1.0, 0.7, uHot) + 0.4 * (1.0 - uMolten) + (boil - 0.5) * 0.7 - 0.16 * smoothstep(0.09, 0.0, abs(boil - 0.5));
    vec3 melt = mix(vec3(0.5, 0.1, 0.02), vec3(1.0, 0.44, 0.06), smoothstep(1.08, 0.8, cold));
    melt = mix(melt, vec3(1.0, 0.76, 0.26), smoothstep(0.82, 0.48, cold));
    melt = mix(melt, vec3(1.0, 0.95, 0.72), smoothstep(0.5, 0.2, cold));
    // what flies past in front of the hole stays in front
    float there = smoothstep(1.06, 0.98, q) * mix(1.0, front, smoothstep(0.2, -0.05, up));
    c = mix(c, melt, there);
    cover = max(cover, there);
  }
  cover = max(cover, max(c.r, max(c.g, c.b)) * 0.9);
  return vec4(c, cover) + halo * (1.0 - cover);
}
`;

/** 32 x 32 x 32 random numbers that repeat without a seam: all the gas is made of these. */
export function grain(gl: WebGL2RenderingContext) {
  let q = 1;
  const numbers = Uint8Array.from({ length: 32 ** 3 }, () => ((q = (Math.imul(q, 1103515245) + 12345) & 0x7fffffff) >> 16) & 255);
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage3D(gl.TEXTURE_3D, 0, gl.R8, 32, 32, 32, 0, gl.RED, gl.UNSIGNED_BYTE, numbers);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
}
