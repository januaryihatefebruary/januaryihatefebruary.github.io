const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const SCENE = `
#extension GL_EXT_shader_texture_lod : enable
#ifdef GL_EXT_shader_texture_lod
#define pick(map, uv) texture2DLodEXT(map, uv, 0.0)
#else
#define pick(map, uv) texture2D(map, uv)
#endif
precision highp float;
uniform vec2 size;
uniform vec4 plate;
uniform sampler2D art;
uniform sampler2D haze;
uniform float shown;
uniform float progress;
uniform float time;
uniform float scale;
uniform vec2 pointer;

const vec3 GROUND = vec3(0.039, 0.043, 0.051);

vec2 cover(vec2 uv, float aspect) {
  float ratio = aspect / (16.0 / 9.0);
  vec2 fit = ratio > 1.0 ? vec2(1.0, 1.0 / ratio) : vec2(ratio, 1.0);
  return (uv - 0.5) * fit + 0.5;
}

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x), mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), f.x), f.y);
}

vec3 backdrop(vec2 at) {
  vec2 uv = at / size;
  vec3 back = pick(haze, (cover(uv, size.x / size.y) - 0.5) * 0.86 + 0.5 + pointer * 0.012).rgb;
  float light = dot(back, vec3(0.3, 0.59, 0.11));
  back = mix(vec3(light), back, 0.8) * 0.26;
  back *= 1.0 - 0.75 * smoothstep(0.2, 0.95, distance(uv, vec2(0.66, 0.45)));
  return GROUND + back * shown;
}

float frame(vec2 at) {
  vec2 reach = abs(at - plate.xy - plate.zw * 0.5) - plate.zw * 0.5 + 4.0 * scale;
  float edge = length(max(reach, 0.0)) + min(max(reach.x, reach.y), 0.0) - 4.0 * scale;
  return 1.0 - smoothstep(-0.75, 0.75, edge);
}

vec3 picture(vec2 at) {
  float settle = 1.0 - progress;
  float zoom = 0.975 - 0.18 * settle * settle + 0.006 * sin(time * 0.21);
  vec2 drift = vec2(sin(time * 0.17), cos(time * 0.13)) * 0.006 + pointer * 0.014;
  return pick(art, cover(((at - plate.xy) / plate.zw - 0.5) * zoom + 0.5 + drift, plate.z / plate.w)).rgb;
}

vec3 scene(vec2 at) {
  vec3 color = backdrop(at);
  float inside = frame(at) * shown;
  if (inside > 0.0) color = mix(color, picture(at), inside);
  return color;
}

void finish(vec3 color) {
  color += (fract(52.9829189 * fract(dot(gl_FragCoord.xy + floor(mod(time * 24.0, 64.0)) * 5.588238, vec2(0.06711056, 0.00583715)))) - 0.5) * 0.016;
  gl_FragColor = vec4(color, 1.0);
}`;

const STILL = `${SCENE}
void main() {
  finish(scene(vec2(gl_FragCoord.x, size.y - gl_FragCoord.y)));
}`;

const PAINT = `${SCENE}
uniform sampler2D before;
uniform float wipe;

const vec3 INK = vec3(0.72, 0.09, 0.13);

float brush(vec2 uv, float amount) {
  float slant = uv.y + (uv.x - 0.5) * 0.13;
  float painted = 0.0;
  for (int index = 0; index < 5; index++) {
    float stroke = float(index);
    float along = mod(stroke, 2.0) < 0.5 ? uv.x : 1.0 - uv.x;
    float across = (slant + (noise(vec2(uv.x * 2.6 + stroke * 7.0, stroke)) - 0.5) * 0.07 - (stroke + 0.5) / 5.0) * 5.0;
    if (abs(across) > 1.1) continue;
    float start = clamp((amount - stroke * 0.11) / 0.46, 0.0, 1.0);
    float bristle = noise(vec2(across * 15.0 + stroke * 11.0, along * 2.2));
    float hair = noise(vec2(across * 46.0 + stroke * 5.0, along * 5.0));
    float lead = start * start * (3.0 - 2.0 * start) * 1.75 - 0.14 - along - bristle * 0.24 - across * across * 0.16;
    float body = smoothstep(0.0, 0.03, lead) * smoothstep(-0.05 - bristle * 0.03, -0.02 - bristle * 0.03, along) * smoothstep(1.05 + hair * 0.03, 1.02 + hair * 0.03, along);
    float side = smoothstep(0.80, 0.70, abs(across) + (hair - 0.5) * 0.22);
    float wet = smoothstep(0.34, 0.46, hair * 0.55 + bristle * 0.45 + lead * 1.1);
    painted = max(painted, body * side * wet);
  }
  return painted;
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 uv = (at - plate.xy) / plate.zw;
  vec3 old = pick(before, gl_FragCoord.xy / size).rgb;
  vec3 color = mix(old, backdrop(at), smoothstep(0.0, 0.6, progress));
  vec2 past = abs(uv - 0.5);
  if (max(past.x, past.y) < 0.62) {
    if (shown > 0.5) {
      float settled = smoothstep(0.74, 0.97, progress);
      float ink = brush(uv, progress * 1.08);
      float reveal = brush(uv, progress * 1.08 - 0.13);
      color = mix(color, INK * (0.62 + 0.6 * noise(uv * vec2(6.0, 70.0))), ink * (1.0 - settled));
      color = mix(color, picture(at), mix(reveal, frame(at), settled));
    } else if (wipe > 0.5) {
      color = mix(color, old, frame(at) * (1.0 - max(brush(uv, progress * 1.15), smoothstep(0.55, 1.0, progress))));
    }
  }
  finish(color);
}`;

