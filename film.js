const YOUTUBE = "https://www.youtube-nocookie.com";
const ARRIVE = 250;
const AHEAD = 1000;
const CLEAN = 3600;
const RUNUP = 3;
const SHOWN = 8000;
const FADE = 1500;
const REST = 5000;
const REWIND = 14000;

function createFilm(plate, clips, calm) {
  const players = new Map();
  let current = -1;
  let timers = [];

  const later = (task, delay) => timers.push(setTimeout(task, delay));
  const send = (player, message) => player.frame.contentWindow?.postMessage(JSON.stringify({ id: 1, channel: "widget", ...message }), YOUTUBE);
  const command = (player, func, ...args) => send(player, { event: "command", func, args });

  function rewind(player) {
    command(player, "seekTo", player.start, true);
    player.since = performance.now();
  }

  function roll(player) {
    const wait = Math.max(0, player.since + CLEAN - performance.now());
    later(() => player.frame.classList.add("on"), wait);
    later(() => player.frame.classList.remove("on"), wait + SHOWN);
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
    const { video, zoom = 1 } = clip;
    const start = Math.max(0, clip.start - RUNUP);
    const options = new URLSearchParams({
      autoplay: 1, mute: 1, controls: 0, disablekb: 1, playsinline: 1, rel: 0, iv_load_policy: 3,
      enablejsapi: 1, origin: location.origin, start
    });
    const frame = document.createElement("iframe");
    const player = { frame, start, ready: false, since: 0 };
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
    const { frame } = players.get(index);
    players.delete(index);
    frame.classList.remove("on");
    setTimeout(() => frame.remove(), FADE);
  }

  addEventListener("message", (event) => {
    if (event.origin !== YOUTUBE) return;
    const [index, player] = [...players].find(([, { frame }]) => frame.contentWindow === event.source) ?? [];
    if (!player) return;
    const { event: name, info } = JSON.parse(event.data);
    if (name === "onReady") player.ready = true;
    if (info?.playerState !== 1 || player.since) return;
    player.since = performance.now();
    if (index === current) roll(player);
  });

  function show(index, forward) {
    timers.forEach(clearTimeout);
    timers = [];
    current = index;
    [...players.keys()].filter((at) => at !== index).forEach(drop);
    if (calm.matches || navigator.connection?.saveData) return;
    const player = players.get(index);
    if (player?.since) roll(player);
    later(() => prepare(index), ARRIVE);
    later(() => prepare(index + (forward ? 1 : -1)), AHEAD);
  }

  setInterval(() => {
    const now = performance.now();
    for (const [index, player] of players) {
      if (index !== current && player.since && now - player.since > REWIND) rewind(player);
    }
  }, 1000);

  return { show };
}
