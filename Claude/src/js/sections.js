// Interações das seções: índice-espelho, ritual fixado com vapor, cardápio,
// gaveta da equipe, parede arrastável + lightbox, marquees, palco e rodapé.
import { gsap, ScrollTrigger, Flip, Draggable, $, $$, env, lenis, stopScroll, startScroll, SWING } from './core.js';
import { FOTOS, PAREDE } from '../data/fotos.js';
import { renderCardapio, bioHTML } from './render.js';

// Janela aberta (bio, foto ampliada): o resto da página fica inerte, então o Tab
// não escapa para links escondidos atrás dela.
function isolar(dialog) {
  const outros = [...document.body.children].filter((el) => el !== dialog && !el.contains(dialog) && !el.inert && el.tagName !== 'SCRIPT');
  outros.forEach((el) => (el.inert = true));
  return () => outros.forEach((el) => (el.inert = false));
}

export function initSections() {
  initIndice();
  initRitual();
  initCardapio();
  initEquipe();
  initParede();
  initMarquees();
  initMarqueePause();
  initExperience();
  initRodape();
  initSwingFrames();
}

// ---------- S3 Índice: a imagem troca dentro do espelho ----------
function initIndice() {
  const list = $('[data-indice]');
  const items = $$('[data-indice-item]');
  const imgs = $$('[data-indice-img]');
  const plate = $('[data-indice-plate]');
  const mirror = $('[data-indice-mirror]');
  if (!list) return;
  let front = 0;
  let current = items[0]?.dataset.img;

  const activate = (item) => {
    items.forEach((i) => i.classList.toggle('is-active', i === item));
    const key = item.dataset.img;
    if (key !== current && FOTOS[key]) {
      current = key;
      const back = imgs[1 - front];
      back.src = FOTOS[key];
      back.classList.add('is-active');
      imgs[front].classList.remove('is-active');
      front = 1 - front;
      if (env.motion) gsap.fromTo(mirror, { skewY: 2.5 }, { skewY: 0, duration: 0.9, ease: 'tazz.out' });
    }
    plate.textContent = $('.indice__word', item).textContent;
  };

  items.forEach((item) => {
    const word = $('.indice__word', item);
    item.addEventListener('mouseenter', () => {
      list.classList.add('is-hovering');
      activate(item);
      if (env.motion) gsap.to(word, { scaleX: 1.12, x: 16, duration: 0.55, ease: 'tazz.out' });
    });
    item.addEventListener('mouseleave', () => {
      if (env.motion) gsap.to(word, { scaleX: 1, x: 0, duration: 0.6, ease: 'tazz.out' });
    });
    item.addEventListener('focus', () => activate(item));
  });
  list.addEventListener('mouseleave', () => {
    list.classList.remove('is-hovering');
    items.forEach((i) => i.classList.remove('is-active'));
  });

  // Moldura inclina seguindo o mouse
  if (env.motion && env.finePointer && mirror) {
    const rx = gsap.quickTo(mirror, 'rotationX', { duration: 0.8, ease: 'tazz.out' });
    const ry = gsap.quickTo(mirror, 'rotationY', { duration: 0.8, ease: 'tazz.out' });
    gsap.set(mirror, { transformPerspective: 1200 });
    $('.indice').addEventListener('pointermove', (e) => {
      ry((e.clientX / innerWidth - 0.5) * 8);
      rx(-(e.clientY / innerHeight - 0.5) * 6);
    });
  }

  // Toque: o item no centro da tela fica "ativo"
  if (!env.finePointer) {
    items.forEach((item) => {
      ScrollTrigger.create({
        trigger: item, start: 'top 55%', end: 'bottom 45%',
        onToggle: (s) => item.classList.toggle('is-active', s.isActive),
      });
    });
  }
}