const PHOENIX = `${SCENE}
uniform sampler2D before;
uniform float calm;

const float PI = 3.14159265;
const vec2 HEART = vec2(0.0, 0.12);

vec3 fire(float h) {
  h = clamp(h, 0.0, 1.2);
  vec3 color = mix(vec3(0.10, 0.01, 0.01), vec3(0.62, 0.05, 0.05), smoothstep(0.0, 0.25, h));
  color = mix(color, vec3(0.95, 0.20, 0.06), smoothstep(0.2, 0.5, h));
  color = mix(color, vec3(1.0, 0.55, 0.14), smoothstep(0.45, 0.75, h));
  color = mix(color, vec3(1.0, 0.85, 0.45), smoothstep(0.7, 0.95, h));
  return mix(color, vec3(1.0, 0.98, 0.88), smoothstep(0.95, 1.2, h));
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += noise(p) * amp;
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
    amp *= 0.5;
  }
  return sum;
}

vec4 feather(vec2 p, vec2 root, float angle, float len, float wide, float bend, float shape, float wave) {
  vec2 dir = vec2(cos(angle), sin(angle));
  vec2 rel = p - root;
  float x = dot(rel, dir);
  float y = dot(rel, vec2(-dir.y, dir.x));
  float s = clamp(x / len, 0.0, 1.0);
  y -= bend * len * s * s + wave * sin(s * 7.0 - time * 1.8 + root.x * 9.0) * s * len;
  float w = wide * len * pow(max(sin(PI * pow(s, shape)), 0.0), 0.7) + 0.002;
  float e = max(abs(y) - w, max(-x, x - len));
  return vec4(e, s, y / w, x);
}

vec2 arm(float s) {
  vec2 a = vec2(0.07, 0.32), m = vec2(0.46, 0.40), c = vec2(0.86, 0.86);
  return mix(mix(a, m, s), mix(m, c, s), s);
}

vec3 paint(vec4 f, float heat, float px, float barbs, float n) {
  float s = f.y;
  float v = f.z;
  float barb = 0.5 + 0.5 * sin((f.w - abs(v) * 0.05) * barbs + n * 2.0);
  float flow = noise(vec2(f.w * 9.0 - time * 1.6, v * 1.5 + heat * 7.0));
  float shaft = exp(-abs(v) * 14.0) * (1.0 - s);
  float rim = smoothstep(-px * 2.5, 0.0, f.x);
  float side = 1.0 - 0.45 * smoothstep(0.35, 1.0, abs(v));
  float h = heat * mix(1.0, 0.62, s) * side * (0.8 + 0.2 * barb) + shaft * 0.3 + rim * 0.5 + (n - 0.5) * 0.18 + (flow - 0.5) * 0.3;
  h += smoothstep(0.78, 1.0, s) * 0.35;
  return fire(h);
}

void layer(inout vec3 bird, inout bool inside, inout float d, vec4 f, float heat, float px, float barbs, float n) {
  d = min(d, f.x);
  if (f.x < 0.0) {
    bird = paint(f, heat, px, barbs, n);
    inside = true;
  } else if (inside) {
    bird *= mix(0.42, 1.0, smoothstep(0.0, 0.045, f.x));
  }
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 q = at / size.y;
  float aspect = size.x / size.y;
  float wide = smoothstep(0.9, 1.3, aspect);
  vec2 centre = mix(vec2(aspect * 0.5, 0.36), vec2(aspect * 0.765, 0.40), wide);
  float unit = mix(0.15, 0.235, wide);
  vec2 p = (q - centre) / unit * vec2(1.0, -1.0);
  float px = scale / size.y / unit;
  float t = calm > 0.5 ? 1.0 : progress;
  float open = smoothstep(0.30, 0.80, t);
  float beat = sin(time * 1.2);
  float flap = 0.055 * beat * smoothstep(0.75, 1.0, t);
  p.y -= 0.02 * sin(time * 1.2 + 0.7);
  vec2 m = vec2(abs(p.x), p.y);

  float n = fbm(m * 5.0 + vec2(0.0, -time * 1.1));
  float d = 9.0;
  vec3 bird = vec3(0.0);
  bool inside = false;

  if (m.x < 2.2 && m.y > -2.4 && m.y < 1.9) {
    for (int j = 3; j >= 0; j--) {
      float i = float(j);
      vec4 f = feather(m, vec2(0.015 * i, -0.10), radians(-90.0 + 8.0 * i), 2.05 - 0.28 * i, mix(0.026, 0.05, step(0.5, i)), 0.02 + 0.17 * i, 1.5, (0.11 - 0.015 * i) * step(0.5, i));
      f.x += max(n - 0.3, 0.0) * 0.14 * smoothstep(0.6, 1.0, f.y);
      layer(bird, inside, d, f, 0.8, px, 90.0, n);
    }
    for (int j = 13; j >= 0; j--) {
      float s = float(j) / 13.0;
      float angle = radians(mix(-84.0, 70.0, pow(s, 0.85))) - (1.0 - open) * (1.8 * s + 0.35) + flap * (0.3 + s);
      float len = mix(0.52, 0.98, s) * (1.0 - 0.3 * smoothstep(0.82, 1.0, s)) * mix(0.35, 1.0, open);
      vec4 f = feather(m, arm(s), angle, len, 0.085, 0.2, 0.62, 0.0);
      f.x -= (n - 0.5) * 0.06 * f.y * f.y;
      layer(bird, inside, d, f, 0.8 + 0.08 * s, px, 330.0, n);
    }
    for (int j = 10; j >= 0; j--) {
      float s = float(j) / 10.0 * 0.9;
      float angle = radians(mix(-76.0, 63.0, pow(s, 0.85))) - (1.0 - open) * (1.8 * s + 0.35) + flap * (0.3 + s);
      vec4 f = feather(m, mix(arm(s), vec2(0.07, 0.32), 0.1), angle, mix(0.30, 0.46, s) * mix(0.4, 1.0, open), 0.12, 0.12, 0.62, 0.0);
      layer(bird, inside, d, f, 0.9, px, 380.0, n);
    }
    for (int j = 8; j >= 0; j--) {
      float s = float(j) / 8.0 * 0.82;
      float angle = radians(mix(-62.0, 55.0, s)) - (1.0 - open) * (1.6 * s + 0.3) + flap * (0.3 + s);
      vec4 f = feather(m, mix(arm(s), vec2(0.07, 0.32), 0.2), angle, mix(0.15, 0.23, s) * mix(0.5, 1.0, open), 0.2, 0.05, 0.7, 0.0);
      layer(bird, inside, d, f, 1.0, px, 420.0, n);
    }
    for (int j = 2; j >= 0; j--) {
      float i = float(j);
      vec4 f = feather(m, vec2(0.0, 0.62), radians(90.0 - 24.0 * i), 0.46 - 0.09 * i, 0.08, -0.5 * i, 0.6, 0.03);
      f.x -= (n - 0.5) * 0.05 * f.y;
      layer(bird, inside, d, f, 0.9, px, 330.0, n);
    }
    vec2 b = (m - vec2(0.0, 0.12)) / vec2(0.10, 0.27);
    float body = (length(b) - 1.0) * 0.10;
    float neck = length(vec2(m.x / 0.05, (m.y - 0.42) / 0.13)) * 0.05 - 0.05;
    float head = length((m - vec2(0.0, 0.56)) / vec2(0.055, 0.065)) * 0.055 - 0.055;
    float core = min(min(body, head), neck);
    d = min(d, core);
    if (core < 0.0) {
      vec2 cell = vec2(m.x * 26.0, m.y * 19.0 + floor(m.x * 26.0) * 0.5);
      float scallop = smoothstep(0.30, 0.46, length(fract(cell) - vec2(0.5, 0.85)));
      float glow = 1.0 - length(b) * 0.5;
      bird = fire(0.5 + 0.45 * glow * glow - 0.14 * (1.0 - scallop) * step(m.y, 0.46) + smoothstep(-px * 3.0, 0.0, core) * 0.3 + (n - 0.5) * 0.2);
      vec2 e = m - vec2(0.026, 0.567);
      e = mat2(0.94, 0.34, -0.34, 0.94) * e;
      float eye = length(e / vec2(0.022, 0.007)) - 1.0;
      bird = mix(bird, vec3(0.20, 0.02, 0.01), smoothstep(0.3, 0.0, eye));
      bird = mix(bird, vec3(1.0, 0.97, 0.9), smoothstep(0.2, -0.4, length((e - vec2(0.004, 0.0)) / vec2(0.006, 0.004)) - 1.0));
      vec2 k = m - vec2(0.0, 0.53);
      float beak = max(abs(k.x) * 3.0 + k.y * 0.75, -k.y - 0.055) - 0.016;
      bird = mix(bird, vec3(0.30, 0.04, 0.02), smoothstep(px * 2.0, 0.0, abs(beak)) * 0.9);
      bird = mix(bird, fire(1.08), smoothstep(0.0, -px * 2.0, beak));
    }
  }

  float r = length(m - HEART);
  float reach = mix(-0.2, 3.6, smoothstep(0.12, 0.8, t));
  float wild = (fbm(m * 3.0 + time * 0.3) - 0.5) * 0.5;
  float lit = smoothstep(reach, reach - 0.25, r + wild);
  float near = exp(-max(d, 0.0) * 5.0);
  float front = exp(-abs(r + wild - reach + 0.12) * 10.0) * step(t, 0.97) * near;

  float rise = max(d, 0.0);
  float bounds = smoothstep(2.2, 1.7, m.x) * smoothstep(-2.4, -1.9, m.y) * smoothstep(1.9, 1.4, m.y);
  float f1 = fbm(vec2(m.x * 7.0, m.y * 2.6 - time * 2.6));
  float f2 = fbm(vec2(m.x * 13.0 + 3.0, m.y * 5.0 - time * 3.6));
  float flameField = exp(-rise * 9.0) * (0.55 + 0.9 * f1 * f2 * 2.0) * smoothstep(-1.2, 0.4, m.y);
  float flames = smoothstep(0.5, 0.9, flameField) * step(0.0, d) * bounds;
  float inner = smoothstep(0.85, 1.25, flameField) * step(0.0, d);
  float halo = exp(-rise * 4.0) * bounds;

  vec3 world = vec3(0.012, 0.006, 0.007) + vec3(0.40, 0.06, 0.03) * 0.10 * exp(-r * 0.8);
  vec2 drift = q * vec2(34.0, 20.0) + vec2(sin(q.y * 9.0 + time) * 0.4, time * 2.0);
  vec2 id = floor(drift);
  vec2 spot = vec2(hash(id), hash(id + 3.7));
  float ember = exp(-length((fract(drift) - spot) * vec2(1.0, 0.55)) * 30.0) * step(0.78, hash(id + 9.1)) * (0.5 + 0.5 * sin(time * 7.0 + hash(id) * 30.0));

  vec3 color = world + fire(0.9) * ember * (0.25 + 1.6 * exp(-r * 0.6)) * lit;
  color += fire(0.5) * halo * 0.16 * lit;
  float heart = exp(-length((m - vec2(0.0, 0.2)) / vec2(0.6, 0.9)) * 2.2);
  color += mix(fire(0.4), fire(0.85), inner) * flames * 0.85 * lit;
  if (inside || d < 0.0) color = mix(color, bird, lit);
  color += fire(0.85) * heart * 0.28 * lit;
  color += fire(1.05) * front * 1.1 * smoothstep(0.0, 0.3, reach);
  float flare = exp(-pow((t - 0.82) / 0.05, 2.0)) * (1.0 - calm);
  color += fire(0.95) * flare * (halo * 0.7 + 0.05);

  color *= mix(0.55, 0.92, wide);
  color *= 1.0 - 0.35 * smoothstep(0.5, 1.2, length((q - vec2(aspect, 1.0) * 0.5) * vec2(0.8, 1.0)));

  vec3 old = pick(before, gl_FragCoord.xy / size).rgb;
  float gone = calm > 0.5 ? progress : smoothstep(0.0, 0.22, t);
  finish(mix(old * (1.0 - 0.8 * smoothstep(0.0, 0.2, t)), color, gone));
}`;

