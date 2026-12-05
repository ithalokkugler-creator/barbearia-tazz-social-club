// LOADER — "Acendendo as luzes"
// Spots acendem em sequência, o logo "alarga" como no original e a barra do logo
// é a barra de progresso real (fontes + foto do hero + página).
import { gsap, $, $$, env } from './core.js';

export function runLoader({ onReveal, onDone }) {
  const root = document.documentElement;
  const loader = $('#loader');
  const live = $('[data-loader-live]');
  const skipBtn = $('[data-loader-skip]');
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    skipBtn?.remove();
    root.classList.remove('is-loading');
    sessionStorage.setItem('tazz:visitou', '1');
    if (live) live.textContent = 'Página carregada.';
    onDone?.();
  };

  if (!env.motion || !loader) {
    loader?.remove();
    skipBtn?.remove();
    onReveal?.();
    finish();
    return;
  }

  const spots = $$('.spot', loader);
  const letters = $$('.logo__tazz .lt', loader);
  const scLines = $$('.logo__sc-line', loader);
  const segA = $('.logo__seg--a', loader);
  const segC = $('.logo__seg--c', loader);
  const stripes = $$('.logo__stripe', loader);
  const bb = $$('.logo__bb span', loader);
  const count = $('[data-loader-count]', loader);
  const doors = $$('.loader__door', loader);
  const meta = $('.loader__meta', loader);
  const center = $('.loader__center', loader);
  const cones = $$('.spot__cone', loader);

  // ---------- Progresso real ----------
  const tasks = [];
  tasks.push(document.fonts ? document.fonts.ready : Promise.resolve());
  const heroImg = $('.hero__layer--base img');
  if (heroImg && !heroImg.complete) {
    tasks.push(new Promise((r) => { heroImg.addEventListener('load', r, { once: true }); heroImg.addEventListener('error', r, { once: true }); }));
  }
  tasks.push(new Promise((r) => (document.readyState === 'complete' ? r() : window.addEventListener('load', r, { once: true }))));

  let done = 0;
  const state = { p: 0, target: 0.08 };
  tasks.forEach((t) => t.then(() => { done++; state.target = Math.max(state.target, done / tasks.length); }));
  // Nunca segura a página mais que ~2,6 s esperando recursos
  // Quem chega por um link de seção (/#servicos) vê a versão curta
  const short = env.returning || !!location.hash;
  const maxTimer = setTimeout(() => (state.target = 1), short ? 900 : 2400);
  const minTime = short ? 0.7 : 1.3;
  const start = performance.now();

  // ---------- Estados iniciais ----------
  // Larguras finais de cada letra (como no logo: T e A estreitos, os Z alargando)
  const finals = letters.map((el) => parseFloat(el.style.getPropertyValue('--w')) || 100);
  gsap.set(letters, { '--w': 50, yPercent: 30, opacity: 0 });
  gsap.set(scLines, { xPercent: -12, opacity: 0 });
  gsap.set(bb, { opacity: 0, y: 6 });
  // ---------- Intro ----------
  // Cada spot acende com "flicker" (lente + cone), só opacidade = barato
  const intro = gsap.timeline();
  spots.forEach((spot, i) => {
    const lens = $('.spot__lens', spot);
    const cone = $('.spot__cone', spot);
    const at = (short ? 0 : 0.25) + i * (short ? 0.04 : 0.16);
    [[lens, 1], [cone, 0.85]].forEach(([el, max]) => {
      intro.to(el, {
        keyframes: [
          { opacity: max, duration: 0.05 },
          { opacity: max * 0.15, duration: 0.06 },
          { opacity: max * 0.9, duration: 0.05 },
          { opacity: max * 0.35, duration: 0.05 },
          { opacity: max, duration: 0.12 },
        ],
        ease: 'none',
      }, at);
    });
  });
  intro.to(letters, {
    '--w': (i) => finals[i],
    yPercent: 0,
    opacity: 1,
    duration: short ? 0.6 : 1.25,
    stagger: 0.07,
    ease: 'tazz.out',
  }, short ? 0 : 0.35);
  intro.to(scLines, { xPercent: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: 'tazz.out' }, short ? 0.1 : 0.7);
  intro.to(bb, { opacity: 1, y: 0, duration: 0.5, stagger: 0.03, ease: 'power2.out' }, short ? 0.15 : 0.9);
  if (short) intro.timeScale(1.6);

  // ---------- Loop de progresso ----------
  // Interpolação baseada em tempo: mesmo em máquina lenta o loader termina no prazo
  const tick = (time, dt) => {
    state.p += (state.target - state.p) * (1 - Math.pow(0.9, Math.min(dt, 200) / 16.67));
    if (state.target - state.p < 0.002) state.p = state.target;
    const p = state.p;
    gsap.set(segA, { scaleX: Math.min(1, p / 0.55) });
    gsap.set(segC, { scaleX: Math.max(0, (p - 0.55) / 0.45) });
    count.textContent = String(Math.round(p * 100)).padStart(3, '0');
    const elapsed = (performance.now() - start) / 1000;
    if (p >= 1 && elapsed >= minTime) {
      gsap.ticker.remove(tick);
      clearTimeout(maxTimer);
      exit();
    }
  };
  gsap.ticker.add(tick);

  // ---------- Pular abertura (botão ou Esc) ----------
  let exiting = false;
  const skip = () => {
    if (exiting) return;
    exiting = true;
    gsap.ticker.remove(tick);
    clearTimeout(maxTimer);
    intro.kill();
    document.removeEventListener('keydown', onKey);
    onReveal?.();
    gsap.to([loader, skipBtn], { opacity: 0, duration: 0.3, ease: 'power2.out', onComplete: () => { loader.remove(); finish(); } });
  };
  const onKey = (e) => { if (e.key === 'Escape') skip(); };
  skipBtn?.addEventListener('click', skip);
  document.addEventListener('keydown', onKey);

  // ---------- Saída: listras encaixam, cones se abrem, portas duplas ----------
  function exit() {
    if (exiting) return;
    exiting = true;
    document.removeEventListener('keydown', onKey);
    gsap.to(skipBtn, { opacity: 0, duration: 0.2 });
    const tl = gsap.timeline({
      onComplete: () => { loader.remove(); finish(); },
    });
    tl.to(stripes, { scaleY: 1, duration: 0.32, stagger: 0.08, ease: 'back.out(3)' })
      .to(cones, { scaleX: 2.4, opacity: 1, duration: 0.45, ease: 'power2.in' }, '+=0.08')
      .to([center, meta], { opacity: 0, scale: 0.97, duration: 0.45, ease: 'power2.in' }, '<0.1')
      .to(spots, { opacity: 0, duration: 0.35 }, '<0.25')
      .add(() => onReveal?.(), '-=0.05')
      .to(doors[0], { xPercent: -101, duration: 0.85, ease: 'tazz.inOut' }, '<')
      .to(doors[1], { xPercent: 101, duration: 0.85, ease: 'tazz.inOut' }, '<');
  }
}
