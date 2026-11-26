// Linguagem de movimento: "esticar" (largura variável como o logo), revelações,
// pendentes que descem e acendem, contadores e traços que se desenham.
import { gsap, ScrollTrigger, SplitText, $, $$, env, SWING } from './core.js';

// Divide um título em caracteres e aplica as larguras finais de cada linha.
// data-widths="70" (todas as letras) ou "56,62,104,146,80" (uma por letra).
export function splitDisplay(el) {
  const lines = $$('.line', el);
  const split = SplitText.create(lines, { type: 'chars', charsClass: 'char', aria: 'auto' });
  lines.forEach((line) => {
    const widths = (line.dataset.widths || '').split(',').map(Number).filter(Boolean);
    const chars = $$('.char', line);
    chars.forEach((c, i) => {
      const w = widths.length > 1 ? widths[i] ?? widths[widths.length - 1] : widths[0] || 100;
      c.dataset.w = w;
      c.style.setProperty('--wdth', w);
    });
  });
  el.classList.add('is-split');
  return split;
}

export function stretchIn(el, { delay = 0, duration = 1.15, stagger = 0.022, trigger = true } = {}) {
  // Títulos de seção: o "esticar" é feito com scaleX (GPU) — a largura variável da fonte
  // fica fixa no valor final. Animar o eixo wdth em letras de 160px redesenha o texto a cada quadro.
  // (O wdth animado de verdade fica para os momentos-assinatura: loader, hero, menu e rodapé.)
  const chars = $$('.char', el);
  const tween = gsap.fromTo(chars,
    { scaleX: 0.42, yPercent: 105, opacity: 0, transformOrigin: '0% 100%' },
    {
      scaleX: 1,
      yPercent: 0,
      force3D: true,
      clearProps: 'transform,will-change',
      opacity: 1,
      duration,
      delay,
      stagger,
      ease: 'tazz.out',
      paused: !trigger,
      scrollTrigger: trigger ? { trigger: el, start: 'top 82%', once: true } : undefined,
    });
  return tween;
}

export function initMotion() {
  // Títulos display (exceto o hero, que tem entrada própria)
  $$('[data-stretch]').forEach((el) => {
    const host = el.matches('.display') ? el : el;
    splitDisplay(host);
    if (env.motion) stretchIn(host);
  });

  // Seção infantil: letras que quicam
  $$('[data-bounce]').forEach((el) => {
    const lines = $$('.line', el);
    SplitText.create(lines, { type: 'chars', charsClass: 'char', aria: 'auto' });
    el.classList.add('is-split');
    if (!env.motion) return;
    gsap.from($$('.char', el), {
      yPercent: -120, rotation: () => gsap.utils.random(-14, 14), opacity: 0,
      duration: 1.3, stagger: 0.028, ease: SWING,
      scrollTrigger: { trigger: el, start: 'top 80%', once: true },
    });
  });

  if (!env.motion) {
    $$('[data-reveal]').forEach((el) => (el.style.opacity = 1));
    return;
  }

  // Revelações simples (sobe + aparece)
  ScrollTrigger.batch('[data-reveal]', {
    start: 'top 88%',
    once: true,
    onEnter: (els) => {
      // Depois de um salto (menu/índice), o que ficou para trás aparece na hora;
      // só o que está na tela ganha a animação em cascata.
      const acima = els.filter((e) => e.getBoundingClientRect().bottom < 0);
      const tela = els.filter((e) => !acima.includes(e));
      if (acima.length) gsap.set(acima, { opacity: 1, y: 0 });
      if (tela.length) gsap.fromTo(tela, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 1, stagger: 0.09, ease: 'tazz.out', overwrite: true });
    },
  });

  initPendentes();
  initCounters();
  initDraws();
  initImageReveals();
  initHistoria();
}

