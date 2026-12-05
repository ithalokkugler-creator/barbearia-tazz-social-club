// HUD: header que some/volta e muda de tema, status "Aberto agora",
// CTA flutuante + selo, barra do celular, poste de scroll e atalhos.
import { gsap, ScrollTrigger, $, $$, env, scrollToTarget, lenis } from './core.js';
import { HORARIO } from '../data/site.js';

export function initHud() {
  initHeader();
  initStatus();
  initFloat();
  initPole();
  initScrollLinks();
  initMotionToggle();
}

// ---------- Header ----------
function initHeader() {
  const hud = $('[data-hud]');
  const float = $('[data-float-cta]');
  // Tema conforme a seção sob o header
  $$('[data-theme]').forEach((sec) => {
    if (sec === hud || sec === float) return;
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 38px',
      end: 'bottom 38px',
      onToggle: (self) => self.isActive && (hud.dataset.theme = sec.dataset.theme),
    });
    // CTA flutuante: tema da seção no canto inferior
    ScrollTrigger.create({
      trigger: sec,
      start: 'top bottom-=60',
      end: 'bottom bottom-=60',
      onToggle: (self) => self.isActive && float && (float.dataset.theme = sec.dataset.theme),
    });
  });
  // Esconde ao descer, mostra ao subir — e volta sozinho quando a pessoa para de rolar,
  // para o menu estar à mão durante a leitura.
  let lastY = 0;
  let idle = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      if (document.documentElement.classList.contains('menu-open')) return;
      if (y > window.innerHeight * 0.6 && y > lastY + 4) hud.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 80) hud.classList.remove('is-hidden');
      lastY = y;
      hud.classList.toggle('is-scrolled', y > window.innerHeight * 0.6);
      clearTimeout(idle);
      idle = setTimeout(() => hud.classList.remove('is-hidden'), 900);
    },
  });
  // Foco de teclado dentro do header também o traz de volta
  hud.addEventListener('focusin', () => hud.classList.remove('is-hidden'));
}

// ---------- Status "Aberto agora" (fuso de São Paulo) ----------
function agoraSP() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: HORARIO.timezone, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const dias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { dia: dias[get('weekday')], min: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
}
const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
const fmtH = (hhmm) => hhmm.replace(':00', 'h').replace(':', 'h');
const NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

export function statusTexto() {
  const { dia, min } = agoraSP();
  const hoje = HORARIO.semana[dia];
  if (hoje && min >= toMin(hoje[0]) && min < toMin(hoje[1])) {
    return { aberto: true, texto: `Aberto agora · fecha às ${fmtH(hoje[1])}`, dia };
  }
  if (hoje && min < toMin(hoje[0])) return { aberto: false, texto: `Fechado · abre hoje às ${fmtH(hoje[0])}`, dia };
  for (let i = 1; i <= 7; i++) {
    const d = (dia + i) % 7;
    const h = HORARIO.semana[d];
    if (h) return { aberto: false, texto: `Fechado · abre ${i === 1 ? 'amanhã' : NOMES[d]} às ${fmtH(h[0])}`, dia };
  }
  return { aberto: false, texto: 'Fechado', dia };
}

function initStatus() {
  const update = () => {
    const s = statusTexto();
    $$('[data-status]').forEach((el) => {
      el.classList.toggle('is-open', s.aberto);
      $('[data-status-text]', el).textContent = s.texto;
    });
    $$('[data-horario] li').forEach((li) => li.classList.toggle('is-today', Number(li.dataset.dia) === s.dia));
  };
  update();
  setInterval(update, 60_000);
}

// ---------- CTA flutuante, selo e barra do celular ----------
function initFloat() {
  const float = $('[data-float-cta]');
  const selo = $('[data-selo]');
  const bar = $('[data-mobile-bar]');
  // Aparece depois do hero, some na seção Visite e no rodapé
  ScrollTrigger.create({
    trigger: '#topo',
    start: 'bottom 75%',
    endTrigger: '#visite',
    end: 'top 70%',
    onToggle: (self) => {
      float.classList.toggle('is-hidden', !self.isActive);
      bar?.classList.toggle('is-visible', self.isActive);
    },
  });
  float.classList.add('is-hidden');
  // Some quando um botão "Agendar" da própria seção está na tela (evita dois botões juntos
  // e não cobre o fim do cardápio).
  const locais = $$('main a.btn[href^="/agendar-v2/"]').filter((a) => !a.closest('.hero'));
  const visiveis = new Set();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
    const perto = visiveis.size > 0;
    float.classList.toggle('is-near', perto);
    bar?.classList.toggle('is-near', perto);
  }, { rootMargin: '0px 0px 12% 0px' });
  locais.forEach((a) => io.observe(a));
  // Selo gira com o scroll
  if (env.motion && selo) {
    const svg = $('.selo__svg', selo);
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => gsap.set(svg, { rotation: s.scroll() * 0.09 }) });
  }
}

// ---------- Poste de barbeiro (indicador de scroll) ----------
function initPole() {
  const pole = $('[data-pole]');
  const stripes = $('[data-pole-stripes]');
  const label = $('[data-pole-label]');
  if (!pole) return;
  let extra = 0;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (s) => {
      extra += Math.abs(s.getVelocity()) * 0.0004;
      gsap.set(stripes, { '--pole-y': `${((s.scroll() * 0.12 + extra) % 20).toFixed(2)}px` });
    },
  });
  $$('main [data-label], footer[data-label]').forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (!self.isActive) return;
        label.textContent = sec.dataset.label;
        pole.classList.add('is-talking');
        clearTimeout(pole._t);
        pole._t = setTimeout(() => pole.classList.remove('is-talking'), 1400);
      },
    });
  });
}

// ---------- Links internos com scroll suave ----------
function initScrollLinks() {
  $$('[data-scroll-to]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToTarget(a.dataset.scrollTo);
    });
  });
}

// ---------- Pausar / retomar animações ----------
function initMotionToggle() {
  const btn = $('[data-motion-toggle]');
  if (!btn) return;
  const paused = localStorage.getItem('tazz:pausado') === '1';
  btn.textContent = paused ? 'Retomar animações' : 'Pausar animações';
  btn.addEventListener('click', () => {
    localStorage.setItem('tazz:pausado', paused ? '0' : '1');
    sessionStorage.setItem('tazz:voltar', String(window.scrollY));
    location.reload();
  });
  // Volta para onde estava depois de recarregar
  const back = sessionStorage.getItem('tazz:voltar');
  if (back) {
    sessionStorage.removeItem('tazz:voltar');
    requestAnimationFrame(() => (lenis ? lenis.scrollTo(Number(back), { immediate: true }) : window.scrollTo(0, Number(back))));
  }
}
