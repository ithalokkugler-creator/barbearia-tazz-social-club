"use strict";

const $ = (selector, scope = document) => scope.querySelector(selector);
const all = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const root = document.documentElement;
const hero = $(".hero");
const menu = $("#menu");
const menuButton = $(".menu-button");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

function getPreference(storage, key) {
  try { return window[storage].getItem(key); } catch { return null; }
}

function savePreference(storage, key, value) {
  try { window[storage].setItem(key, value); } catch { /* Storage can be disabled for local files. */ }
}

let pauseMotion = getPreference("localStorage", "tazz-pause") === "1";
const reduced = () => pauseMotion || motionPreference.matches;

function applyMotion() {
  root.classList.toggle("still", reduced());
  all(".motion-toggle").forEach(button => {
    button.textContent = motionPreference.matches ? "Movimento reduzido pelo sistema" : pauseMotion ? "Retomar animações" : "Pausar animações";
    button.disabled = motionPreference.matches;
  });
  if (reduced()) hero.classList.remove("lit");
}

all(".motion-toggle").forEach(button => button.addEventListener("click", () => {
  pauseMotion = !pauseMotion;
  savePreference("localStorage", "tazz-pause", pauseMotion ? "1" : "0");
  applyMotion();
}));
motionPreference.addEventListener("change", applyMotion);
applyMotion();

// The real assets set the progress target. The time ceiling also lets the page
// open on a slow connection or if the browser declines to decode a font.
const heroImage = $(".scene img");
const critical = [
  document.fonts.load("1em Anton"), document.fonts.load("italic 1em Instrument"),
  document.fonts.load("500 1em Plex"), heroImage.decode()
];
let completedAssets = 0;
critical.forEach(task => Promise.resolve(task).catch(() => {}).then(() => completedAssets++));
let introRun = 0;

function openHouse(replay = false) {
  const run = ++introRun;
  const short = !replay && getPreference("sessionStorage", "tazz-entered") === "1";
  const duration = reduced() ? 180 : short ? 430 : 1650;
  const deadline = reduced() ? 300 : short ? 800 : 2650;
  const intro = $("#intro");
  root.classList.toggle("short-intro", short);
  root.classList.remove("ready");
  intro.style.setProperty("--load", 0);
  $("#percent").textContent = "000%";
  if (replay && !reduced()) {
    all(".light-rail i, .intro-mark img", intro).forEach(element => {
      element.getAnimations({ subtree: true }).forEach(animation => {
        animation.currentTime = 0;
        animation.play();
      });
    });
  }
  const start = performance.now();
  function frame(now) {
    if (run !== introRun) return;
    const elapsed = now - start;
    const value = elapsed >= deadline ? 1 : Math.min(1, elapsed / duration, .15 + .85 * completedAssets / critical.length);
    intro.style.setProperty("--load", value);
    $("#percent").textContent = String(Math.floor(value * 100)).padStart(3, "0") + "%";
    if (value < 1) return requestAnimationFrame(frame);
    window.clearTimeout(window.introFallback);
    root.classList.add("ready");
    savePreference("sessionStorage", "tazz-entered", "1");
  }
  requestAnimationFrame(frame);
}

openHouse();

const scenes = [
  { first: "Padrão", last: "Tazz", subtitle: "Uma nova experiência para uma antiga tradição.", label: "O corte", link: "Conheça a casa", target: "#casa" },
  { first: "Barba", last: "clássica", subtitle: "Toalha quente. Espuma artesanal. Sem pressa.", label: "A barba", link: "Veja o ritual", target: "#ritual" },
  { first: "A casa", last: "é sua", subtitle: "O clima é retrô. A atenção é toda sua.", label: "O salão", link: "Como visitar", target: "#visite" }
];
let sceneIndex = 0;
const copy = $(".hero-copy");
const more = $("#hero-more");
const scenePictures = all(".scene");

function showScene(index, announce = true) {
  sceneIndex = (index + scenes.length) % scenes.length;
  const scene = scenes[sceneIndex];
  scenePictures.forEach((picture, i) => picture.classList.toggle("active", i === sceneIndex));
  copy.classList.add("switching");
  $("#line-one").textContent = scene.first;
  $("#line-two span").textContent = scene.last;
  $("#hero-sub").textContent = scene.subtitle;
  more.firstChild.nodeValue = scene.link;
  more.setAttribute("href", scene.target);
  $("#scene-num").textContent = String(sceneIndex + 1).padStart(2, "0");
  $("#scene-label").textContent = scene.label;
  $(".track i").style.width = ((sceneIndex + 1) / scenes.length * 100) + "%";
  void copy.offsetWidth;
  copy.classList.remove("switching");
  if (announce) $("#announcement").textContent = "Cena " + (sceneIndex + 1) + " de 3. " + scene.first + " " + scene.last + ". " + scene.subtitle;
}

