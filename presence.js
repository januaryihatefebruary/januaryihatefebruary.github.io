function createPresence(card, picker, caption, calm) {
  const ICONS = "https://is1-ssl.mzstatic.com/image/thumb";
  const APP_ID = "1583235051376607434";
  const TURN = 3800;
  const VERBS = { 0: "Playing", 2: "Listening to", 3: "Watching" };
  const PROFILE = { label: "My Roblox profile", url: ROBLOX };
  const game = GAMES.find(({ slug }) => slug === "sailor-piece");
  const EXAMPLES = [
    { name: "Roblox Studio", type: 0, image: "https://upload.wikimedia.org/wikipedia/commons/e/ee/Roblox_Studio_icon_2025.svg", details: "Roblox Studio", buttons: [PROFILE] },
    { name: "Roblox game", type: 0, logo: `${ICONS}/Purple211/v4/02/c1/fd/02c1fd54-5fed-f825-0c62-6a5095301157/AppIcon-0-0-1x_U007epad-0-1-0-85-220.png/256x256bb.png`, image: `icons/${game.slug}.webp`, details: game.name, state: "Playing on Roblox", buttons: [{ label: "View this game", url: `https://www.roblox.com/games/${game.place}` }, PROFILE] },
    { name: "Twitch stream", type: 0, image: `${ICONS}/Purple211/v4/e2/40/86/e240866a-fb12-4db6-770e-eb401d107294/TwitchAppIcon-0-0-1x_U007epad-0-1-0-0-sRGB-0-0-0-85-220.png/256x256bb.png`, details: "My stream", state: "Live on Twitch", buttons: [{ label: "Watch my stream", url: "https://www.twitch.tv/januarychan" }, PROFILE] },
    { name: "SoundCloud song", type: 2, image: `${ICONS}/Purple211/v4/2b/5e/00/2b5e007f-3651-939c-6b10-19cb6a0f0a14/AppIcon-0-0-1x_U007epad-0-1-0-85-220.png/256x256bb.png`, details: "The song I have on", state: "Artist", buttons: [PROFILE] },
    { name: "YouTube video", type: 3, image: `${ICONS}/Purple221/v4/01/77/e7/0177e7c3-4911-c8e3-3a9f-c3b4c25ccad0/logo_youtube_2024_q4_color-0-0-1x_U007emarketing-0-0-0-7-0-0-0-85-220.png/256x256bb.png`, details: "The video I'm watching", state: "Channel", buttons: [PROFILE] }
  ];

  const safe = (text) => String(text ?? "").replace(/[&<>"]/g, (letter) => `&#${letter.charCodeAt(0)};`);
  const artwork = (image) => image?.startsWith("mp:external/") ? `https://media.discordapp.net/${image.slice(3)}` : "";

  let shown = 0;
  let started = Date.now();
  let live = null;
  let picked = false;
  let visible = false;
  let turn = 0;

  picker.innerHTML = EXAMPLES.map(({ name, logo, image }, at) =>
    `<button type="button" data-example="${at}" aria-label="${name}"><img src="${logo ?? image}" alt=""></button>`).join("");
  const choices = [...picker.children];

  function tick() {
    const seconds = Math.max(Math.floor((Date.now() - started) / 1000), 0);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    const parts = hours ? [hours, String(minutes).padStart(2, "0")] : [minutes];
    card.querySelector("time").textContent = [...parts, String(seconds % 60).padStart(2, "0")].join(":");
  }

  function draw({ type, image, logo, details, state, buttons = [] }) {
    card.innerHTML = `<p class="verb">${VERBS[type] ?? "Playing"}${type ? " January's Life" : ""}</p>
      <div class="cover">${image ? `<img src="${safe(image)}" alt="">` : ""}${logo ? `<img class="bubble" src="${safe(logo)}" alt="">` : ""}</div>
      <div class="lines"><strong>January's Life</strong><span>${safe(details)}</span>${state ? `<span>${safe(state)}</span>` : ""}<time></time></div>
      ${buttons.length ? `<div class="actions">${buttons.map(({ label, url }) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`).join("")}</div>` : ""}`;
    tick();
  }

  function choose(at) {
    shown = at;
    started = Date.now();
    choices.forEach((choice, order) => choice.setAttribute("aria-pressed", String(order === at)));
    draw(EXAMPLES[at]);
  }

  function schedule() {
    clearInterval(turn);
    if (visible && !picked && !live && !calm.matches) turn = setInterval(() => {
      if (!document.hidden && !card.matches(":hover, :focus-within")) choose((shown + 1) % EXAMPLES.length);
    }, TURN);
  }

  picker.addEventListener("click", ({ target }) => {
    const choice = target.closest("[data-example]");
    if (!choice) return;
    picked = true;
    schedule();
    choose(Number(choice.dataset.example));
  });

  setInterval(() => { if (visible) tick(); }, 1000);
  choose(0);

  function show(on) {
    if (on === visible) return;
    visible = on;
    picked = false;
    if (on && !live) choose(0);
    schedule();
  }

  function update(activities) {
    const activity = activities.find((item) => item.application_id === APP_ID) ?? null;
    const signature = activity && JSON.stringify([activity.type, activity.details, activity.state, activity.assets, activity.timestamps]);
    if (signature === live) return;
    live = signature;
    picker.hidden = Boolean(activity);
    caption.textContent = activity ? "Live from my Discord right now" : "Tap one to see what it shows";
    if (activity) {
      started = activity.timestamps?.start ?? Date.now();
      draw({ type: activity.type, image: artwork(activity.assets?.large_image), logo: artwork(activity.assets?.small_image), details: activity.details, state: activity.state, buttons: [PROFILE] });
    } else choose(0);
    schedule();
  }

  return { show, update };
}
