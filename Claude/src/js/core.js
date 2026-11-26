// Núcleo: GSAP + plugins, easings da marca, Lenis e flags de ambiente.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';
import { Flip } from 'gsap/Flip';
import { Draggable } from 'gsap/Draggable';
import { InertiaPlugin } from 'gsap/InertiaPlugin';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Flip, Draggable, InertiaPlugin);

// Easings da Tazz: "pesado e preciso como uma navalha"
CustomEase.create('tazz.out', '0.16, 1, 0.3, 1');
CustomEase.create('tazz.inOut', '0.76, 0, 0.24, 1');
export const SWING = 'elastic.out(1, 0.42)';

const root = document.documentElement;

export const env = {
  motion: !root.classList.contains('no-motion'),
  get desktop() { return window.matchMedia('(min-width: 1024px)').matches; },
  get mobile() { return window.matchMedia('(max-width: 767px)').matches; },
  finePointer: window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  returning: root.classList.contains('is-return'),
};

export let lenis = null;

export function initSmoothScroll() {
  if (!env.motion || !env.finePointer) {
    // Toque / sem movimento: scroll nativo.
    return null;
  }
  lenis = new Lenis({ lerp: 0.095, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function scrollToTarget(target, opts = {}) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  if (lenis) {
    lenis.scrollTo(el, { offset: 0, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4), ...opts });
  } else {
    const y = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: y, behavior: opts.immediate || !env.motion ? 'auto' : 'smooth' });
  }
}

export function stopScroll() { lenis ? lenis.stop() : (document.body.style.overflow = 'hidden'); }
export function startScroll() { lenis ? lenis.start() : (document.body.style.overflow = ''); }

// Pequenos utilitários
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export { gsap, ScrollTrigger, SplitText, Flip, Draggable };
