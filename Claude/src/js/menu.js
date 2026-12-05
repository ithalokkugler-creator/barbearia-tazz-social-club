// MENU "REFLEXO NO ESPELHO"
// A página encolhe, gira levemente e ganha a moldura verde-sálvia dos espelhos do salão.
// Navegar pelo menu usa a transição "listras do poste".
import { gsap, ScrollTrigger, $, $$, env, stopScroll, startScroll, lenis } from './core.js';

const root = document.documentElement;
let open = false;
let busy = false;
let lastFocus = null;

export function initMenu() {
  const btn = $('[data-menu-btn]');
  const label = $('[data-menu-label]');
  const app = $('[data-app]');
  const frame = $('[data-mirror-frame]');
  const menu = $('[data-menu]');
  const links = $$('.menu__link', menu);
  const words = $$('.menu__word', menu);
  const foot = $('.menu__foot', menu);
  const eyebrow = $('.menu__eyebrow', menu);

  menu.setAttribute('aria-hidden', 'true');
  menu.inert = true;

  const geom = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    // Celular: a página desce como uma cortina e fica "espiando" embaixo (toque nela fecha)
    if (vw < 768) return { scale: 0.86, x: 0, y: vh * 0.8, rotY: 0, persp: 1600 };
    return { scale: 0.46, x: vw * 0.215, y: vh * 0.05, rotY: -7, persp: 1800 };
  };

  function setClip(round = 0) {
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const docH = app.offsetHeight;
    app.style.transformOrigin = `50% ${sy + vh / 2}px`;
    app.style.clipPath = `inset(${sy}px 0px ${Math.max(0, docH - sy - vh)}px 0px round ${round}px)`;
  }

  function openMenu(viaTeclado = false) {
    if (busy || open) return;
    busy = true; open = true;
    lastFocus = document.activeElement;
    stopScroll();
    setClip(0);
    root.classList.add('menu-open', 'menu-anim');
    btn.setAttribute('aria-expanded', 'true');
    label.textContent = 'Fechar';
    menu.setAttribute('aria-hidden', 'false');
    menu.inert = false;
    app.inert = true;
    const g = geom();
    const d = env.motion ? 0.95 : 0.01;
    const tl = gsap.timeline({ onComplete: () => { busy = false; if (viaTeclado) links[0]?.focus({ preventScroll: true }); } });
    tl.to([app, frame], {
      scale: g.scale, x: g.x, y: g.y, rotationY: g.rotY, transformPerspective: g.persp,
      duration: d, ease: 'tazz.inOut',
    }, 0)
      .to(frame, { opacity: 1, duration: d * 0.6, ease: 'power2.out' }, d * 0.25)
      .to(app, { filter: env.mobile ? 'brightness(0.6)' : 'brightness(0.92)', duration: d }, 0)
      .fromTo(eyebrow, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, d * 0.4)
      .fromTo(words, { '--wdth': 50, yPercent: 60, opacity: 0 }, {
        '--wdth': 88, yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.055, ease: 'tazz.out',
      }, d * 0.35)
      .fromTo(foot, { opacity: 0 }, { opacity: 1, duration: 0.6 }, d * 0.8);
  }

  function closeMenu({ instant = false } = {}) {
    if (!open) return Promise.resolve();
    busy = true;
    const d = instant || !env.motion ? 0.01 : 0.75;
    return new Promise((resolve) => {
      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set([app, frame], { clearProps: 'transform,filter' });
          gsap.set(frame, { opacity: 0 });
          app.style.clipPath = '';
          app.style.transformOrigin = '';
          root.classList.remove('menu-open', 'menu-anim');
          menu.setAttribute('aria-hidden', 'true');
          menu.inert = true;
          app.inert = false;
          open = false; busy = false;
          startScroll();
          resolve();
        },
      });
      tl.to(words, { opacity: 0, yPercent: -30, duration: d * 0.5, stagger: 0.02, ease: 'power2.in' }, 0)
        .to([eyebrow, foot], { opacity: 0, duration: d * 0.4 }, 0)
        .to(frame, { opacity: 0, duration: d * 0.5 }, d * 0.3)
        .to([app, frame], { scale: 1, x: 0, y: 0, rotationY: 0, duration: d, ease: 'tazz.inOut' }, d * 0.15)
        .to(app, { filter: 'brightness(1)', duration: d }, d * 0.15);
      btn.setAttribute('aria-expanded', 'false');
      label.textContent = 'Menu';
    });
  }

  btn.addEventListener('click', (e) => (open ? closeMenu().then(() => lastFocus?.focus?.()) : openMenu(e.detail === 0)));
  frame.addEventListener('click', () => closeMenu());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) closeMenu().then(() => btn.focus()); });
  window.addEventListener('resize', () => { if (open) closeMenu({ instant: true }); });

  // Hover: a palavra estica (wdth)
  links.forEach((a) => {
    const w = $('.menu__word', a);
    a.addEventListener('mouseenter', () => gsap.to(w, { '--wdth': 124, duration: 0.5, ease: 'tazz.out' }));
    a.addEventListener('mouseleave', () => gsap.to(w, { '--wdth': 88, duration: 0.6, ease: 'tazz.out' }));
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(a.getAttribute('href'), $('.menu__word', a).textContent, () => closeMenu({ instant: true }));
    });
  });

  // Itens do índice (S3) também usam a transição de listras
  $$('[data-indice-item]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(a.getAttribute('href'), $('.indice__word', a).textContent);
    });
  });
}