const SHATTER = `${SCENE}
uniform sampler2D before;
uniform float calm;
uniform vec2 origin;

const vec3 ICE = vec3(0.78, 0.89, 0.97);
const mat2 SKEW = mat2(0.94, -0.66, 0.34, 1.76) * 0.80;
const mat2 UNSKEW = mat2(1.76, 0.66, -0.34, 0.94) / (1.8788 * 0.80);

vec2 site(vec2 id) {
  return id + 0.06 + 0.88 * vec2(hash(id), hash(id + 17.3));
}

vec4 splinter(vec2 p) {
  vec2 cell = floor(p);
  vec4 found = vec4(0.0);
  float near = 9.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 id = cell + vec2(float(x), float(y));
      vec2 arm = site(id) - p;
      float span = dot(arm, arm);
      if (span < near) { near = span; found = vec4(arm, id); }
    }
  }
  return found;
}

float edge(vec2 p, vec4 found) {
  float near = 9.0;
  for (int y = -2; y <= 2; y++) {
    for (int x = -2; x <= 2; x++) {
      if (x * x + y * y > 5) continue;
      vec2 id = found.zw + vec2(float(x), float(y));
      vec2 arm = site(id) - p;
      vec2 gap = arm - found.xy;
      if (dot(gap, gap) > 0.0001) near = min(near, dot(0.5 * (arm + found.xy), normalize(gap)));
    }
  }
  return near;
}

vec3 prism(float phase) {
  return 0.5 + 0.5 * cos(6.28318 * (phase + vec3(0.0, 0.33, 0.67)));
}

float dust(vec2 at, float pitch, float seed) {
  vec2 p = at / pitch + seed;
  vec2 id = floor(p);
  vec2 spot = 0.2 + 0.6 * vec2(hash(id + seed), hash(id + seed + 9.1));
  vec2 gap = abs(fract(p) - spot);
  float big = step(0.72, hash(id + seed + 3.3));
  float twinkle = pow(0.5 + 0.5 * sin(progress * 26.0 + hash(id + 5.7) * 6.28318), 3.0);
  float core = smoothstep(0.075, 0.0, length(gap));
  float flare = smoothstep(0.30, 0.0, gap.x + gap.y * 14.0) + smoothstep(0.30, 0.0, gap.y + gap.x * 14.0);
  return (core + flare * 0.8) * big * twinkle;
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec3 color;

  vec2 middle = plate.xy + plate.zw * 0.5;
  float grid = length(plate.zw) / 9.0;
  vec2 reach = abs(at - middle) - plate.zw * 0.5;
  float past = max(reach.x, reach.y);

  if (calm > 0.5) {
    color = mix(pick(before, gl_FragCoord.xy / size).rgb, scene(at), progress);
  } else if (past > grid * 1.1) {
    float travel = min(distance(at, origin) / length(plate.zw), 1.12);
    color = mix(pick(before, gl_FragCoord.xy / size).rgb, scene(at), smoothstep(0.0, 1.0, (progress * 1.75 - travel - 0.02) / 0.50));
  } else {
    float onPlate = 1.0 - smoothstep(0.0, grid * 0.35, past);
    float blend = 1.0 - smoothstep(grid * 0.35, grid * 1.1, past);
    vec2 p = SKEW * (at - middle) / grid;
    vec4 shard = splinter(p);
    float chance = hash(shard.zw + 4.7);
    vec2 centre = at + UNSKEW * shard.xy * grid;
    float travel = min(distance(mix(at, centre, blend), origin) / length(plate.zw), 1.12) + (chance - 0.5) * 0.22 * blend;
    float life = clamp((progress * 1.75 - travel - 0.02) / 0.50, 0.0, 1.0);
    if (life <= 0.0) {
      color = pick(before, gl_FragCoord.xy / size).rgb;
    } else if (life >= 1.0) {
      color = scene(at);
    } else {
      float swell = sin(smoothstep(0.0, 1.0, life) * 3.14159) * blend;
      float crack = edge(p, shard);

      float turn = (chance - 0.5) * 0.30 * swell;
      vec2 arm = at - centre;
      vec2 bent = centre + mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * arm * (1.0 - 0.22 * swell);
      bent += (vec2(hash(shard.zw + 1.9), hash(shard.zw + 8.1)) - 0.5) * grid * 0.75 * swell;

      vec2 fine = p * 2.3 + 7.0;
      vec4 facet = splinter(fine);
      float seam = edge(fine, facet);
      vec2 lean = vec2(hash(facet.zw + 2.6), hash(facet.zw + 6.4)) - 0.5;
      vec2 bevel = normalize(arm + 0.001) * (1.0 - smoothstep(0.0, 0.13, crack));
      float frostwork = noise(p * 9.0) * 0.6 + noise(p * 21.0) * 0.4;
      vec3 normal = normalize(vec3(lean * 1.15 + bevel * 0.85 + (frostwork - 0.5) * 0.22, 1.0));

      vec2 glass = normal.xy * grid * 0.34 * swell;
      vec2 split = normal.xy * grid * 0.075 * swell;
      float turned = smoothstep(mix(0.0, 0.40, blend), mix(1.0, 0.60, blend), life);
      for (int channel = 0; channel < 3; channel++) {
        vec2 through = bent + glass + split * (float(channel) - 1.0);
        vec2 old = through / size;
        vec3 seen = vec3(0.0);
        if (turned < 1.0) seen += pick(before, vec2(old.x, 1.0 - old.y)).rgb * (1.0 - turned);
        if (turned > 0.0) seen += scene(through) * turned;
        if (channel == 0) color.r = seen.r;
        else if (channel == 1) color.g = seen.g;
        else color.b = seen.b;
      }

      float sweep = life * 4.2 + chance * 1.6;
      vec3 lamp = normalize(vec3(cos(sweep), sin(sweep), 1.35));
      float lit = max(dot(normal, lamp), 0.0);
      float glint = pow(max(dot(normal, normalize(lamp + vec3(0.0, 0.0, 1.0))), 0.0), 90.0);
      float tilt = clamp(1.0 - normal.z, 0.0, 1.0);
      float solid = swell * onPlate;

      color *= 1.0 - 0.45 * solid * smoothstep(0.16, 0.0, crack);
      color = mix(color, ICE * (0.35 + 0.75 * lit), (0.10 + 0.34 * frostwork * lit + 0.9 * tilt) * solid * 0.62);
      color += prism(dot(normal.xy, vec2(1.7, 1.1)) + life * 0.8 + chance) * (tilt * 1.1 + 0.05) * solid * 0.42;
      color += vec3(1.0) * glint * solid * 0.85;

      float vein = 1.0 - smoothstep(0.0, 0.030, seam);
      float halo = 1.0 - smoothstep(0.0, 0.16, seam);
      color += ICE * (vein * 0.34 + halo * 0.05) * solid * (0.45 + lit);

      float rim = 1.0 - smoothstep(0.0, 0.020, crack);
      float glow = 1.0 - smoothstep(0.0, 0.15, crack);
      color += mix(ICE, prism(chance + crack * 5.0 + life), 0.35) * (rim * 0.95 + glow * glow * 0.30) * solid;
    }

    float front = progress * 1.75 - distance(at, origin) / length(plate.zw) - 0.24;
    float near = 1.0 - smoothstep(0.0, grid * 1.1, past);
    float band = exp(-front * front * 16.0) * near * (1.0 - smoothstep(0.85, 1.0, progress));
    if (band > 0.004) {
      vec2 outward = normalize(at - origin) * progress * grid;
      color += mix(ICE, vec3(1.0), 0.5) * (dust(at - outward * 0.7, grid * 0.30, 4.0) + dust(at - outward * 1.3, grid * 0.17, 21.0) * 0.6) * band;
    }
  }

  finish(color);
}`;

