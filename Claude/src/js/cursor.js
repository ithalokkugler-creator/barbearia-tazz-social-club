// Cursor normal do sistema. Aqui ficam só:
// - a "lanterna" do hero no celular/tablet sem WebGL (máscara CSS, atualizada só no pointermove);
// - os botões magnéticos.
import { gsap, $, $$, env } from './core.js';

export function initCursor() {
  if (!env.finePointer || !env.motion) return;
  const hero = $('#topo');
  const lit = $('.hero__layer--lit', hero);
  if (!hero || !lit) return;
  let raf = 0, x = 0, y = 0, inside = false;
  const r = { v: 0 };
  const apply = () => {
    raf = 0;
    lit.style.setProperty('--mx', `${x}px`);
    lit.style.setProperty('--my', `${y}px`);
  };
  hero.addEventListener('pointermove', (e) => {
    if (hero.classList.contains('gl-on')) return; // o WebGL cuida da luz
    const b = hero.getBoundingClientRect();
    x = Math.round(e.clientX - b.left); y = Math.round(e.clientY - b.top);
    if (!inside) { inside = true; gsap.to(r, { v: 300, duration: 0.8, ease: 'power2.out', onUpdate: () => lit.style.setProperty('--lr', `${r.v | 0}px`) }); }
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    inside = false;
    gsap.to(r, { v: 0, duration: 0.8, ease: 'power2.out', onUpdate: () => lit.style.setProperty('--lr', `${r.v | 0}px`) });
  });
}

export function initMagnetic() {
  if (!env.finePointer || !env.motion) return;
  $$('[data-magnetic]').forEach((el) => {
    const qx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'tazz.out' });
    const qy = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'tazz.out' });
    el.addEventListener('pointermove', (e) => {
      const b = el.getBoundingClientRect();
      qx((e.clientX - (b.left + b.width / 2)) * 0.28);
      qy((e.clientY - (b.top + b.height / 2)) * 0.36);
    });
    el.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });
}
