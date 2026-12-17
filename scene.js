const VERTEX = `
attribute vec2 corner;
void main() { gl_Position = vec4(corner, 0.0, 1.0); }`;

const FRAGMENT = `
precision highp float;
uniform vec2 size;
uniform vec4 plate;
uniform sampler2D art;
uniform sampler2D haze;
uniform sampler2D before;
uniform float shown;
uniform float progress;
uniform float time;
uniform float scale;
uniform float calm;
uniform vec2 pointer;
uniform vec2 origin;

const vec3 GROUND = vec3(0.039, 0.043, 0.051);

const vec3 ICE = vec3(0.78, 0.89, 0.97);
const mat2 SKEW = mat2(0.94, -0.66, 0.34, 1.76) * 0.80;
const mat2 UNSKEW = mat2(1.76, 0.66, -0.34, 0.94) / (1.8788 * 0.80);

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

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
      vec2 id = found.zw + vec2(float(x), float(y));
      vec2 arm = site(id) - p;
      vec2 gap = arm - found.xy;
      if (dot(gap, gap) > 0.0001) near = min(near, dot(0.5 * (arm + found.xy), normalize(gap)));
    }
  }
  return near;
}

vec2 cover(vec2 uv, float aspect) {
  float ratio = aspect / (16.0 / 9.0);
  vec2 fit = ratio > 1.0 ? vec2(1.0, 1.0 / ratio) : vec2(ratio, 1.0);
  return (uv - 0.5) * fit + 0.5;
}

vec3 scene(vec2 at) {
  vec2 uv = at / size;
  vec3 back = texture2D(haze, (cover(uv, size.x / size.y) - 0.5) * 0.86 + 0.5 + pointer * 0.012).rgb;
  float light = dot(back, vec3(0.3, 0.59, 0.11));
  back = mix(vec3(light), back, 0.8) * 0.26;
  back *= 1.0 - 0.75 * smoothstep(0.2, 0.95, distance(uv, vec2(0.66, 0.45)));
  vec3 color = GROUND + back * shown;

  vec2 local = (at - plate.xy) / plate.zw;
  vec2 reach = abs(at - plate.xy - plate.zw * 0.5) - plate.zw * 0.5 + 4.0 * scale;
  float edge = length(max(reach, 0.0)) + min(max(reach.x, reach.y), 0.0) - 4.0 * scale;
  float inside = (1.0 - smoothstep(-0.75, 0.75, edge)) * shown;
  if (inside > 0.0) {
    float settle = 1.0 - progress;
    float zoom = 0.975 - 0.18 * settle * settle + 0.006 * sin(time * 0.21);
    vec2 drift = vec2(sin(time * 0.17), cos(time * 0.13)) * 0.006 + pointer * 0.014;
    vec3 image = texture2D(art, cover((local - 0.5) * zoom + 0.5 + drift, plate.z / plate.w)).rgb;
    color = mix(color, image, inside);
  }
  return color;
}

void main() {
  vec2 at = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec3 color;

  if (progress >= 1.0) {
    color = scene(at);
  } else if (calm > 0.5) {
    color = mix(texture2D(before, gl_FragCoord.xy / size).rgb, scene(at), progress);
  } else {
    vec2 middle = plate.xy + plate.zw * 0.5;
    float grid = length(plate.zw) / 9.0;
    vec2 p = SKEW * (at - middle) / grid;
    vec4 shard = splinter(p);
    float chance = hash(shard.zw + 4.7);
    vec2 centre = at + UNSKEW * shard.xy * grid;
    float travel = min(distance(centre, origin) / length(plate.zw), 1.12) + (chance - 0.5) * 0.22;
    float life = clamp((progress * 1.75 - travel - 0.02) / 0.50, 0.0, 1.0);
    if (life <= 0.0) {
      color = texture2D(before, gl_FragCoord.xy / size).rgb;
    } else if (life >= 1.0) {
      color = scene(at);
    } else {
      float swell = sin(smoothstep(0.0, 1.0, life) * 3.14159);
      float crack = edge(p, shard);

      float turn = (chance - 0.5) * 0.30 * swell;
      vec2 arm = at - centre;
      vec2 bent = centre + mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * arm * (1.0 - 0.22 * swell);
      bent += (vec2(hash(shard.zw + 1.9), hash(shard.zw + 8.1)) - 0.5) * grid * 0.75 * swell;

      vec2 old = bent / size;
      vec3 from = texture2D(before, vec2(old.x, 1.0 - old.y)).rgb;
      vec3 to = scene(bent);
      color = mix(from, to, smoothstep(0.40, 0.60, life));

      vec2 reach = abs(at - middle) - plate.zw * 0.5;
      float onPlate = 1.0 - smoothstep(0.0, grid * 0.35, max(reach.x, reach.y));

      vec2 fine = p * 3.1 + 7.0;
      float hair = 1.0 - smoothstep(0.0, 0.035, edge(fine, splinter(fine)));
      float slope = dot(arm / grid, normalize(vec2(chance - 0.5, hash(shard.zw + 2.2) - 0.5) + 0.001));
      float frost = clamp(0.20 + 0.42 * slope, 0.0, 0.55) * swell;
      color = mix(color, ICE, frost * onPlate);
      color += ICE * hair * swell * swell * 0.20 * onPlate;

      float rim = 1.0 - smoothstep(0.0, 0.018, crack);
      float glow = 1.0 - smoothstep(0.0, 0.11, crack);
      color += ICE * (rim * 0.75 + glow * 0.14) * swell * onPlate;
    }
  }

  color += (fract(52.9829189 * fract(dot(gl_FragCoord.xy + floor(mod(time * 24.0, 64.0)) * 5.588238, vec2(0.06711056, 0.00583715)))) - 0.5) * 0.016;
  gl_FragColor = vec4(color, 1.0);
}`;

const ease = (x) => 1 - (1 - x) ** 1.7;

function createScene(canvas, plate, sources, calm) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const at = {};
  for (const name of ["size", "plate", "art", "haze", "before", "shown", "progress", "time", "scale", "calm", "pointer", "origin"]) {
    at[name] = gl.getUniformLocation(program, name);
  }
  gl.uniform1i(at.art, 0);
  gl.uniform1i(at.haze, 1);
  gl.uniform1i(at.before, 2);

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
    const image = new Image();
    image.onload = () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, made);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    };
    image.src = url;
    return made;
  }

  const items = sources.map(({ art, haze, full }) => ({ art: load(art), haze: load(haze), full }));
  const blank = texture();
  const before = texture();
  const pointer = { x: 0, y: 0, toX: 0, toY: 0 };
  let current = -1;
  let started = 0;
  let length = 1;
  let origin = [0, 0];
  let box = [0, 0, 1, 1];
  let scale = 1;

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
    const item = items[current];
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, item ? item.art : blank);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, item ? item.haze : blank);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, before);
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform4f(at.plate, ...box);
    gl.uniform1f(at.shown, item ? 1 : 0);
    gl.uniform1f(at.progress, started ? ease(Math.min((now - started) / length, 1)) : 1);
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
    draw(performance.now());
    requestAnimationFrame(frame);
  }

  function show(index, forward, quick) {
    if (index === current) return;
    const now = performance.now();
    draw(now);
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, canvas.width, canvas.height, 0);
    current = index;
    started = now;
    length = calm.matches ? 300 : quick ? 420 : 1250;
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
