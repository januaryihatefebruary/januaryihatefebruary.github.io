const DISCORD = "onkyokurin";
const ROBLOX = "https://www.roblox.com/users/394659448/profile";
const WORK = "https://discord.gg/7K6yVBMPuq";
const DISCORD_ID = "1187841076992680068";
const PRESENCE = { online: "Online", idle: "Idle", dnd: "Busy", offline: "Offline" };
const SKILLS = [
  { name: "Rigging", time: "2 years", detail: "I make custom rigs in Blender for Roblox, with joints, weight painting and IK controls." },
  { name: "Modeling", time: "1.5 years", detail: "I model weapons and stylized assets from a photo, concept or reference." },
  { name: "Building", time: "1 year", detail: "I build maps & environments for Roblox games." },
  { name: "Engineering", time: "4 years", detail: "College-level engineering classes, taken in high school. I plan each project out, write a design proposal for it, then model the parts in Fusion 360 to check how they fit and work together before anything is final." }
];
const FIRST_GAME = 2;
const TWITTER = "https://x.com/januaryihatefeb";
const TIME_ZONE = "America/Chicago";
const PEOPLE = [
  { name: "King Luffy", platform: "YouTube", url: "https://www.youtube.com/channel/UCtJZ3DpylNgl7Ws9xkCtVpg", reach: 381000, unit: "subscribers", tags: ["YouTube", "Roblox", "Animation"], face: "https://yt3.googleusercontent.com/xkNP0QdilRgCHQ9UMgSBEBXJ_HfI_yNslbvBYKxgTwGRjeT8n1oJRJMkhvpzPB1meoMnpXFS=s176-c-k-c0x00ffffff-no-rj" },
  { name: "AI Warehouse", platform: "YouTube", url: "https://www.youtube.com/@aiwarehouse", reach: 831000, unit: "subscribers", tags: ["YouTube", "AI", "Unity"], face: "https://yt3.googleusercontent.com/7P1sp5pNdC_759yvo28wDC_K5fX51tmoxHCpA_2dkT25frd9fflCqWCI72KjIjF8nEGvrf6JQw=s176-c-k-c0x00ffffff-no-rj" },
  { name: "BenereRBLX", platform: "Twitter", url: "https://x.com/BenereRblx", reach: 43000, unit: "followers", tags: ["Roblox", "UGC", "Developer"], face: "https://pbs.twimg.com/profile_images/1479831803758325764/UlnS1st5_400x400.jpg" }
];

const EMBLEMS = {
  Discord: "M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z",
  Roblox: "M18.926 23.998 0 18.892 5.075.002 24 5.108ZM15.348 10.09l-5.282-1.453-1.414 5.273 5.282 1.453z",
  YouTube: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  Twitter: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"
};

const stage = document.getElementById("stage");
const track = document.getElementById("track");
const plate = document.querySelector(".plate");
const icons = document.querySelector(".icons");
const status = document.querySelector("[role=status]");
const menu = [...document.querySelectorAll(".menu button")];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

function short(value) {
  const [size, unit] = value >= 1e9 ? [1e9, "B"] : value >= 1e6 ? [1e6, "M"] : [1e3, "K"];
  const scaled = value / size;
  const places = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
  const factor = 10 ** places;
  return `${Math.floor(scaled * factor) / factor}${unit}+`;
}

const rising = (text, order) => `<span class="cut"><span class="rise" style="--i:${order}">${text}</span></span>`;

function letters(text) {
  let order = 0;
  const words = text.split(" ").map((word) =>
    `<span class="word">${[...word].map((letter) => rising(letter, order++)).join("")}</span>`);
  return `<span class="sr">${text}</span><span aria-hidden="true">${words.join(" ")}</span>`;
}

function rolling(text) {
  const parts = [...text].map((letter, order) => {
    if (!/\d/.test(letter)) return rising(letter, order);
    const reel = Array.from({ length: 10 }, (_, digit) => `<span>${digit}</span>`).join("");
    return `<span class="digit" style="--i:${order};--to:${letter}"><span class="hold">${letter}</span><span class="reel">${reel}</span></span>`;
  });
  return `<span class="sr">${text}</span><span class="reels" aria-hidden="true">${parts.join("")}</span>`;
}

