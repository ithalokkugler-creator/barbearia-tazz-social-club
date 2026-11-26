// Utilidades: datas no fuso da Tazz, dinheiro, WhatsApp, arquivo .ics.
import { FUSO } from './regras.js';

export const WHATSAPP_TAZZ = '5541998037006';
export const ENDERECO = 'Av. Gov. Bento Munhoz da Rocha Neto, 43 · Vila Itiberê, Paranaguá-PR';

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Data e minuto de agora em Paranaguá. */
export function agora() {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const g = (t) => p.find((x) => x.type === t).value;
  return { dia: `${g('year')}-${g('month')}-${g('day')}`, min: Number(g('hour')) * 60 + Number(g('minute')) };
}

export function somaDias(dia, n) {
  const d = new Date(dia + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const proximosDias = (dia, n) => Array.from({ length: n }, (_, i) => somaDias(dia, i));

const fmt = (dia, o) => new Date(dia + 'T12:00:00Z').toLocaleDateString('pt-BR', { timeZone: 'UTC', ...o });
export const semanaCurta = (dia) => fmt(dia, { weekday: 'short' }).replace('.', '');
export const diaMes = (dia) => fmt(dia, { day: 'numeric' });
export const mesCurto = (dia) => fmt(dia, { month: 'short' }).replace('.', '');

/** "hoje", "amanhã" ou "sexta, 28 de nov." */
export function rotuloDia(dia, { hoje } = {}) {
  const h = hoje || agora().dia;
  if (dia === h) return 'hoje';
  if (dia === somaDias(h, 1)) return 'amanhã';
  return fmt(dia, { weekday: 'long', day: 'numeric', month: 'short' }).replace('.', '');
}
export const rotuloDiaLongo = (dia) => fmt(dia, { weekday: 'long', day: 'numeric', month: 'long' });

export const hora = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const horaCurta = (m) => (m % 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${Math.floor(m / 60)}h`);
export const duracao = (m) => (m < 60 ? `${m} min` : m % 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}` : `${m / 60}h`);
/** R$ 12 (inteiro) ou R$ 12,50 (com centavos: sempre 2 casas). */
export const dinheiro = (v) => (typeof v === 'number' ? 'R$ ' + v.toLocaleString('pt-BR', Number.isInteger(v) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'Sob consulta');
/** "1 falta" / "2 faltas" */
export const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

export const soDigitos = (v) => String(v || '').replace(/\D/g, '');
/** Telefone só com DDD + número (10 ou 11 dígitos). Tira o 55 do país quando vier colado com +55 (mais de 11 dígitos). */
export function normalizaTel(v) {
  let d = soDigitos(v);
  if (d.length > 11 && d.startsWith('55')) d = d.slice(2);
  return d.slice(0, 11);
}
/** 10 ou 11 dígitos, DDD de 11 a 99 e celular começando em 9 quando tem 11 dígitos. */
export function telValido(v) {
  const d = normalizaTel(v);
  const ddd = Number(d.slice(0, 2));
  return (d.length === 10 || d.length === 11) && ddd >= 11 && ddd <= 99 && (d.length === 10 || d[2] === '9');
}
/** Número do pool fictício da demonstração: 41 90000-0001 a 0150. */
export function ehTelefoneFicticio(v) {
  const d = soDigitos(v).replace(/^55(?=\d{11}$)/, '');
  const n = /^41900000(\d{3})$/.exec(d);
  return !!n && Number(n[1]) >= 1 && Number(n[1]) <= 150;
}
export function mascaraTel(v) {
  const d = normalizaTel(v);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const linkWhats = (numero, texto) => `https://wa.me/${encodeURIComponent(soDigitos(numero))}?text=${encodeURIComponent(texto)}`;

const AVISO_FICTICIO = 'Número fictício da demonstração. Abrir o WhatsApp mesmo assim?';
/** Abre o WhatsApp; se o número for do pool de exemplo, pergunta antes. */
export function abrirWhats(numero, texto) {
  if (ehTelefoneFicticio(numero) && !confirm(AVISO_FICTICIO)) return;
  window.open(linkWhats(numero, texto), '_blank', 'noopener');
}
// Qualquer link do WhatsApp para número fictício pede confirmação (Chamar, Lembrar, Pedir avaliação, bilhete)
if (typeof document !== 'undefined') {
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest?.('a[href^="https://wa.me/"]');
    const num = a && /wa\.me\/(\d*)/.exec(a.getAttribute('href'))?.[1];
    if (num && ehTelefoneFicticio(num) && !confirm(AVISO_FICTICIO)) ev.preventDefault();
  }, true);
}

/** Gera e baixa um .ics (o celular do cliente lembra do horário sozinho). Brasil: UTC-3, sem horário de verão. */
export function baixarIcs({ uid, titulo, dia, inicio, fim, local, descricao }) {
  const utc = (m) => {
    const d = new Date(`${dia}T${hora(m)}:00-03:00`);
    return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  };
  const limpa = (s) => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tazz Social Club//Agendamento//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT', `UID:${uid}@tazzsocialclub`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')}`,
    `DTSTART:${utc(inicio)}`, `DTEND:${utc(fim)}`, `SUMMARY:${limpa(titulo)}`, `LOCATION:${limpa(local)}`, `DESCRIPTION:${limpa(descricao)}`,
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', `DESCRIPTION:${limpa(titulo)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: 'horario-tazz.ics' });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export const reduzMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function rolarPara(el, offset = 84) {
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: y, behavior: reduzMovimento() ? 'auto' : 'smooth' });
}

