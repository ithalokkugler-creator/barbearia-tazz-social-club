// Monta o conteúdo que vem dos arquivos de dados (src/data).
import { $, $$ } from './core.js';
import { slug } from '../booking/catalog-id.js';
import { FOTOS, PAREDE } from '../data/fotos.js';
import { CATEGORIAS, PROFISSIONAIS } from '../data/services.js';
import { BARBEIROS, BASTIDORES } from '../data/team.js';
import { DEPOIMENTOS, TEMAS } from '../data/reviews.js';
import { LINKS, HORARIO, DIAS, EVENTOS, FUNDACAO, whatsTexto } from '../data/site.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export function renderAll() {
  applyLinks();
  splitLogoWords();
  fillSlots();
  renderTabs();
  renderCardapio(CATEGORIAS[0].id, false);
  renderEquipe();
  renderBastidores();
  renderDepoimentos();
  renderTemas();
  renderEventos();
  renderParede();
  renderHorario();
  renderPendentes();
}

// Links centralizados (agendar / whatsapp)
function applyLinks() {
  $$('[data-link="agendar"]').forEach((a) => (a.href = LINKS.agendar));
  $$('[data-link="whatsapp"]').forEach((a) => {
    if (!a.href.includes('text=')) a.href = LINKS.whatsapp;
  });
  $$('[data-link="mapa"]').forEach((a) => (a.href = LINKS.mapa));
  // Ano de fundação: só aparece depois de confirmado em site.js
  const desde = $('[data-fundacao]');
  if (desde && FUNDACAO) { desde.textContent = `Desde ${FUNDACAO}`; desde.hidden = false; }
}

// "BARBEARIA" do logo: uma letra por span para justificar na largura do logo
function splitLogoWords() {
  $$('.logo__bb').forEach((el) => {
    el.innerHTML = [...el.textContent].map((c) => `<span>${c}</span>`).join('');
  });
}

// Fotos por slot (ver src/data/fotos.js)
function fillSlots() {
  $$('[data-slot]').forEach((img) => {
    const src = FOTOS[img.dataset.slot];
    if (src) img.src = src;
    else img.closest('.moldura__inner')?.classList.add('slot-vazio');
  });
  // Miniaturas do índice (versão mobile)
  $$('[data-indice-item]').forEach((a) => {
    const src = FOTOS[a.dataset.img];
    if (src) a.style.setProperty('--thumb', `url(${src})`);
  });
  const imgs = $$('[data-indice-img]');
  const first = $('[data-indice-item]');
  if (imgs[0] && first) imgs[0].src = FOTOS[first.dataset.img];
}

// ---------- Cardápio ----------
function renderTabs() {
  const tabs = $('[data-tabs]');
  tabs.innerHTML = CATEGORIAS.map(
    (c, i) => `<button class="tab" role="tab" type="button" id="tab-${c.id}" aria-selected="${i === 0}" aria-controls="cardapio-painel" data-tab="${c.id}" tabindex="${i === 0 ? 0 : -1}">${esc(c.label)}</button>`
  ).join('');
}

const fmtPreco = (v) => {
  if (v === 'consultar') return '<span class="c-consult">sob consulta</span>';
  const digits = String(v).split('').map((d) => `<span class="d">${d}</span>`).join('');
  return `<span class="c-price"><small>R$</small>${digits}</span>`;
};