const IDLE = 15;
const ARRIVAL = 1700;
const DEPARTURE = 900;
const RISEN = -2;
const IGNITION = 2800;

const ease = (x) => 1 - (1 - x) ** 1.7;

function createScene(canvas, plate, sources, calm) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;

  gl.getExtension("EXT_shader_texture_lod");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  function build(fragment) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, "corner");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const at = {};
    for (const name of ["size", "plate", "art", "haze", "before", "shown", "progress", "time", "scale", "calm", "pointer", "origin", "wipe"]) {
      at[name] = gl.getUniformLocation(program, name);
    }
    gl.uniform1i(at.art, 0);
    gl.uniform1i(at.haze, 1);
    gl.uniform1i(at.before, 2);
    return { program, at };
  }

  const still = build(STILL);
  const shatter = build(SHATTER);
  const paint = build(PAINT);
  const phoenix = build(PHOENIX);
  if (!still || !shatter || !paint || !phoenix) return null;

  function texture() {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([10, 11, 13, 255]));
    return made;
  }

  function load(url, made = texture()) {
    fetch(url, { priority: "low" })
      .then((response) => response.blob())
      .then((blob) => createImageBitmap(blob))
      .then((bitmap) => {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, made);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bitmap);
        bitmap.close();
      })
      .catch((error) => console.warn(`Could not load ${url}`, error));
    return made;
  }

  const items = sources.map(({ art, haze, full }) => ({ art: load(art), haze: load(haze), full }));
  const blank = texture();
  const before = texture();
  const pointer = { x: 0, y: 0, toX: 0, toY: 0 };
  let current = -1;
  let left = -1;
  let glass = false;
  let started = -Infinity;
  let length = 1;
  let origin = [0, 0];
  let box = [0, 0, 1, 1];
  let scale = 1;
  let drawn = 0;

  function resize() {
    scale = Math.min(devicePixelRatio || 1, 1.75);
    canvas.width = Math.round(innerWidth * scale);
    canvas.height = Math.round(innerHeight * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const bounds = plate.getBoundingClientRect();
    box = [bounds.left, bounds.top, bounds.width, bounds.height].map((value) => value * scale);
  }

  function sharpen(index) {
    const item = items[index];
    if (!item?.full || box[2] < 800) return;
    load(item.full, item.art);
    item.full = null;
  }

  let settled = setTimeout(() => sharpen(0), 2600);

  function draw(now) {
    const progress = Math.min((now - started) / length, 1);
    const item = items[current];
    const change = glass ? shatter : paint;
    const { program, at } = current === RISEN ? phoenix : progress < 1 ? change : still;
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, item ? item.art : blank);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, item ? item.haze : blank);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, before);
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform4f(at.plate, ...box);
    gl.uniform1f(at.shown, item ? 1 : 0);
    gl.uniform1f(at.wipe, left >= 0 ? 1 : 0);
    gl.uniform1f(at.progress, glass ? ease(progress) : progress);
    gl.uniform1f(at.time, calm.matches ? 0 : now / 1000);
    gl.uniform1f(at.scale, scale);
    gl.uniform1f(at.calm, calm.matches ? 1 : 0);
    gl.uniform2f(at.pointer, pointer.x, pointer.y);
    gl.uniform2f(at.origin, ...origin);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function frame() {
    if (!calm.matches) {
      pointer.x += (pointer.toX - pointer.x) * 0.05;
      pointer.y += (pointer.toY - pointer.y) * 0.05;
    }
    const now = performance.now();
    if (now - started < length || now - drawn > IDLE) {
      draw(now);
      drawn = now;
    }
    requestAnimationFrame(frame);
  }

  function show(index, forward, quick) {
    if (index === current) return;
    const now = performance.now();
    draw(now);
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, canvas.width, canvas.height, 0);
    glass = calm.matches || (current >= 0 && index >= 0);
    left = current;
    current = index;
    started = now;
    length = calm.matches ? 300 : quick ? 420 : glass ? 1500 : index === RISEN ? IGNITION : index >= 0 ? ARRIVAL : DEPARTURE;
    sharpen(index);
    clearTimeout(settled);
    settled = setTimeout(() => {
      sharpen(index + 1);
      sharpen(index - 1);
    }, length + 300);
    origin = [box[0] + box[2], forward ? box[1] + box[3] : box[1]];
  }

  addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    pointer.toX = event.clientX / innerWidth - 0.5;
    pointer.toY = event.clientY / innerHeight - 0.5;
  }, { passive: true });

  resize();
  for (const { program } of [shatter, paint, phoenix]) {
    gl.useProgram(program);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
  return { show, resize };
}

function createPlainScene(plate, sources) {
  plate.innerHTML = sources.map(({ full }) => `<img src="${full}" alt="" loading="lazy">`).join("");
  const images = [...plate.children];
  return {
    show: (index) => images.forEach((image, at) => image.classList.toggle("on", at === index)),
    resize() {}
  };
}