/** Some com os avisos na tela (ao abrir uma folha, para não ficarem escondidos atrás dela). */
export function limparAvisos() {
  document.querySelectorAll('#toast .toast__item').forEach((i) => i.remove());
}

/**
 * Troca o conteúdo de uma aba sem apagar o que a pessoa fez nela: os <details> que ela abriu
 * continuam abertos e o foco volta para o mesmo botão.
 */
export function trocarHtml(raiz, html) {
  const chave = (d) => `${d.closest('section')?.querySelector('h3')?.textContent || ''}|${d.querySelector('summary')?.textContent || ''}`;
  const abertos = new Set([...raiz.querySelectorAll('details[open]')].map(chave));
  const ativo = document.activeElement;
  let seletor = '';
  if (ativo && ativo !== raiz && raiz.contains(ativo)) {
    // Todos os data-* do elemento (ex.: a célula do mapa de calor tem dia E hora), menos a dica
    const attrs = [...ativo.attributes].filter((a) => a.name.startsWith('data-') && a.name !== 'data-dica');
    if (attrs.length) seletor = ativo.tagName.toLowerCase() + attrs.map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
  }
  raiz.innerHTML = html;
  raiz.querySelectorAll('details').forEach((d) => { if (abertos.has(chave(d))) d.open = true; });
  if (seletor) raiz.querySelector(seletor)?.focus({ preventScroll: true });
}

/** Aviso curto no topo da tela (toast). */
export function avisar(texto, { acao, aoClicar, tempo = 5200, tom = '' } = {}) {
  let box = document.getElementById('toast');
  if (!box) {
    box = Object.assign(document.createElement('div'), { id: 'toast', className: 'toast' });
    box.setAttribute('role', 'status');
    box.setAttribute('aria-live', 'polite');
    document.body.append(box);
  }
  const item = document.createElement('div');
  item.className = `toast__item ${tom}`;
  item.innerHTML = `<span class="toast__texto">${texto}</span>${acao ? `<button type="button" class="toast__acao">${esc(acao)}</button>` : ''}`;
  if (acao) item.querySelector('button').addEventListener('click', () => { aoClicar?.(); item.remove(); });
  box.append(item);
  requestAnimationFrame(() => item.classList.add('is-in'));
  setTimeout(() => { item.classList.remove('is-in'); setTimeout(() => item.remove(), 400); }, tempo);
}

/** Dinheiro com centavos (taxa da maquininha, líquido): R$ 1,80 */
export const dinheiroCent = (v) => 'R$ ' + Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