const arrowShape = '<svg viewBox="0 0 12 12"><path d="M2.5 9.5l7-7M4 2.5h5.5V8"/></svg>';
const arrow = `<span class="arrow" aria-hidden="true">${arrowShape}${arrowShape}</span>`;
const label = (text) => `<span class="roll"><span>${text}</span><span aria-hidden="true">${text}</span></span>`;
const link = (href, text, style) => `<a class="pill ${style}" href="${href}" target="_blank" rel="noopener">${label(text)}${arrow}</a>`;

const total = Object.values(STATS.games).reduce((sum, game) => sum + (game.visits || 0), 0);

function openingSlide() {
  const date = new Date(`${STATS.checked}T00:00:00`);
  const ending = { one: "st", two: "nd", few: "rd", other: "th" }[new Intl.PluralRules("en", { type: "ordinal" }).select(date.getDate())];
  const checked = `${date.getDate()}${ending} ${date.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`;
  const middle = (GAMES.length - 1) / 2;
  const columns = GAMES.map((game, index) =>
    `<button class="column" type="button" data-go="${index + FIRST_GAME}" style="--i:${Math.abs(index - middle)}" aria-label="${game.name}">
      <span class="pane"><img fetchpriority="high" src="art/${game.slug}.webp" alt=""><img class="colour" src="art/${game.slug}.webp" alt=""></span><span class="tag">${game.name}</span>
    </button>`).join("");
  return `<section class="slide opening" aria-label="Opening">
    <div class="columns">${columns}</div>
    <div class="intro">
      <h1>${letters("january")}</h1>
      <div class="total">
        <p class="number">${rolling(short(total))}</p>
        <p class="note fade">Combined visits across all games I've worked on.<br>Last updated ${checked}</p>
      </div>
    </div>
  </section>`;
}

function gameSlide(game) {
  const stat = STATS.games[game.universe] || {};
  const figure = !game.place ? [letters("Not public"), "Contribution"]
    : stat.visits ? [rolling(short(stat.visits)), "Visits"]
    : stat.members ? [rolling(short(stat.members)), "Discord members"] : null;
  const opens = game.place && !game.closed;
  const links = [
    opens && link(`https://www.roblox.com/games/${game.place}`, "View on Roblox", "solid"),
    game.discord && link(`https://discord.gg/${game.discord}`, "Discord", opens ? "quiet" : "solid")
  ].filter(Boolean);
  return `<section class="slide game" aria-label="${game.name}">
    <div class="info">
      <div class="title">
        <h2>${letters(game.name)}</h2>
        ${game.formerly ? `<p class="note fade">Formerly ${game.formerly}</p>` : ""}
      </div>
      <div class="facts">
        <div class="rule"></div>
        ${figure ? `<p class="number">${figure[0]}</p><p class="note fade">${figure[1]}</p>` : ""}
        ${links.length ? `<div class="links fade">${links.join("")}</div>` : ""}
      </div>
    </div>
  </section>`;
}

function aboutSlide() {
  const skills = SKILLS.map(({ name, time, detail }, order) =>
    `<li style="--i:${order * 5}">
      <div class="rule"></div>
      <h3><button class="tab" type="button" aria-expanded="false" aria-controls="skill-${order}">
        <span class="skill">${rising(name, order * 5)}</span><span class="note fade">${time}</span><span class="sign fade" aria-hidden="true"></span>
      </button></h3>
      <div class="body" id="skill-${order}" inert><div class="fade"><p>${detail}</p></div></div>
    </li>`);
  return `<section class="slide about" aria-label="About me">
    <div class="story">
      <h2>${letters("About me")}</h2>
      <p class="fade">Hello, I'm January. I'm 18 and a Roblox developer. I do building, modeling, rigging, engineering and more.</p>
      <div class="links fade">${link(WORK, "See my portfolio", "solid")}</div>
    </div>
    <div class="portrait"><img src="art/prairie-dog.webp" alt="A prairie dog wearing a blue bow tie"></div>
    <ul aria-label="Skills">${skills.join("")}</ul>
  </section>`;
}

function peopleSlide() {
  const panels = PEOPLE.map(({ name, platform, url, reach, unit, tags, face }, order) =>
    `<a class="panel fade" href="${url}" target="_blank" rel="noopener" style="--i:${order * 6}">
      <span class="top"><img class="face" src="${face}" alt="" loading="lazy" referrerpolicy="no-referrer"><span class="arrow" aria-hidden="true">${arrowShape}${arrowShape}</span></span>
      <span class="name">${name}</span>
      <span class="note"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${EMBLEMS[platform]}"/></svg>${short(reach)} ${unit}</span>
      <span class="tags">${tags.map((tag) => `<span>${tag}</span>`).join("")}</span>
    </a>`);
  return `<section class="slide contact people" aria-label="People I've worked with"><div class="head"><h2>${letters("Worked with")}</h2><p class="lead fade">${short(PEOPLE.reduce((sum, person) => sum + person.reach, 0))} followers and subscribers combined</p></div><div class="panels">${panels.join("")}</div></section>`;
}

