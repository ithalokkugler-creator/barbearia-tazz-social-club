// =========================================================
//  Barbearia Tazz Social Club — "A Casa Acende"
//  Página principal (demo). Ordem: dados → HUD → movimento → loader → hero.
// =========================================================
import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/manrope/index.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/montserrat/800.css';
import '@fontsource/instrument-serif/400-italic.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/hud.css';
import './styles/sections.css';

import { ScrollTrigger, initSmoothScroll, stopScroll, startScroll } from './js/core.js';
import { renderAll } from './js/render.js';
import { initHud } from './js/hud.js';
import { initMenu, initHashNav } from './js/menu.js';
import { initCursor, initMagnetic } from './js/cursor.js';
import { initMotion } from './js/motion.js';
import { initSections } from './js/sections.js';
import { prepareHero, playHero } from './js/hero.js';
import { runLoader } from './js/loader.js';

document.documentElement.classList.add('js');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);

renderAll();
initSmoothScroll();
stopScroll();

// Espera as fontes para medir corretamente os títulos divididos em letras
const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();

fontsReady.then(() => {
  prepareHero();
  initMotion();
  initSections();
  initHud();
  initMenu();
  initCursor();
  initMagnetic();
  ScrollTrigger.refresh();

  runLoader({
    onReveal: () => {
      playHero();
    },
    onDone: () => {
      startScroll();
      ScrollTrigger.refresh();
      initHashNav();
    },
  });
});

window.addEventListener('load', () => ScrollTrigger.refresh());