$("#previous").addEventListener("click", () => showScene(sceneIndex - 1));
$("#next").addEventListener("click", () => showScene(sceneIndex + 1));
hero.addEventListener("keydown", event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  showScene(sceneIndex + (event.key === "ArrowLeft" ? -1 : 1));
});
let touchStart;
hero.addEventListener("touchstart", event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
hero.addEventListener("touchend", event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX - touchStart.clientX;
  const dy = event.changedTouches[0].clientY - touchStart.clientY;
  touchStart = null;
  if (Math.abs(dx) > 65 && Math.abs(dx) > 1.8 * Math.abs(dy)) showScene(sceneIndex + (dx < 0 ? 1 : -1));
}, { passive: true });
hero.addEventListener("touchcancel", () => { touchStart = null; });

const clock = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
function updateClock() { $("#local-time").textContent = clock.format(new Date()); }
updateClock();
window.setInterval(updateClock, 15000);

let scrollFrame = 0;
function updateScroll() {
  scrollFrame = 0;
  const y = Math.max(0, window.scrollY);
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  root.style.setProperty("--read", Math.min(1, y / max));
  if (reduced() || y > hero.offsetHeight + 100) return;
  hero.style.setProperty("--stamp", Math.min(y * .065, 32) + "deg");
  hero.style.setProperty("--drift", Math.min(y * .085, 40) + "px");
}
function scheduleScroll() { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); }
window.addEventListener("scroll", scheduleScroll, { passive: true });
window.addEventListener("resize", scheduleScroll);
scheduleScroll();
hero.addEventListener("pointermove", event => {
  if (!finePointer.matches || reduced()) return;
  const rect = hero.getBoundingClientRect();
  hero.style.setProperty("--mx", (event.clientX - rect.left) + "px");
  hero.style.setProperty("--my", (event.clientY - rect.top) + "px");
  hero.classList.add("lit");
});
hero.addEventListener("pointerleave", () => hero.classList.remove("lit"));

function dismissMenu() { if (menu.open) menu.close(); }
menuButton.addEventListener("click", () => {
  menu.showModal();
  root.classList.add("menu-open");
  menuButton.setAttribute("aria-expanded", "true");
  $(".close-menu").focus();
});
menu.addEventListener("close", () => {
  root.classList.remove("menu-open");
  menuButton.setAttribute("aria-expanded", "false");
});
$(".close-menu").addEventListener("click", dismissMenu);
$(".menu-mirror").addEventListener("click", dismissMenu);
all(".menu-content nav a").forEach(link => {
  const preview = () => { $(".menu-mirror img").src = "assets/" + link.dataset.preview + ".webp"; };
  link.addEventListener("focus", preview);
  link.addEventListener("pointerenter", preview);
  link.addEventListener("click", () => {
    dismissMenu();
    const section = $(link.hash);
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  });
});
all(".replay").forEach(button => button.addEventListener("click", () => {
  dismissMenu();
  window.scrollTo({ top: 0, behavior: "instant" });
  history.replaceState(history.state, "", location.href.split("#")[0] + "#inicio");
  $(".header .brand").focus({ preventScroll: true });
  showScene(0, false);
  openHouse(true);
}));

const audio = new Audio();
audio.loop = true;
audio.preload = "none";
audio.volume = .44;
audio.src = "assets/som-da-casa.mp3";
const sound = $(".sound");
let soundEnabled = false;
function showSoundState(enabled) {
  soundEnabled = enabled;
  sound.setAttribute("aria-pressed", String(enabled));
  $("#sound-state").textContent = enabled ? "Som on" : "Som off";
}
async function playSound() {
  try { await audio.play(); } catch { showSoundState(false); }
}
sound.addEventListener("click", () => {
  showSoundState(!soundEnabled);
  if (soundEnabled) playSound();
  else audio.pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) audio.pause();
  else if (soundEnabled) playSound();
});

if ("IntersectionObserver" in window) {
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.remove("waiting");
    reveal.unobserve(entry.target);
  }), { threshold: .05 });
  all(".story-copy, .service-heading, .ritual-heading, .visit-info").forEach(element => {
    element.dataset.reveal = "";
    if (element.getBoundingClientRect().top > innerHeight) element.classList.add("waiting");
    reveal.observe(element);
  });
  const navLinks = all(".desktop-nav a");
  const currentSection = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        if (link.hash === "#" + entry.target.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-18% 0px -65% 0px" });
  all("main section[id]").forEach(section => currentSection.observe(section));
}