// ---------- S4 Ritual: scroll horizontal fixado + vapor ----------
function initRitual() {
  const section = $('#ritual');
  const pin = $('[data-ritual-pin]');
  const track = $('[data-ritual-track]');
  const bar = $('[data-ritual-bar]');
  const passos = $$('[data-passo]');
  initSteam();

  const stepBtns = $$('[data-ritual-step]');
  gsap.matchMedia().add('(min-width: 768px) and (min-height: 561px)', () => {
      if (!env.motion) return;
      const distance = () => track.scrollWidth - window.innerWidth;
      const marcar = (p) => {
        const atual = Math.min(passos.length - 1, Math.round(p * (passos.length - 1)));
        stepBtns.forEach((b, i) => b.setAttribute('aria-current', i === atual ? 'step' : 'false'));
      };
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          // Percurso mais curto: menos rolagem presa na seção
          end: () => `+=${distance() * 0.8}`,
          pin,
          pinType: lenis ? 'transform' : 'fixed',
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (s) => { gsap.set(bar, { scaleX: s.progress }); marcar(s.progress); },
        },
      });
      marcar(0);
      // Etapas clicáveis: levam direto ao passo escolhido
      const irPara = (i) => {
        const st = tween.scrollTrigger;
        const y = st.start + (st.end - st.start) * (i / (passos.length - 1));
        if (lenis) lenis.scrollTo(y, { duration: 1.1 });
        else window.scrollTo({ top: y, behavior: 'smooth' });
      };
      const handlers = stepBtns.map((b, i) => { const h = () => irPara(i); b.addEventListener('click', h); return h; });
      passos.forEach((p) => {
        gsap.fromTo($('.passo__svg', p), { scale: 0.86, opacity: 0.4 }, {
          scale: 1, opacity: 1, ease: 'none',
          scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 85%', end: 'left 35%', scrub: true },
        });
      });
      return () => stepBtns.forEach((b, i) => b.removeEventListener('click', handlers[i]));
  });

  // Sem animações: a faixa rola de lado normalmente e as etapas levam a cada passo
  if (!env.motion) {
    stepBtns.forEach((b, i) => b.addEventListener('click', () => {
      const vp = track.parentElement;
      vp.scrollTo({ left: passos[i].offsetLeft - passos[0].offsetLeft, behavior: 'auto' });
      stepBtns.forEach((x, j) => x.setAttribute('aria-current', j === i ? 'step' : 'false'));
    }));
  }

  // Traços das ilustrações do ritual
  $$('.passo__svg').forEach((svg) => {
    $$('path, circle', svg).forEach((p) => {
      const len = Math.ceil(p.getTotalLength());
      p.style.strokeDasharray = p.getAttribute('stroke-dasharray') || len;
      if (!p.getAttribute('stroke-dasharray') && env.motion) {
        p.style.strokeDashoffset = len;
        gsap.to(p, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut', scrollTrigger: { trigger: section, start: 'top 60%', once: true } });
      }
    });
  });
}

// Vapor da toalha quente (canvas 2D leve)
function initSteam() {
  const canvas = $('[data-steam]');
  if (!canvas || !env.motion) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const sctx = sprite.getContext('2d');
  const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,240,220,0.16)');
  g.addColorStop(0.5, 'rgba(255,240,220,0.06)');
  g.addColorStop(1, 'rgba(255,244,228,0)');
  sctx.fillStyle = g;
  sctx.fillRect(0, 0, 64, 64);
  const parts = [];
  const resize = () => {
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  const spawn = () => parts.push({
    x: w * (0.32 + Math.random() * 0.36), y: h * (0.5 + Math.random() * 0.06), r: 18 + Math.random() * 18,
    vy: 0.3 + Math.random() * 0.35, life: 0, max: 200 + Math.random() * 90, ph: Math.random() * 6,
  });
  let visible = false;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  gsap.ticker.add(() => {
    if (!visible) return;
    if (parts.length < 34 && Math.random() < 0.35) spawn();
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life++;
      p.y -= p.vy;
      p.x += Math.sin(p.life * 0.03 + p.ph) * 0.35;
      p.r += 0.32;
      const t = p.life / p.max;
      const a = Math.sin(Math.PI * t) * 0.55;
      if (t >= 1) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = a;
      ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    ctx.globalAlpha = 1;
  });
}

// ---------- S5 Cardápio: abas + preços que rolam como letreiro ----------
function initCardapio() {
  const tabsBox = $('[data-tabs]');
  const box = $('[data-cardapio]');
  const tabs = $$('[data-tab]', tabsBox);
  let busy = false;

  const animateIn = () => {
    if (!env.motion) return;
    const rows = $$('[data-row]', box);
    gsap.fromTo(rows, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.05, ease: 'tazz.out' });
    gsap.fromTo($$('.c-price .d', box), { yPercent: 110 }, { yPercent: 0, duration: 0.7, stagger: 0.012, ease: 'tazz.out', delay: 0.1 });
  };

  const select = (tab) => {
    if (busy || tab.getAttribute('aria-selected') === 'true') return;
    busy = true;
    tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    const startH = box.offsetHeight;
    const swap = () => {
      renderCardapio(tab.dataset.tab);
      const endH = box.offsetHeight;
      if (env.motion) {
        gsap.fromTo(box, { height: startH }, { height: endH, duration: 0.5, ease: 'tazz.out', clearProps: 'height', onComplete: () => ScrollTrigger.refresh() });
        animateIn();
      } else ScrollTrigger.refresh();
      busy = false;
    };
    if (env.motion) gsap.to($$('[data-row]', box), { opacity: 0, y: -10, duration: 0.25, stagger: 0.02, ease: 'power2.in', onComplete: swap });
    else swap();
  };

  tabs.forEach((t) => t.addEventListener('click', () => select(t)));
  tabsBox.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
      n.focus(); select(n);
    }
  });

  ScrollTrigger.create({ trigger: box, start: 'top 85%', once: true, onEnter: animateIn });
  if (env.motion) gsap.set($$('[data-row]', box), { opacity: 0 });
}

