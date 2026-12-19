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

const DUSK = `${SCENE}
uniform sampler2D before;

float layers(vec2 p) {
  return noise(p) * 0.55 + noise(p * 2.1 + 5.0) * 0.28 + noise(p * 4.7 + 11.0) * 0.17;
}

float ridge(float x, float seed) {
  float tall = 1.0 - abs(2.0 * noise(vec2(x, seed)) - 1.0);
  float mid = 1.0 - abs(2.0 * noise(vec2(x * 2.3 + 4.0, seed + 3.0)) - 1.0);
  float rough = noise(vec2(x * 9.0, seed + 7.0)) * 0.6 + noise(vec2(x * 27.0, seed + 9.0)) * 0.28 + noise(vec2(x * 80.0, seed + 13.0)) * 0.12;
  return tall * 0.58 + mid * 0.27 + rough * 0.15;
}

float strata(vec2 p, float t) {
  vec2 warp = vec2(layers(p * 0.6 + vec2(t * 0.6, 1.7)), layers(p * 0.6 + vec2(4.3, -t * 0.4)));
  return layers(p + warp * 1.3 + vec2(t, 0.0));
}

float bird(vec2 p, float span, float beat) {
  float lift = (0.35 + 0.45 * sin(beat)) * span;
  float wing = abs(p.y + lift * pow(abs(p.x) / span, 1.4) - lift * 0.3);
  return smoothstep(span * 0.22, 0.0, wing) * step(abs(p.x), span);
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 uv = at / size;
  float aspect = size.x / size.y;
  float x = (uv.x - 0.5) * aspect;
  float narrow = smoothstep(1.1, 0.7, aspect);
  float px = 1.0 / size.y;
  vec2 here = vec2(x, uv.y);

  vec2 sun = vec2(mix(0.275, 0.22, narrow) * aspect, mix(0.335, 0.40, narrow)) + pointer * vec2(-0.010, -0.006);
  float radius = mix(0.185, 0.115, narrow);
  vec2 toward = here - sun;
  float away = length(toward);
  float near = exp(-max(away - radius, 0.0) * 3.2);

  vec3 color = mix(vec3(0.020, 0.018, 0.030), vec3(0.14, 0.026, 0.038), smoothstep(0.0, 0.45, uv.y));
  color = mix(color, vec3(0.34, 0.055, 0.060), smoothstep(0.38, 0.68, uv.y));
  color += vec3(0.55, 0.08, 0.06) * exp(-max(away - radius, 0.0) * 5.0) * (0.6 + 0.05 * sin(time * 0.7));
  color += vec3(0.30, 0.05, 0.04) * exp(-away * 1.6) * 0.35;

  float angle = atan(toward.y, toward.x);
  float rays = noise(vec2(angle * 7.0 + time * 0.04, 1.0)) * noise(vec2(angle * 13.0 - time * 0.03, 4.0));
  color += vec3(0.6, 0.12, 0.08) * pow(rays, 1.5) * exp(-max(away - radius, 0.0) * 2.4) * 0.22 * step(radius, away);

  float edge = radius + (noise(vec2(angle * 12.0, time * 0.8)) - 0.5) * 0.0025;
  float disc = smoothstep(edge + px * 1.5, edge - px * 1.5, away);
  float limb = away / radius;
  vec3 fire = mix(vec3(1.0, 0.46, 0.30), vec3(0.78, 0.09, 0.10), smoothstep(sun.y - radius, sun.y + radius, uv.y));
  fire *= 1.06 - 0.32 * limb * limb;
  fire *= 0.94 + 0.12 * noise(vec2(x * 7.0 + time * 0.05, uv.y * 120.0));
  float bands = smoothstep(0.5, 0.78, layers(vec2(x * 2.4 - time * 0.035, uv.y * 55.0)));
  fire = mix(fire, vec3(0.42, 0.05, 0.07), bands * 0.45 * smoothstep(sun.y - radius * 0.3, sun.y + radius, uv.y));
  color = mix(color, fire, disc);

  float drift = time * 0.022;
  float cloud = strata(vec2(x * 1.3, uv.y * 7.5), drift);
  float body = smoothstep(0.52, 0.66, cloud) * smoothstep(0.03, 0.14, uv.y) * smoothstep(0.64, 0.40, uv.y);
  float rim = smoothstep(0.52, 0.58, cloud) - smoothstep(0.58, 0.72, cloud);
  vec3 shade = mix(vec3(0.045, 0.012, 0.020), vec3(0.12, 0.025, 0.035), smoothstep(0.1, 0.6, uv.y));
  vec3 cloudColor = shade + vec3(0.95, 0.26, 0.16) * (rim * 0.9 + 0.25) * near * 0.8;
  color = mix(color, cloudColor, body * mix(0.85, 0.3, disc));
  float wisp = smoothstep(0.55, 0.85, layers(vec2(x * 3.0 - time * 0.05, uv.y * 30.0))) * smoothstep(0.2, 0.36, uv.y) * smoothstep(0.62, 0.4, uv.y);
  color = mix(color, vec3(0.30, 0.05, 0.06) + vec3(0.6, 0.14, 0.08) * near, wisp * mix(0.35, 0.15, disc));

  for (int k = 0; k < 6; k++) {
    float i = float(k);
    float run = fract(time * 0.011 + 0.45 + i * 0.013 + floor(i / 3.0) * 0.004);
    vec2 spot = vec2(mix(-0.62, 0.62, run) * aspect + i * 0.028 - 0.07, 0.235 + 0.018 * i - 0.012 * floor(i / 2.0) + 0.006 * sin(time * 0.5 + i));
    float span = 0.0095 - i * 0.0005;
    color = mix(color, vec3(0.035, 0.012, 0.016), bird(here - spot, span, time * 7.0 + i * 1.9) * 0.9);
  }

  for (int index = 0; index < 4; index++) {
    float depth = float(index);
    float crest = 0.60 + depth * 0.115 - ridge(x * (1.5 + depth * 0.35) + depth * 13.7 + pointer.x * 0.018 * (depth + 1.0), depth * 5.0 + 2.0) * (0.27 - depth * 0.028);
    float below = uv.y - crest;
    float mist = layers(vec2(x * 2.0 - time * (0.035 + depth * 0.018) + depth * 9.0, uv.y * 9.0 + depth * 4.0 - time * 0.01));
    float bank = smoothstep(0.35, 0.8, mist) * smoothstep(-0.09, 0.0, below) * smoothstep(0.06, -0.02, below);
    color = mix(color, vec3(0.27, 0.06, 0.068) + vec3(0.35, 0.07, 0.05) * near, bank * (0.42 - depth * 0.07));
    if (below < -0.004) continue;
    vec3 stone = mix(vec3(0.150, 0.040, 0.050), vec3(0.030, 0.027, 0.034), depth / 3.0);
    float fog = smoothstep(0.02, 0.19, below) * (0.35 + 0.85 * layers(vec2(x * 1.7 - time * (0.03 + depth * 0.015) + depth * 9.0, uv.y * 6.5)));
    stone = mix(stone, vec3(0.185, 0.052, 0.062), clamp(fog, 0.0, 1.0) * (0.72 - depth * 0.19));
    stone *= 0.9 + 0.2 * noise(vec2(x * 22.0, uv.y * 60.0 + depth * 17.0));
    float lit = exp(-below / 0.005) * exp(-abs(x - sun.x) * 1.4) * (1.0 - depth * 0.28);
    stone += vec3(0.75, 0.15, 0.10) * lit * 0.55;
    color = mix(color, stone, smoothstep(0.0, 0.0028, below));
  }

  vec2 ash = here * vec2(26.0, 16.0) + vec2(sin(uv.y * 8.0 + time * 0.4) * 0.5, time * 0.35);
  vec2 id = floor(ash);
  float speck = exp(-length(fract(ash) - vec2(hash(id), hash(id + 3.1)) * 0.8 - 0.1) * 55.0) * step(0.86, hash(id + 7.7));
  color += vec3(1.0, 0.36, 0.2) * speck * (0.25 + 0.25 * sin(time * 2.0 + hash(id) * 40.0)) * smoothstep(0.3, 0.9, uv.y);

  color *= 1.0 - 0.45 * smoothstep(0.55, 1.15, length((uv - vec2(0.56, 0.48)) * vec2(1.15, 1.0)) * 1.35);
  finish(mix(pick(before, gl_FragCoord.xy / size).rgb, color, smoothstep(0.0, 1.0, progress)));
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
const SUNSET = -2;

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
  const dusk = build(DUSK);
  if (!still || !shatter || !paint || !dusk) return null;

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
    const { program, at } = current === SUNSET ? dusk : progress < 1 ? change : still;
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
    length = calm.matches ? 300 : quick ? 420 : glass ? 1500 : index >= 0 ? ARRIVAL : DEPARTURE;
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
  for (const { program } of [shatter, paint, dusk]) {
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