// ---------- Endereço e foco ----------
// O título da seção recebe o foco (sem rolar), para o teclado continuar dali.
function focusSection(target) {
  const el = $('h2', target) || target;
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.classList.add('is-focus-target');
  el.focus({ preventScroll: true });
}

function jumpNow(target) {
  if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
  else window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY);
  ScrollTrigger.update();
}

// Chegada por /#servicos e botões Voltar/Avançar do navegador
export function initHashNav() {
  const go = () => {
    const target = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
    if (target) { jumpNow(target); focusSection(target); }
    else if (!location.hash) jumpNow(document.body);
  };
  window.addEventListener('popstate', go);
  if (location.hash.length > 1) requestAnimationFrame(go);
}

// ---------- Transição "listras do poste" ----------
export function navigate(hash, word = 'Tazz', beforeJump) {
  const target = $(hash);
  if (!target) return;
  if (location.hash !== hash) history.pushState(null, '', hash);
  const wrap = $('[data-stripes]');
  const bands = $$('.stripes-transition__band', wrap);
  const black = $('.stripes-transition__black', wrap);
  const wordEl = $('[data-stripes-word]', wrap);

  const jump = async () => {
    await beforeJump?.();
    jumpNow(target);
    focusSection(target);
  };

  if (!env.motion) { jump(); return; }

  wordEl.textContent = word.trim();
  wrap.classList.add('is-active');
  const vw = window.innerWidth;
  const tl = gsap.timeline({ onComplete: () => { wrap.classList.remove('is-active'); gsap.set([bands, black, wordEl], { clearProps: 'all' }); } });
  tl.set(bands, { x: -vw * 0.8, skewX: -20 })
    .to(bands, { x: vw * 1.4, duration: 0.9, stagger: 0.07, ease: 'tazz.inOut' }, 0)
    .fromTo(black, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.62, ease: 'tazz.inOut' }, 0.16)
    .fromTo(wordEl, { '--wdth': 50, opacity: 0 }, { '--wdth': 120, opacity: 1, duration: 0.55, ease: 'tazz.out' }, 0.45)
    .add(() => { jump(); }, 0.8)
    .to(wordEl, { opacity: 0, duration: 0.25 }, 1.0)
    .to(black, { clipPath: 'inset(0 0% 100% 0)', duration: 0.7, ease: 'tazz.inOut' }, 1.05);
}