// ---------- S6 Equipe: estações acendem + gaveta com a bio ----------
function initEquipe() {
  const cards = $$('.barbeiro');
  if (env.motion) {
    ScrollTrigger.create({
      trigger: '[data-equipe]', start: 'top 70%', once: true,
      onEnter: () => cards.forEach((c, i) => setTimeout(() => c.classList.add('is-lit'), i * 180)),
    });
    gsap.from(cards, { y: 60, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'tazz.out', scrollTrigger: { trigger: '[data-equipe]', start: 'top 82%', once: true } });
  } else cards.forEach((c) => c.classList.add('is-lit'));

  const drawer = $('[data-drawer]');
  const panel = $('.drawer__panel', drawer);
  const overlay = $('.drawer__overlay', drawer);
  const content = $('[data-drawer-content]', drawer);
  let last = null;
  let liberar = null;
  const isMobile = () => window.innerWidth < 768;

  const open = (id) => {
    last = document.activeElement;
    liberar = isolar(drawer);
    content.innerHTML = bioHTML(id);
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    stopScroll();
    const from = isMobile() ? { yPercent: 102, xPercent: 0 } : { xPercent: 102, yPercent: 0 };
    gsap.fromTo(panel, from, { xPercent: 0, yPercent: 0, duration: env.motion ? 0.8 : 0.01, ease: 'tazz.out' });
    gsap.to(overlay, { opacity: 1, duration: 0.5 });
    if (env.motion) gsap.from($$('.drawer__content > *', drawer), { y: 24, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'tazz.out', delay: 0.2 });
    setTimeout(() => panel.focus(), 50);
  };
  const close = () => {
    const to = isMobile() ? { yPercent: 102 } : { xPercent: 102 };
    gsap.to(panel, { ...to, duration: env.motion ? 0.6 : 0.01, ease: 'tazz.inOut' });
    gsap.to(overlay, { opacity: 0, duration: env.motion ? 0.6 : 0.01, onComplete: () => {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      liberar?.(); liberar = null;
      startScroll();
      last?.focus?.();
    } });
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-bio]');
    if (b) open(b.dataset.openBio);
    if (e.target.closest('[data-drawer-close]')) close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('is-open')) close(); });
}