function contactSlide() {
  const rows = [
    ["Discord", `@${DISCORD}`, `<div class="links">${link(`https://discord.com/users/${DISCORD_ID}`, "Add me", "solid")}<button class="pill quiet" type="button" data-copy aria-label="Copy Discord username">${label("Copy")}</button></div>`],
    ["Roblox", "@Onkyokurin", link(ROBLOX, "Open profile", "quiet")],
    ["Twitter", "@januaryihatefeb", link(TWITTER, "Open profile", "quiet")]
  ];
  const items = rows.map(([name, handle, action], order) =>
    `<li style="--i:${order * 4};--row:${order + 1}"><div class="rule"></div><p class="note fade"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${EMBLEMS[name]}"/></svg>${name}${name === "Discord" ? `<span class="live" hidden></span>` : ""}</p><p class="handle">${rising(handle, order * 4)}</p><div class="fade">${action}</div></li>`);
  return `<section class="slide contact" aria-label="Contact"><div class="head"><h2>${letters("Get in touch")}</h2><p class="clock fade"></p></div><ul>${items.join("")}</ul></section>`;
}

stage.innerHTML = openingSlide() + aboutSlide() + GAMES.map(gameSlide).join("") + peopleSlide() + contactSlide();
const slides = [...stage.children];
const last = slides.length - 1;
const GAMES_SECTION = 2;
let seen = FIRST_GAME;
const PEOPLE_SLIDE = last - 1;
const sectionOf = (index) => index < PEOPLE_SLIDE ? Math.min(index, GAMES_SECTION) : index - PEOPLE_SLIDE + GAMES_SECTION + 1;
const slideOf = (section) => [0, 1, seen, PEOPLE_SLIDE, last][section];
menu.forEach((button, at) => { button.dataset.section = at; });
track.innerHTML = "<div></div>".repeat(menu.length);

const flip = document.createElement("div");
flip.className = "flip";
flip.innerHTML = [[-1, "Previous game", "M14.5 5.5L8 12l6.5 6.5"], [1, "Next game", "M9.5 5.5L16 12l-6.5 6.5"]].map(([step, name, path]) =>
  `<button type="button" data-step="${step}" aria-label="${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></button>`).join("");

icons.innerHTML = `${GAMES.map((game, index) =>
  `<button type="button" data-go="${index + FIRST_GAME}" aria-label="${game.name}"><img src="icons/${game.slug}.webp" alt=""></button>`).join("")}<span class="marker"></span>`;
const buttons = [...icons.querySelectorAll("button")];
const marker = icons.querySelector(".marker");
stage.addEventListener("error", ({ target }) => {
  if (target.classList.contains("face")) target.hidden = true;
}, true);
icons.addEventListener("error", ({ target }) => {
  if (target.dataset.retried) return;
  target.dataset.retried = true;
  setTimeout(() => { target.src += "?again"; }, 1500);
}, true);

const sources = GAMES.map((game) => ({ art: `art/${game.slug}.webp`, haze: `art/${game.slug}-blur.webp`, full: `art/${game.slug}-full.webp` }));
const openedAsFile = location.protocol === "file:";
const scene = (!openedAsFile && createScene(document.getElementById("scene"), plate, sources, calm)) || createPlainScene(plate, sources);
const film = createFilm(plate, GAMES.map((game) => game.clip), calm);
plate.append(flip);

let active = -1;
let changed = -Infinity;

const position = () => scrollY / track.firstElementChild.offsetHeight;

function mark(button, current) {
  if (current) button.setAttribute("aria-current", "true");
  else button.removeAttribute("aria-current");
}

function setActive(index) {
  if (index === active) return;
  const forward = index > active;
  const now = performance.now();
  const quick = now - changed < 900;
  changed = now;
  const leaving = slides[active];
  const entering = slides[index];
  active = index;

  stage.style.setProperty("--way", forward ? 1 : -1);
  stage.style.setProperty("--pace", quick ? 0.3 : 0.62);
  slides.forEach((slide) => { if (slide !== leaving) slide.classList.remove("out"); });
  if (leaving) {
    leaving.classList.remove("on");
    leaving.classList.add("out");
  }
  entering.classList.add("reset");
  entering.getBoundingClientRect();
  entering.classList.remove("reset");
  entering.classList.add("on");

  const game = index - FIRST_GAME;
  const inGames = game in GAMES;
  document.body.classList.toggle("in-games", inGames);
  scene.show(inGames ? game : index === last ? SUNSET : -1, forward, quick);
  film.show(game, forward, index === 1 ? seen - FIRST_GAME : -1);

  if (inGames) seen = index;
  const section = sectionOf(index);
  menu.forEach((button, at) => mark(button, at === section));
  buttons.forEach((button, at) => mark(button, at === game));
  const current = buttons[game];
  if (current) {
    marker.style.transform = `translateX(${current.offsetLeft}px)`;
    icons.scrollLeft = current.offsetLeft - (icons.clientWidth - current.offsetWidth) / 2;
  }
}

function follow() {
  const section = Math.min(Math.max(Math.round(position()), 0), menu.length - 1);
  if (active < 0 || section !== sectionOf(active)) setActive(slideOf(section));
}

function go(index) {
  const target = Math.min(Math.max(index, 0), last);
  scrollTo({ top: sectionOf(target) * track.firstElementChild.offsetHeight, behavior: "instant" });
  setActive(target);
}

const goSection = (section) => go(slideOf(Math.min(Math.max(section, 0), menu.length - 1)));

function flipGame(step) {
  if (active - FIRST_GAME in GAMES) go(FIRST_GAME + (active - FIRST_GAME + step + GAMES.length) % GAMES.length);
}

const wheel = { push: 0, turnedAt: 0, turned: false, quiet: 0 };
addEventListener("wheel", (event) => {
  if (event.ctrlKey) return;
  event.preventDefault();
  clearTimeout(wheel.quiet);
  wheel.quiet = setTimeout(() => {
    wheel.turned = false;
    wheel.push = 0;
  }, 140);
  const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
  const delta = sideways ? event.deltaX : event.deltaY;
  const strength = event.deltaMode ? delta * 33 : delta;
  const notch = (sideways ? event.wheelDeltaX : event.wheelDeltaY) % 120 === 0 && Math.abs(strength) >= 80;
  if (wheel.turned && (event.timeStamp - wheel.turnedAt < (notch ? 140 : 700) || Math.abs(strength) < 40)) return;
  if (wheel.turned) wheel.push = 0;
  wheel.push += strength;
  if (Math.abs(wheel.push) < 30) return;
  const step = Math.sign(wheel.push);
  if (sideways || event.target.closest(".strip")) flipGame(step);
  else goSection(sectionOf(active) + step);
  wheel.push = 0;
  wheel.turned = true;
  wheel.turnedAt = event.timeStamp;
}, { passive: false });

const row = document.querySelector(".columns");
const columns = [...row.children];
let lit = 0;
setInterval(() => {
  if (active !== 0 || document.hidden || calm.matches || row.matches(":hover, :focus-within")) return;
  const visible = columns.filter((column) => column.offsetWidth > 0);
  columns[lit].classList.remove("lit");
  lit = (lit + 4) % visible.length;
  columns[lit].classList.add("lit");
}, 2600);
row.addEventListener("pointerenter", () => columns[lit].classList.remove("lit"));

function copyWithSelection() {
  const field = document.createElement("textarea");
  const focused = document.activeElement;
  field.value = DISCORD;
  field.className = "sr";
  document.body.append(field);
  field.focus({ preventScroll: true });
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  focused?.focus({ preventScroll: true });
  return copied;
}

const home = document.querySelector(".home");
home.addEventListener("pointerenter", () => {
  const strokes = home.getAnimations({ subtree: true }).filter((animation) => animation.animationName === "draw");
  if (strokes.some((stroke) => stroke.playState === "running")) return;
  strokes.forEach((stroke) => stroke.play());
});

const live = document.querySelector(".live");
async function refreshPresence() {
  if (document.hidden) return;
  const response = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`).catch(() => null);
  live.hidden = !response?.ok;
  if (live.hidden) return;
  const { data } = await response.json();
  live.dataset.state = data.discord_status;
  live.textContent = PRESENCE[data.discord_status];
}
refreshPresence();
setInterval(refreshPresence, 60000);

const clock = document.querySelector(".clock");
function clockIn(timeZone, now) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric"
  }).formatToParts(now).map(({ type, value }) => [type, Number(value)]));
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
}

function showTime() {
  const now = new Date();
  const time = now.toLocaleTimeString("en-US", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" });
  const zone = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, timeZoneName: "short" }).formatToParts(now).find((part) => part.type === "timeZoneName").value;
  const visitor = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const minutes = Math.round((clockIn(TIME_ZONE, now) - clockIn(visitor, now)) / 60000);
  const hours = Math.floor(Math.abs(minutes) / 60);
  const rest = Math.abs(minutes) % 60;
  const amount = [hours && `${hours} hour${hours === 1 ? "" : "s"}`, rest && `${rest} min`].filter(Boolean).join(" ");
  const apart = minutes === 0 ? "same as yours" : `${amount} ${minutes > 0 ? "ahead of" : "behind"} you`;
  const day = new Date(clockIn(TIME_ZONE, now)).getUTCDate() === new Date(clockIn(visitor, now)).getUTCDate() ? "" : `${now.toLocaleDateString("en-US", { timeZone: TIME_ZONE, weekday: "short" })} `;
  clock.textContent = `My time is ${day}${time} ${zone}, ${apart}`;
}
showTime();
setInterval(showTime, 15000);
document.addEventListener("visibilitychange", showTime);

let restore;
async function copyHandle(button) {
  let copied = true;
  try {
    await navigator.clipboard.writeText(DISCORD);
  } catch {
    copied = copyWithSelection();
  }
  const [first, second] = button.querySelector(".roll").children;
  second.textContent = copied ? "Copied" : "Copy failed";
  button.classList.add("done");
  status.textContent = copied ? `Copied ${DISCORD}` : `Copy failed. Discord: ${DISCORD}`;
  clearTimeout(restore);
  restore = setTimeout(() => {
    button.classList.remove("done");
    second.textContent = first.textContent;
  }, 1800);
}

const about = document.querySelector(".about");
const tabs = [...about.querySelectorAll(".tab")];

function openTab(chosen) {
  for (const tab of tabs) {
    const open = tab === chosen && tab.getAttribute("aria-expanded") !== "true";
    tab.setAttribute("aria-expanded", String(open));
    tab.closest("li").classList.toggle("open", open);
    document.getElementById(tab.getAttribute("aria-controls")).inert = !open;
  }
  about.classList.toggle("reading", tabs.some((tab) => tab.getAttribute("aria-expanded") === "true"));
}

tabs.forEach((tab) => tab.addEventListener("click", () => openTab(tab)));
if (matchMedia("(min-width: 761px) and (min-height: 521px) and (min-aspect-ratio: 1)").matches) openTab(tabs[0]);

document.addEventListener("click", (event) => {
  const jump = event.target.closest("[data-go]");
  if (jump) go(Number(jump.dataset.go));
  const section = event.target.closest("[data-section]");
  if (section) goSection(Number(section.dataset.section));
  const turn = event.target.closest("[data-step]");
  if (turn) flipGame(Number(turn.dataset.step));
  const copy = event.target.closest("[data-copy]");
  if (copy) copyHandle(copy);
});

let touched = null;
addEventListener("touchstart", (event) => {
  const { clientX, clientY } = event.touches[0];
  touched = event.touches.length === 1 && !event.target.closest(".strip") ? { clientX, clientY } : null;
}, { passive: true });
addEventListener("touchend", (event) => {
  if (!touched) return;
  const { clientX, clientY } = event.changedTouches[0];
  const across = touched.clientX - clientX;
  if (Math.abs(across) > 45 && Math.abs(across) > Math.abs(touched.clientY - clientY) * 1.5) flipGame(Math.sign(across));
  touched = null;
}, { passive: true });

const SIDE_STEPS = { ArrowRight: 1, ArrowLeft: -1 };
const STEPS = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key in STEPS) goSection(sectionOf(active) + STEPS[event.key]);
  else if (event.key in SIDE_STEPS) flipGame(SIDE_STEPS[event.key]);
  else if (event.key === "Home") go(0);
  else if (event.key === "End") go(last);
  else return;
  event.preventDefault();
});

const fonts = Promise.race([document.fonts.ready, new Promise((done) => setTimeout(done, 1200))]);
fonts.then(() => {
  scene.resize();
  follow();
  addEventListener("scroll", follow, { passive: true });
  addEventListener("resize", () => {
    scene.resize();
    go(active);
  });
});
