// HERO "A casa acende": entrada depois do loader, parallax e luz.
// Desktop com WebGL: shader com os spots reais da foto + poeira na luz (heroGL.js).
// Celular / sem WebGL: luz que passeia sozinha sobre a foto (máscara CSS).
import { gsap, $, $$, env } from './core.js';
import { splitDisplay, countHero } from './motion.js';

let gl = null;
let played = false;

export function prepareHero() {
  const title = $('[data-hero-title]');
  splitDisplay(title);
  if (!env.motion) return;
  gsap.set($$('.char', title), { '--wdth': 50, yPercent: 105, opacity: 0 });
  gsap.set(['[data-hero-eyebrow]', '[data-hero-sub]', '[data-hero-rating]', '[data-hero-scroll]'], { opacity: 0, y: 18 });
  gsap.set('[data-hero-actions] > *', { opacity: 0, y: 24 });
  gsap.set('.hero__media', { scale: 1.14 });

  // WebGL só em desktop com mouse e WebGL2
  const canvas = $('[data-hero-gl]');
  const ok = env.finePointer && window.innerWidth >= 1024 && !!document.createElement('canvas').getContext('webgl2');
  if (ok) {
    import('./heroGL.js').then((m) => {
      gl = m.createHeroGL(canvas, '/fotos/salao-2048.webp', () => $('.hero').classList.add('gl-on'));
      if (played) gl.lightsOn();
    }).catch(() => {});
  }
}

export function playHero() {
  const hero = $('.hero');
  const title = $('[data-hero-title]');
  played = true;
  if (!env.motion) return;
  const chars = $$('.char', title);
  const tl = gsap.timeline({ defaults: { ease: 'tazz.out' } });
  tl.to('.hero__media', { scale: 1, duration: 2.2, ease: 'tazz.out' }, 0)
    .add(() => gl?.lightsOn(), 0.15)
    .to('[data-hero-eyebrow]', { opacity: 1, y: 0, duration: 0.8 }, 0.35)
    .to(chars, { '--wdth': (i, c) => Number(c.dataset.w), yPercent: 0, opacity: 1, duration: 1.3, stagger: 0.035 }, 0.45)
    .to('[data-hero-sub]', { opacity: 1, y: 0, duration: 0.9 }, 1.0)
    .to('[data-hero-actions] > *', { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, 1.1)
    .to(['[data-hero-rating]', '[data-hero-scroll]'], { opacity: 1, y: 0, duration: 0.9, stagger: 0.1 }, 1.25)
    .add(countHero, 1.25);

  // Parallax de saída: a foto desce e escurece, o título sobe mais rápido
  gsap.to('.hero__media', {
    yPercent: 14, '--dark': 0.6, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true, onUpdate: (s) => gl?.setScroll(s.progress) },
  });
  gsap.to('.hero__content', {
    yPercent: -28, opacity: 0.2, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
  });

  // Sem cursor (toque): a luz passeia sozinha pela foto
  if (!env.finePointer) autoLantern(hero);
}

function autoLantern(hero) {
  const o = { t: 0 };
  hero.style.setProperty('--lr', '0px');
  gsap.to(hero, { '--lr': '230px', duration: 1.6, delay: 0.6, ease: 'power2.out' });
  gsap.ticker.add(() => {
    o.t += 0.0045;
    const r = hero.getBoundingClientRect();
    if (r.bottom < 0) return;
    const x = r.width * (0.5 + 0.32 * Math.sin(o.t * 1.3));
    const y = r.height * (0.42 + 0.16 * Math.sin(o.t * 2.1 + 1));
    hero.style.setProperty('--mx', `${x}px`);
    hero.style.setProperty('--my', `${y}px`);
  });
}