export function renderCardapio(catId) {
  const cat = CATEGORIAS.find((c) => c.id === catId);
  const box = $('[data-cardapio]');
  box.id = 'cardapio-painel';
  box.setAttribute('role', 'tabpanel');
  box.setAttribute('aria-labelledby', `tab-${catId}`);
  const head = `<div class="c-row c-row--head" aria-hidden="true"><div class="c-cell"></div>${PROFISSIONAIS.map(
    (p) => `<div class="c-cell"><span class="plaquinha">${esc(p.nome)}</span><small>${esc(p.papel)}</small></div>`
  ).join('')}</div>`;
  const rows = cat.itens
    .map((it) => {
      const name = `<div class="c-name"><strong>${esc(it.nome)}</strong>${it.desc ? `<span>${esc(it.desc)}</span>` : ''}<em>${it.min} min</em></div>`;
      const link = `${LINKS.agendar}?servico=${slug(it.nome)}`;
      let cells;
      if (it.unico) {
        // Mesmo valor com qualquer profissional (é assim que a agenda oferece o serviço)
        cells = `<a class="c-unico" href="${link}" aria-label="Agendar ${esc(it.nome)}: R$ ${it.unico}, mesmo valor com qualquer profissional">${fmtPreco(it.unico)}<span class="serif">mesmo valor com qualquer profissional</span><span class="c-go" aria-hidden="true">Agendar →</span></a>`;
      } else {
        cells = PROFISSIONAIS.map((p) => {
          const v = it.precos[p.id];
          if (v === undefined) return `<div class="c-cell is-empty" data-pro="${esc(p.nome)}"><span class="c-none" aria-label="não disponível">—</span></div>`;
          if (v === 'consultar') {
            // Sob consulta: vai direto ao WhatsApp com a pergunta pronta, sem passar pela agenda
            const wa = whatsTexto(`Olá, Tazz! Vim pelo site e quero saber o valor de ${it.nome} com o ${p.nome}.`);
            return `<a class="c-cell c-cell--consult" href="${wa}" target="_blank" rel="noopener" data-pro="${esc(p.nome)}" aria-label="${esc(it.nome)} com ${esc(p.nome)}: valor sob consulta. Perguntar no WhatsApp">${fmtPreco(v)}<span class="c-go" aria-hidden="true">Perguntar ↗</span></a>`;
          }
          return `<a class="c-cell" href="${link}&amp;barbeiro=${p.id}" data-pro="${esc(p.nome)}" aria-label="Agendar ${esc(it.nome)} com ${esc(p.nome)}: R$ ${v}">${fmtPreco(v)}<span class="c-go" aria-hidden="true">Agendar →</span></a>`;
        }).join('');
      }
      return `<div class="c-row${it.unico ? ' c-row--unico' : ''}" data-row>${name}${cells}${it.unico ? '' : `<a class="c-agendar" href="${link}">Agendar →</a>`}</div>`;
    })
    .join('');
  box.innerHTML = head + rows;
}

// ---------- Equipe ----------
function renderEquipe() {
  $('[data-equipe]').innerHTML = BARBEIROS.map((b) => {
    const src = FOTOS[b.foto];
    const media = src
      ? `<img src="${src}" alt="${esc(b.nome)}, ${esc(b.papel.toLowerCase())} da Tazz" loading="lazy" />`
      : `<span class="monograma"><span class="monograma__letra">${esc(b.nome[0])}</span></span>`;
    return `<article class="barbeiro" data-barbeiro="${b.id}">
      <span class="barbeiro__spot" aria-hidden="true"></span>
      <button class="barbeiro__btn" type="button" data-open-bio="${b.id}" aria-label="Conhecer ${esc(b.nome)}" data-cursor-label="Conhecer">
        <span class="moldura barbeiro__frame"><span class="moldura__inner">${media}</span><span class="plaquinha moldura__plate barbeiro__plate">${esc(b.plaquinha)}</span></span>
      </button>
      <div>
        <span class="eyebrow barbeiro__role">${esc(b.papel)}</span>
        <h3 class="h3 barbeiro__name">${esc(b.nome)}</h3>
        <p class="barbeiro__esp">${esc(b.especialidade)}</p>
      </div>
      <div class="barbeiro__actions">
        <a class="link-listrado" href="${LINKS.agendar}?barbeiro=${b.id}" data-cursor-label="Agendar">${esc(b.agendar)} →</a>
        <button class="barbeiro__more" type="button" data-open-bio="${b.id}">Ler bio</button>
      </div>
    </article>`;
  }).join('');
}

export function bioHTML(id) {
  const b = BARBEIROS.find((x) => x.id === id);
  if (!b) return '';
  const src = FOTOS[b.foto];
  return `
    ${src ? `<div class="moldura drawer__photo"><span class="moldura__inner"><img src="${src}" alt="" /></span></div>` : ''}
    <span class="plaquinha">${esc(b.plaquinha)}</span>
    <h2 class="display drawer__name" id="drawer-title">${esc(b.nome)}</h2>
    <span class="eyebrow drawer__role">${esc(b.papel)}</span>
    <p class="drawer__bio">${esc(b.bio)}</p>
    <p class="drawer__esp">${esc(b.especialidade)}</p>
    <div class="drawer__actions">
      <a class="btn btn--paper" href="${LINKS.agendar}?barbeiro=${b.id}"><span class="mini-stripes" aria-hidden="true"><i></i><i></i></span><span class="btn__text">${esc(b.agendar)}</span><span class="btn__fill" aria-hidden="true"></span></a>
      <a class="link-listrado" href="https://www.instagram.com/${esc(b.instagram)}/" target="_blank" rel="noopener">@${esc(b.instagram)} no Instagram ↗</a>
    </div>`;
}

