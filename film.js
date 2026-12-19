const YOUTUBE = "https://www.youtube-nocookie.com";
const AHEAD = 600;
const CLEAN = 3600;
const RUNUP = 3;
const SHOWN = 22000;
const FADE = 1500;
const REST = 4000;
const REWIND = 30000;
const VOLUME = 20;
const SWELL = 1200;
const HUSH = 450;
const SPEAKER = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="waves" d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.8a7.4 7.4 0 0 1 0 10.4"/><path class="cross" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>`;

function createFilm(plate, clips, calm) {
  const players = new Map();
  let current = -1;
  let timers = [];
  let wanted = true;
  let refused = false;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "sound";
  button.innerHTML = `${SPEAKER}<span></span>`;
  button.hidden = true;
  plate.append(button);

  const later = (task, delay) => timers.push(setTimeout(task, delay));
  const send = (player, message) => player.frame.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: "widget", ...message }), YOUTUBE);
  const command = (player, func, ...args) => send(player, { event: "command", func, args });

  const allowed = () => wanted && !refused && navigator.userActivation?.hasBeenActive === true;

  function ramp(player, volume, length) {
    clearInterval(player.ramp);
    const from = player.volume;
    const began = performance.now();
    if (volume && !from) {
      command(player, "setVolume", 0);
      command(player, "unMute");
    }
    const step = () => {
      const done = length ? Math.min((performance.now() - began) / length, 1) : 1;
      player.volume = Math.round(from + (volume - from) * done);
      command(player, "setVolume", player.volume);
      if (done < 1) return;
      clearInterval(player.ramp);
      if (!volume) command(player, "mute");
    };
    player.ramp = setInterval(step, 50);
    step();
  }

  function silence(player, length) {
    if (player.volume || player.target) ramp(player, 0, length);
    player.target = 0;
  }

  function tune() {
    const on = allowed();
    button.setAttribute("aria-pressed", String(on));
    button.lastElementChild.textContent = on ? "Sound on" : "Sound off";
    const player = players.get(current);
    if (!player) return;
    if (!on || document.hidden || !player.frame.classList.contains("on")) silence(player, document.hidden ? 0 : HUSH);
    else if (!player.target) {
      player.target = player.loudness;
      ramp(player, player.loudness, SWELL);
    }
  }

  function reveal(player) {
    player.frame.classList.add("on");
    tune();
  }

  function conceal(player, length) {
    player.frame.classList.remove("on");
    silence(player, length);
  }

  function rewind(player) {
    command(player, "seekTo", player.start, true);
    player.since = performance.now();
  }

  function roll(player) {
    const wait = Math.max(0, player.since + CLEAN - performance.now());
    later(() => reveal(player), wait);
    later(() => conceal(player, FADE), wait + SHOWN);
    later(() => rewind(player), wait + SHOWN + FADE);
    later(() => roll(player), wait + SHOWN + FADE + REST);
  }

  function greet(player) {
    if (player.ready || !player.frame.isConnected) return;
    send(player, { event: "listening" });
    setTimeout(greet, 250, player);
  }

  function prepare(index) {
    const clip = clips[index];
    if (!clip || players.has(index)) return;
    const { video, zoom = 1, volume: loudness = VOLUME } = clip;
    const start = Math.max(0, clip.start - RUNUP);
    const options = new URLSearchParams({
      autoplay: 1, mute: 1, controls: 0, disablekb: 1, playsinline: 1, rel: 0, iv_load_policy: 3,
      enablejsapi: 1, origin: location.origin, start
    });
    const frame = document.createElement("iframe");
    const player = { frame, start, ready: false, since: 0, loudness, volume: 0, target: 0, ramp: 0 };
    frame.className = "film";
    frame.tabIndex = -1;
    frame.title = "Gameplay preview";
    frame.allow = "autoplay; encrypted-media";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.style.setProperty("--zoom", zoom);
    frame.src = `${YOUTUBE}/embed/${video}?${options}`;
    frame.addEventListener("load", () => greet(player));
    players.set(index, player);
    plate.append(frame);
  }

  function drop(index) {
    const player = players.get(index);
    players.delete(index);
    conceal(player, HUSH);
    setTimeout(() => {
      clearInterval(player.ramp);
      player.frame.remove();
    }, FADE);
  }

  addEventListener("message", (event) => {
    if (event.origin !== YOUTUBE) return;
    const [index, player] = [...players].find(([, { frame }]) => frame.contentWindow === event.source) ?? [];
    if (!player) return;
    const { event: name, info } = JSON.parse(event.data);
    if (name === "onReady") player.ready = true;
    const state = info?.playerState;
    if (state === 2 && player.since) {
      refused ||= player.target > 0;
      conceal(player, 0);
      command(player, "playVideo");
      player.since = performance.now();
      tune();
      if (index === current) {
        timers.forEach(clearTimeout);
        timers = [];
        roll(player);
      }
    }
    if (state === 3 && player.frame.classList.contains("on")) conceal(player, HUSH);
    if (state !== 1 || player.since) return;
    player.since = performance.now();
    if (index === current) roll(player);
  });

  const around = (index, step) => (index + step + clips.length) % clips.length;

  function show(index, forward, near = -1) {
    timers.forEach(clearTimeout);
    timers = [];
    current = index;
    const playing = index in clips;
    const kept = playing ? [index, around(index, 1), around(index, -1)] : [near];
    [...players.keys()].filter((at) => !kept.includes(at)).forEach(drop);
    button.hidden = !clips[index] || calm.matches || navigator.connection?.saveData === true;
    tune();
    if (calm.matches || navigator.connection?.saveData) return;
    if (!playing) {
      later(() => prepare(near), AHEAD);
      return;
    }
    const player = players.get(index);
    if (player?.since) roll(player);
    prepare(index);
    later(() => prepare(around(index, forward ? 1 : -1)), AHEAD);
    later(() => prepare(around(index, forward ? -1 : 1)), AHEAD * 3);
  }

  button.addEventListener("click", () => {
    wanted = button.getAttribute("aria-pressed") !== "true";
    refused = false;
    tune();
  });
  document.addEventListener("click", (event) => {
    if (!button.contains(event.target)) tune();
  });
  document.addEventListener("keyup", tune);
  document.addEventListener("visibilitychange", tune);

  setInterval(() => {
    const now = performance.now();
    for (const [index, player] of players) {
      if (index !== current && player.since && now - player.since > REWIND) rewind(player);
    }
  }, 1000);

  return { show };
}