// ---------- S8 A Parede: arrastar + quadros que balançam + lightbox ----------
function initParede() {
  const viewport = $('[data-parede-viewport]');
  const wall = $('[data-parede-wall]');
  const frames = $$('.quadro', wall);
  frames.forEach((f) => gsap.set(f, { rotation: parseFloat(f.style.getPropertyValue('--rot')) || 0 }));

  const mm = gsap.matchMedia();
  mm.add('(min-width: 768px)', () => {
      // Centraliza a parede e permite arrastar com inércia
      const center = () => {
        gsap.set(wall, { x: -(wall.offsetWidth - viewport.clientWidth) / 2, y: -(wall.offsetHeight - viewport.clientHeight) / 2 + 20 });
      };
      center();
      const [drag] = Draggable.create(wall, {
        type: 'x,y',
        bounds: { minX: viewport.clientWidth - wall.offsetWidth, maxX: 0, minY: viewport.clientHeight - wall.offsetHeight, maxY: 0 },
        inertia: true,
        edgeResistance: 0.88,
        allowNativeTouchScrolling: true,
        dragClickables: true,
        onPress() { gsap.killTweensOf(wall); },
        onClick(e) {
          const q = e.target.closest('.quadro');
          if (q) openLightbox(Number(q.dataset.quadro), q);
        },
      });
      const onResize = () => { center(); drag.applyBounds({ minX: viewport.clientWidth - wall.offsetWidth, maxX: 0, minY: viewport.clientHeight - wall.offsetHeight, maxY: 0 }); };
      window.addEventListener('resize', onResize);
      // Entrada: a parede desliza levemente quando aparece
      if (env.motion) gsap.from(wall, { x: '+=180', duration: 2, ease: 'tazz.out', scrollTrigger: { trigger: viewport, start: 'top 75%', once: true } });
      // Quadros entram pendurados, balançando
      if (env.motion) {
        gsap.from(frames, {
          y: -40, opacity: 0, rotation: (i, f) => (parseFloat(f.style.getPropertyValue('--rot')) || 0) + gsap.utils.random(-8, 8),
          duration: 1.6, stagger: { each: 0.06, from: 'random' }, ease: SWING,
          scrollTrigger: { trigger: viewport, start: 'top 72%', once: true },
        });
      }
      return () => { drag.kill(); window.removeEventListener('resize', onResize); gsap.set(wall, { clearProps: 'transform' }); };
  });
  mm.add('(max-width: 767px)', () => {
      const onTap = (e) => { const q = e.target.closest('.quadro'); if (q) openLightbox(Number(q.dataset.quadro), q); };
      wall.addEventListener('click', onTap);
      return () => wall.removeEventListener('click', onTap);
  });

  // Hover: o quadro balança e um spot acende sobre ele
  frames.forEach((f) => {
    const base = parseFloat(f.style.getPropertyValue('--rot')) || 0;
    f.addEventListener('mouseenter', () => {
      wall.classList.add('is-hovering');
      f.classList.add('is-lit');
      if (env.motion) gsap.fromTo(f, { rotation: base + (Math.random() > 0.5 ? 4 : -4) }, { rotation: base, duration: 1.6, ease: 'elastic.out(1, 0.25)', overwrite: 'auto' });
    });
    f.addEventListener('mouseleave', () => { wall.classList.remove('is-hovering'); f.classList.remove('is-lit'); });
  });

  // ----- Lightbox -----
  const lb = $('[data-lightbox]');
  const img = $('[data-lightbox-img]', lb);
  const cap = $('[data-lightbox-cap]', lb);
  let idx = 0;
  let lastFocus = null;
  let liberarLb = null;
  const show = (i) => {
    idx = (i + PAREDE.length) % PAREDE.length;
    img.src = PAREDE[idx].src;
    img.alt = PAREDE[idx].legenda;
    cap.textContent = PAREDE[idx].legenda;
  };
  function openLightbox(i, frame) {
    lastFocus = document.activeElement;
    liberarLb = isolar(lb);
    show(i);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    stopScroll();
    gsap.to(lb, { opacity: 1, duration: 0.35 });
    const fromImg = $('img', frame);
    if (env.motion && fromImg) {
      const go = () => {
        const state = Flip.getState(img);
        Flip.fit(img, fromImg, { scale: true });
        const fitted = Flip.getState(img);
        gsap.set(img, { clearProps: 'transform' });
        Flip.from(fitted, { duration: 0.85, ease: 'tazz.out', scale: true });
        return state;
      };
      img.complete ? go() : img.addEventListener('load', go, { once: true });
    }
    $('[data-lightbox-close]', lb).focus();
  }
  const closeLb = () => gsap.to(lb, { opacity: 0, duration: 0.35, onComplete: () => {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    liberarLb?.(); liberarLb = null;
    startScroll();
    lastFocus?.focus?.();
  } });
  const step = (d) => {
    if (!env.motion) return show(idx + d);
    gsap.to(img, { opacity: 0, x: -30 * d, duration: 0.25, ease: 'power2.in', onComplete: () => {
      show(idx + d);
      gsap.fromTo(img, { opacity: 0, x: 30 * d }, { opacity: 1, x: 0, duration: 0.45, ease: 'tazz.out' });
    } });
  };
  $('[data-lightbox-close]', lb).addEventListener('click', closeLb);
  $('[data-lightbox-prev]', lb).addEventListener('click', () => step(-1));
  $('[data-lightbox-next]', lb).addEventListener('click', () => step(1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  // Swipe no celular
  let sx = 0;
  lb.addEventListener('touchstart', (e) => (sx = e.touches[0].clientX), { passive: true });
  lb.addEventListener('touchend', (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });
}

// ---------- Marquees que aceleram com a velocidade do scroll ----------
function initMarquees() {
  $$('[data-marquee]').forEach((m) => {
    const track = $('.marquee__track', m);
    if (!track || !env.motion) return;
    const speed = Number(m.dataset.speed || 30);
    let x = 0;
    let hover = false;
    let boost = 0;
    let visible = false;
    let toque = 0;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(m);
    // Mouse em cima: para no lugar para ler. Toque: segura enquanto o dedo está
    // na faixa e mais 4 s depois.
    m.addEventListener('mouseenter', () => (hover = true));
    m.addEventListener('mouseleave', () => (hover = false));
    m.addEventListener('touchstart', () => (toque = Infinity), { passive: true });
    m.addEventListener('touchend', () => (toque = performance.now() + 4000), { passive: true });
    ScrollTrigger.create({ trigger: m, start: 'top bottom', end: 'bottom top', onUpdate: (s) => (boost = Math.min(Math.abs(s.getVelocity()) / 60, 22)) });
    let half = track.scrollWidth / 3;
    new ResizeObserver(() => (half = track.scrollWidth / 3)).observe(track);
    const setX = gsap.quickSetter(track, 'x', 'px');
    gsap.ticker.add((t, dt) => {
      if (!visible || !half || m.classList.contains('is-paused') || hover || toque > performance.now()) return;
      const v = speed + Math.sign(speed) * boost * 6;
      boost *= 0.94;
      x -= (v * dt) / 1000;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      setX(x);
    });
  });
}

// Botões "Pausar" ao lado dos letreiros (pausam os letreiros da própria seção)
function initMarqueePause() {
  $$('[data-marquee-pause]').forEach((btn) => {
    const sec = btn.closest('section');
    const ms = $$('[data-marquee]', sec);
    const label = $('[data-marquee-pause-label]', btn);
    const base = label.textContent;
    if (!env.motion) { btn.hidden = true; return; }
    btn.addEventListener('click', () => {
      const pausado = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(pausado));
      label.textContent = pausado ? base.replace('Pausar', 'Continuar') : base;
      ms.forEach((m) => m.classList.toggle('is-paused', pausado));
    });
  });
}

// ---------- S10 Experience: o palco "abre" e os feixes varrem ----------
function initExperience() {
  const stage = $('[data-experience-stage]');
  if (!stage || !env.motion) return;
  gsap.fromTo(stage, { clipPath: 'inset(14% 22% 14% 22% round 6px)' }, {
    clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
    scrollTrigger: { trigger: '#experience', start: 'top 95%', end: 'top 15%', scrub: true },
  });
  const beams = $$('[data-beam]').map((b, i) => {
    const base = [16, -4, -18][i];
    return gsap.fromTo(b, { rotation: base - 9 }, { rotation: base + 9, duration: 3.4 + i * 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1, paused: true });
  });
  ScrollTrigger.create({ trigger: stage, start: 'top bottom', end: 'bottom top', onToggle: (s) => beams.forEach((t) => (s.isActive ? t.play() : t.pause())) });
}

// ---------- S13 Rodapé: "TAZZ" alarga até preencher a tela ----------
function initRodape() {
  const word = $('[data-footer-word]');
  const bar = $('[data-footer-bar]');
  if (!word) return;
  const letters = $$('.lt', word);
  const fit = () => {
    letters.forEach((l) => l.style.setProperty('--wdth', l.dataset.w));
    word.style.fontSize = '100px';
    const cs = getComputedStyle(word.parentElement);
    const avail = word.parentElement.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const natural = letters[letters.length - 1].getBoundingClientRect().right - letters[0].getBoundingClientRect().left;
    word.style.fontSize = `${Math.floor((100 * avail) / natural)}px`;
    // volta ao estado atual da animação
    ScrollTrigger.getAll().forEach((st) => st.vars.trigger === '.rodape' && st.animation?.invalidate());
  };
  document.fonts.ready.then(() => { fit(); ScrollTrigger.refresh(); });
  window.addEventListener('resize', fit);
  if (!env.motion) return;
  gsap.fromTo(letters, { '--wdth': 50, yPercent: 30 }, {
    '--wdth': (i, l) => Number(l.dataset.w), yPercent: 0, ease: 'none', stagger: 0.04,
    scrollTrigger: { trigger: '.rodape', start: 'top 85%', end: 'bottom bottom', scrub: 1 },
  });
  gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.rodape', start: 'top 60%', end: 'bottom bottom', scrub: 1 } });
}

// ---------- Quadros da seção infantil balançam ----------
function initSwingFrames() {
  if (!env.motion) return;
  $$('[data-swing]').forEach((f) => {
    const base = gsap.getProperty(f, 'rotation');
    f.addEventListener('mouseenter', () => gsap.fromTo(f, { rotation: base + 5 }, { rotation: base, duration: 1.8, ease: 'elastic.out(1, 0.22)', overwrite: 'auto' }));
    gsap.from(f, { y: -60, rotation: base + gsap.utils.random(-10, 10), opacity: 0, duration: 1.8, ease: SWING, scrollTrigger: { trigger: f, start: 'top 90%', once: true } });
  });
}