function renderBastidores() {
  $('[data-bastidores]').innerHTML = BASTIDORES.map(
    (p) => `<div class="bast" data-reveal>
      <span class="bast__mono" aria-hidden="true">${esc(p.nome[0])}</span>
      <div>
        <span class="eyebrow barbeiro__role">${esc(p.papel)}</span>
        <h3 class="h3">${esc(p.nome)}</h3>
        <p>${esc(p.texto)}</p>
        ${p.cta ? `<a class="link-listrado" href="${LINKS[p.cta.link]}" target="_blank" rel="noopener">${esc(p.cta.label)} ↗</a>` : ''}
      </div>
    </div>`
  ).join('');
}

// ---------- Vozes ----------
function renderDepoimentos() {
  const cards = DEPOIMENTOS.map(
    (d) => `<figure class="depo"><p>“${esc(d.texto)}”</p><footer><span><b>${esc(d.autor)}</b><br>${esc(d.meta)}</span><span class="depo__tag">${esc(d.tag)}</span></footer></figure>`
  ).join('');
  // Duplicado para o loop infinito do marquee
  $('[data-marquee-track]').innerHTML = cards + cards + cards;
}

function renderTemas() {
  const items = TEMAS.map((t) => `<span class="tema">${esc(t.tema)} <b>${t.n} menções</b> <i>●</i></span>`).join('');
  $('[data-marquee-tags]').innerHTML = items + items + items + items;
}

function renderEventos() {
  const items = EVENTOS.map((e) => `<span class="evento">${esc(e)}</span>`).join('');
  $('[data-marquee-events]').innerHTML = items + items + items;
}

// ---------- Parede ----------
function renderParede() {
  $('[data-parede-wall]').innerHTML = PAREDE.map(
    (q, i) => `<button class="quadro quadro--${q.moldura}" type="button" data-quadro="${i}" aria-label="Ampliar: ${esc(q.legenda)}"
      style="left:${q.x}px;top:${q.y}px;width:${q.w}px;height:${q.h}px;--rot:${q.rot}deg;--ar:${q.w}/${q.h}">
      <span class="quadro__glow" aria-hidden="true"></span>
      <span class="quadro__shade" aria-hidden="true"></span>
      <span class="quadro__inner"><img src="${q.src}" alt="${esc(q.legenda)}" loading="lazy" decoding="async" draggable="false" /></span>
    </button>`
  ).join('');
}

// ---------- Horário ----------
function renderHorario() {
  const ul = $('[data-horario]');
  const ordem = [1, 2, 3, 4, 5, 6, 0];
  ul.innerHTML = ordem
    .map((d) => {
      const h = HORARIO.semana[d];
      return `<li data-dia="${d}"><span>${DIAS[d]}</span><span>${h ? `${h[0].replace(':00', 'h')} – ${h[1].replace(':00', 'h')}` : 'Fechado'}</span></li>`;
    })
    .join('');
}

// ---------- Pendente (luminária de esmalte verde do salão) ----------
const PENDENTE_SVG = `
<div class="pendente" data-pendente-lamp>
  <span class="pendente__cord"></span>
  <svg class="pendente__lamp" viewBox="0 0 96 62" aria-hidden="true">
    <defs>
      <linearGradient id="pend-g" x1="0" x2="1"><stop offset="0" stop-color="#1f3529"/><stop offset=".45" stop-color="#3d6450"/><stop offset="1" stop-color="#1c3126"/></linearGradient>
      <radialGradient id="pend-b" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6e3"/><stop offset=".5" stop-color="#f3c98b"/><stop offset="1" stop-color="#f3c98b" stop-opacity="0"/></radialGradient>
    </defs>
    <rect x="42" y="0" width="12" height="10" rx="2" fill="#151515"/>
    <path d="M38 10h20l4 8H34Z" fill="#1d3227"/>
    <path d="M34 18c-20 6-30 22-32 36h92C92 40 82 24 62 18Z" fill="url(#pend-g)"/>
    <ellipse cx="48" cy="54" rx="46" ry="6" fill="#efe9df"/>
    <ellipse class="pendente__glow" cx="48" cy="56" rx="30" ry="9" fill="url(#pend-b)"/>
  </svg>
  <span class="pendente__cone"></span>
</div>`;

function renderPendentes() {
  $$('[data-pendente]').forEach((slot) => (slot.innerHTML = PENDENTE_SVG));
}