// ---------- Pendentes ----------
function initPendentes() {
  $$('[data-pendente-lamp]').forEach((lamp) => {
    const cone = $('.pendente__cone', lamp);
    const glow = $('.pendente__glow', lamp);
    const section = lamp.closest('section');
    const title = section?.querySelector('.display');
    gsap.set(lamp, { yPercent: -60, rotation: 7 });
    if (title) gsap.set(title, { opacity: 0.55 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 72%', once: true } });
    tl.to(lamp, { yPercent: 0, rotation: 0, duration: 1.8, ease: SWING })
      .to(glow, { keyframes: [{ opacity: 1, duration: 0.05 }, { opacity: 0.2, duration: 0.07 }, { opacity: 1, duration: 0.1 }] }, 0.55)
      .to(cone, { keyframes: [{ opacity: 1, duration: 0.05 }, { opacity: 0.25, duration: 0.07 }, { opacity: 1, duration: 0.25 }] }, 0.55);
    if (title) tl.to(title, { opacity: 1, duration: 0.6 }, 0.6);
  });
}

// ---------- Contadores (0 → 828) ----------
function initCounters() {
  $$('[data-count-to]').forEach((el) => {
    if (el.closest('.hero')) return; // o hero conta na entrada
    const to = Number(el.dataset.countTo);
    const obj = { v: 0 };
    el.textContent = '0';
    gsap.to(obj, {
      v: to, duration: 1.8, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      onUpdate: () => (el.textContent = Math.round(obj.v)),
    });
  });
}

export function countHero() {
  const el = $('.hero [data-count-to]');
  if (!el) return;
  const obj = { v: 0 };
  gsap.to(obj, { v: Number(el.dataset.countTo), duration: 1.6, ease: 'power3.out', onUpdate: () => (el.textContent = Math.round(obj.v)) });
}

// ---------- Traços SVG que se desenham ----------
function initDraws() {
  const groups = [
    ...$$('.comodidade'),
    ...$$('.pequenos__stars'),
    ...$$('.vozes__stars'),
  ];
  groups.forEach((g) => {
    const paths = $$('.draw path, .draw circle, .draw rect, path.draw, .draw', g).filter((p) => p.getTotalLength);
    const uniq = [...new Set(paths)];
    uniq.forEach((p) => {
      const len = Math.ceil(p.getTotalLength());
      p.style.setProperty('--len', len);
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
    });
    const fills = $$('.draw--fill', g);
    if (fills.length) gsap.set(fills, { '--fill': 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: g, start: 'top 86%', once: true } });
    tl.to(uniq, { strokeDashoffset: 0, duration: 1.4, stagger: 0.12, ease: 'power2.inOut' });
    if (fills.length) tl.to(fills, { '--fill': 1, duration: 0.4, stagger: 0.1 }, '-=0.6');
  });
  // Ícones das comodidades redesenham no hover
  $$('.comodidade').forEach((c) => {
    const paths = $$('.draw *', c);
    c.addEventListener('mouseenter', () => {
      gsap.fromTo(paths, { strokeDashoffset: (i, p) => p.getTotalLength?.() || 0 }, { strokeDashoffset: 0, duration: 0.8, stagger: 0.05, ease: 'power2.out' });
    });
  });
}

// ---------- Imagens em moldura: revelação por clip ----------
function initImageReveals() {
  $$('.historia__media, .visite__chair, .passo__art').forEach((m) => {
    const inner = $('.moldura__inner', m);
    gsap.fromTo(inner, { clipPath: 'inset(100% 0% 0% 0%)' }, {
      clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'tazz.out',
      scrollTrigger: { trigger: m, start: 'top 85%', once: true },
    });
    const img = $('img', inner);
    if (img) gsap.fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'tazz.out', scrollTrigger: { trigger: m, start: 'top 85%', once: true } });
  });
}

// ---------- História: o borrão de movimento se resolve com o scroll ----------
function initHistoria() {
  const blur = $('.historia__img--blur');
  if (!blur) return;
  // só opacidade (o borrão é estático): animar filter: blur custa caro
  gsap.to(blur, {
    opacity: 0,
    ease: 'none',
    scrollTrigger: { trigger: '.historia__media', start: 'top 85%', end: 'top 25%', scrub: true },
  });
  gsap.fromTo('.historia__media', { yPercent: 8 }, {
    yPercent: -6, ease: 'none',
    scrollTrigger: { trigger: '.historia', start: 'top bottom', end: 'bottom top', scrub: true },
  });
}
