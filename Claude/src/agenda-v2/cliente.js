// =====================================================================
//  AGENDAMENTO v2 — tela do cliente
//  Fluxo: 1 Com quem? → 2 O que vamos fazer? → 3 Quando? → 4 Seus dados → bilhete
// =====================================================================
import './estilo.js';
import { api } from './api-demo.js';
import { BARBEIROS, SERVICOS, CATEGORIAS_LISTA, servico, barbeiro, preco, faz, faixaPreco } from './catalogo.js';
import { JANELA, LIMITE_TARDIO, expediente } from './regras.js';
import {
  esc, agora, proximosDias, semanaCurta, diaMes, mesCurto, rotuloDia, rotuloDiaLongo, hora, horaCurta, duracao, dinheiro,
  mascaraTel, normalizaTel, telValido, linkWhats, baixarIcs, rolarPara, avisar, WHATSAPP_TAZZ, ENDERECO,
} from './util.js';

const $ = (s, r = document) => r.querySelector(s);
const params = new URLSearchParams(location.search);
const EMBED = params.has('embed');
const RECEPCAO = params.get('origem') === 'recepcao';
const MEUS = 'tazz-agenda-v2-meus';
const MAPA = 'https://www.google.com/maps/search/?api=1&query=-25.55922699%2C-48.55940628';
const comEmbed = (url) => (EMBED ? url + (url.includes('?') ? '&' : '?') + 'embed=1' : url);

const st = {
  quem: null, // id do barbeiro | 'qualquer'
  servicoId: null,
  categoria: CATEGORIAS_LISTA[0].id,
  dia: null,
  slot: null, // {inicio, fim, barbeiro, preco}
  editando: null, // passo reaberto pelo "Trocar"
  dias: {},
  horarios: [],
  carregandoDias: false,
  carregandoHoras: false,
  aviso: null,
  alternativas: [],
  dados: { nome: '', whatsapp: '', obs: '', ok: RECEPCAO },
  tentativa: null,
  enviando: false,
};

// ---------- Atalhos vindos da página principal (?barbeiro=ian&servico=corte) ----------
{
  const b = params.get('barbeiro');
  const s = servico(params.get('servico'));
  if (b === 'qualquer' || barbeiro(b)) st.quem = b;
  if (s && Object.values(s.precos).some((v) => typeof v === 'number')) {
    st.servicoId = s.id;
    st.categoria = s.categoria;
    if (st.quem && st.quem !== 'qualquer' && !faz(s, st.quem)) st.servicoId = null; // combinação que não existe
  }
}

// ---------- Estado dos passos ----------
const feito = (i) => (i === 1 ? !!st.quem : i === 2 ? !!st.servicoId : i === 3 ? !!st.slot : false);
const passoAtual = () => st.editando || [1, 2, 3].find((i) => !feito(i)) || 4;
const nomeQuem = (q) => (q === 'qualquer' ? 'Qualquer barbeiro' : barbeiro(q)?.nome || '');
const srv = () => servico(st.servicoId);

function escolhaTexto(i) {
  const s = srv();
  if (i === 1 && st.quem) return st.quem === 'qualquer' ? 'Tanto faz · o primeiro livre' : `${barbeiro(st.quem).nomeCompleto}`;
  if (i === 2 && s) {
    const v = st.quem && st.quem !== 'qualquer' ? dinheiro(preco(s, st.quem)) : faixaTexto(s);
    return `${s.nome} · ${duracao(s.min)} · ${v}`;
  }
  if (i === 3 && st.slot) {
    const extra = st.quem === 'qualquer' ? ` · com ${barbeiro(st.slot.barbeiro).nome}` : '';
    return `${cap(rotuloDia(st.dia))} · ${hora(st.slot.inicio)} às ${hora(st.slot.fim)}${extra}`;
  }
  return '';
}
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function faixaTexto(s) {
  const f = faixaPreco(s);
  return !f ? 'Sob consulta' : f.min === f.max ? dinheiro(f.min) : `${dinheiro(f.min)} a ${dinheiro(f.max)}`;
}

// ---------- Render ----------
let ultimoAberto = null;

function render({ focar = false } = {}) {
  const atual = passoAtual();
  for (let i = 1; i <= 4; i++) {
    const li = $(`#passo-${i}`);
    const estado = i === atual ? 'aberto' : feito(i) ? 'feito' : 'espera';
    li.dataset.estado = estado;
    $('[data-escolha]', li).textContent = estado === 'feito' ? escolhaTexto(i) : '';
    const corpo = $('[data-corpo]', li);
    if (estado !== 'aberto') corpo.innerHTML = '';
  }
  const corpo = $(`#passo-${atual} [data-corpo]`);
  if (atual === 1) corpo.innerHTML = htmlPasso1();
  if (atual === 2) corpo.innerHTML = htmlPasso2();
  if (atual === 3) { corpo.innerHTML = htmlPasso3(); if (ultimoAberto !== 3 || !Object.keys(st.dias).length) carregarDias(); }
  if (atual === 4) { if (!corpo.firstChild) { corpo.innerHTML = htmlPasso4(); ligarForm(corpo); } atualizarBotao(); }

  renderResumo();
  if (focar && ultimoAberto !== atual) {
    const li = $(`#passo-${atual}`);
    $('.passo__titulo', li).focus({ preventScroll: true });
    rolarPara(li, EMBED ? 104 : window.innerWidth < 900 ? 70 : 96);
  }
  ultimoAberto = atual;
}

// Passo 1 — barbeiros
function htmlPasso1() {
  const s = srv();
  const corte = servico('corte');
  const cartao = (b) => {
    const v = s ? preco(s, b.id) : preco(corte, b.id);
    const pode = !s || faz(s, b.id);
    const linha = s ? (pode ? `${esc(s.nome)} · <b>${dinheiro(v)}</b>` : v === 'consultar' ? 'Sob consulta' : 'Não faz este serviço') : `Corte · <b>${dinheiro(v)}</b>`;
    return `<button type="button" class="cartao" data-quem="${b.id}" aria-pressed="${st.quem === b.id}" ${pode ? '' : 'disabled'}>
      <span class="cartao__mono" aria-hidden="true">${esc(b.inicial)}</span>
      <span class="cartao__nome">${esc(b.nome)}</span>
      <span class="cartao__papel">${esc(b.papel)}</span>
      <span class="cartao__esp">${esc(b.especialidade)}</span>
      <span class="cartao__preco">${linha}</span>
    </button>`;
  };
  return `<div class="cartoes">${BARBEIROS.map(cartao).join('')}
    <button type="button" class="cartao cartao--qualquer" data-quem="qualquer" aria-pressed="${st.quem === 'qualquer'}">
      <span class="cartao__mono" aria-hidden="true">✦</span>
      <span class="cartao__nome">Tanto faz</span>
      <span class="cartao__esp">O primeiro horário livre, com quem estiver disponível. Você vê com quem antes de confirmar.</span>
      <span class="cartao__preco">${s ? faixaTexto(s) : 'Corte · <b>a partir de R$ 60</b>'}</span>
    </button></div>`;
}

// Passo 2 — serviços
function htmlPasso2() {
  const especifico = st.quem && st.quem !== 'qualquer';
  const visivel = (s) => (especifico ? s.precos[st.quem] !== undefined : Object.values(s.precos).some((v) => typeof v === 'number'));
  const cats = CATEGORIAS_LISTA.filter((c) => SERVICOS.some((s) => s.categoria === c.id && visivel(s)));
  if (!cats.some((c) => c.id === st.categoria)) st.categoria = cats[0]?.id;
  const lista = SERVICOS.filter((s) => s.categoria === st.categoria && visivel(s));
  const linha = (s) => {
    const v = especifico ? preco(s, st.quem) : null;
    if (v === 'consultar') {
      const texto = `Olá, Kelly! Vim pelo site e queria saber o valor de "${s.nome}" com o ${barbeiro(st.quem).nome}.`;
      return `<a class="servico servico--consulta" href="${linkWhats(WHATSAPP_TAZZ, texto)}" target="_blank" rel="noopener">
        <span class="servico__nome">${esc(s.nome)}</span><span class="servico__desc">${esc(s.desc)}</span>
        <span class="servico__meta">${duracao(s.min)}</span><span class="servico__preco">Sob consulta · falar com a Kelly ↗</span></a>`;
    }
    return `<button type="button" class="servico" data-servico="${s.id}" aria-pressed="${st.servicoId === s.id}">
      <span class="servico__nome">${esc(s.nome)}</span>
      ${s.desc ? `<span class="servico__desc">${esc(s.desc)}</span>` : ''}
      <span class="servico__meta">${duracao(s.min)}</span>
      <span class="servico__preco">${especifico ? dinheiro(v) : faixaTexto(s)}</span>
    </button>`;
  };
  return `<div class="chips" role="tablist" aria-label="Categorias">${cats
    .map((c) => `<button type="button" role="tab" class="chip" data-cat="${c.id}" aria-selected="${c.id === st.categoria}">${esc(c.label)}</button>`)
    .join('')}</div>
    <div class="servicos">${lista.map(linha).join('')}</div>`;
}

// Passo 3 — dia e horário
function htmlPasso3() {
  const hoje = agora().dia;
  const dias = proximosDias(hoje, JANELA);
  const tira = dias
    .map((d) => {
      const fechado = !expediente(d);
      const n = st.dias[d];
      const nivel = fechado ? 'fechado' : n === undefined ? 'carregando' : n === 0 ? 'lotado' : n < 6 ? 'pouco' : 'bom';
      const legenda = fechado ? 'Fechado' : n === undefined ? '' : n === 0 ? 'Lotado' : n < 6 ? 'Poucos' : 'Livre';
      return `<button type="button" class="dia" data-dia="${d}" data-nivel="${nivel}" aria-pressed="${st.dia === d}" ${fechado || n === 0 ? 'disabled' : ''}
        aria-label="${esc(rotuloDiaLongo(d))}${legenda ? ', ' + legenda : ''}">
        <span class="dia__sem">${d === hoje ? 'hoje' : esc(semanaCurta(d))}</span>
        <span class="dia__num">${esc(diaMes(d))}</span>
        <span class="dia__mes">${esc(mesCurto(d))}</span>
        <span class="dia__nivel" aria-hidden="true"><i></i><i></i><i></i></span>
      </button>`;
    })
    .join('');
  return `<div class="dias" role="group" aria-label="Dias">${tira}</div>
    <div class="horarios" id="horarios" aria-live="polite">${htmlHorarios()}</div>`;
}

function htmlHorarios() {
  const aviso = st.aviso
    ? `<div class="alerta" role="alert" tabindex="-1" id="alerta"><strong>Esse horário acabou de ser reservado.</strong>
        <span>Seus dados continuam preenchidos. ${st.alternativas.length ? 'Os horários livres mais próximos:' : 'Escolha outro horário abaixo.'}</span>
        ${st.alternativas.length ? `<div class="alerta__opcoes">${st.alternativas.map((h) => botaoHora(h, true)).join('')}</div>` : ''}</div>`
    : '';
  if (st.carregandoDias || st.carregandoHoras || !st.dia) {
    const semNada = !st.carregandoDias && !st.dia && Object.keys(st.dias).length;
    if (semNada) return aviso + vazioJanela();
    return aviso + `<div class="carregando" aria-label="Carregando horários">${'<span></span>'.repeat(8)}</div>`;
  }
  const grupos = [
    ['Manhã', (h) => h.inicio < 720],
    ['Tarde', (h) => h.inicio >= 720 && h.inicio < 1020],
    ['Fim de tarde', (h) => h.inicio >= 1020],
  ];
  const blocos = grupos
    .map(([nome, f]) => {
      const lista = st.horarios.filter(f);
      return lista.length ? `<div class="grupo"><h3>${nome}</h3><div class="grupo__horas">${lista.map((h) => botaoHora(h)).join('')}</div></div>` : '';
    })
    .join('');
  const outro =
    st.quem && st.quem !== 'qualquer'
      ? `<p class="dica">Não achou um bom horário com o ${esc(barbeiro(st.quem).nome)}? <button type="button" class="link" data-quem-qualquer>Ver com qualquer barbeiro</button></p>`
      : '';
  return aviso + `<p class="horarios__dia">${esc(cap(rotuloDiaLongo(st.dia)))} · ${st.horarios.length} ${st.horarios.length === 1 ? 'horário livre' : 'horários livres'}</p>` + (blocos || `<p class="vazio">Sem horários neste dia.</p>`) + outro;
}

function vazioJanela() {
  return `<div class="vazio"><p>Sem horários livres ${st.quem !== 'qualquer' ? 'com o ' + esc(barbeiro(st.quem)?.nome) + ' ' : ''}nos próximos ${JANELA} dias.</p>
    ${st.quem !== 'qualquer' ? '<button type="button" class="botao botao--linha" data-quem-qualquer>Ver com qualquer barbeiro</button>' : ''}
    <a class="botao botao--linha" href="${linkWhats(WHATSAPP_TAZZ, 'Olá, Kelly! Não achei horário pelo site, pode me ajudar?')}" target="_blank" rel="noopener">Falar com a Kelly</a></div>`;
}

function botaoHora(h, alternativa = false) {
  const b = barbeiro(h.barbeiro);
  const mostraQuem = st.quem === 'qualquer' || alternativa;
  const sel = st.slot && st.slot.inicio === h.inicio && st.slot.barbeiro === h.barbeiro;
  return `<button type="button" class="hora" data-ini="${h.inicio}" data-fim="${h.fim}" data-b="${h.barbeiro}" data-preco="${h.preco}" ${alternativa ? `data-dia-alt="${st.dia}"` : ''} aria-pressed="${!!sel}"
    aria-label="${hora(h.inicio)} até ${hora(h.fim)}${mostraQuem ? ', com ' + esc(b.nome) + ', ' + dinheiro(h.preco) : ''}">
    <strong>${hora(h.inicio)}</strong><small>${mostraQuem ? `${esc(b.nome)} · ${dinheiro(h.preco)}` : `até ${horaCurta(h.fim)}`}</small></button>`;
}

// Passo 4 — dados
function htmlPasso4() {
  const d = st.dados;
  const rotNome = RECEPCAO ? 'Nome do cliente' : 'Seu nome';
  return `<form class="form" novalidate>
    <label class="campo" data-campo="nome"><span class="campo__rot">${rotNome}</span>
      <input name="nome" autocomplete="${RECEPCAO ? 'off' : 'name'}" value="${esc(d.nome)}" maxlength="60" required />
      <small class="campo__erro">Diga como podemos te chamar.</small></label>
    <label class="campo" data-campo="whatsapp"><span class="campo__rot">WhatsApp com DDD</span>
      <input name="whatsapp" type="tel" inputmode="tel" autocomplete="${RECEPCAO ? 'off' : 'tel-national'}" placeholder="(41) 99999-9999" value="${esc(mascaraTel(d.whatsapp))}" required />
      <small class="campo__erro">Confira o número, com DDD.</small></label>
    <label class="campo"><span class="campo__rot">Observação <em>opcional</em></span>
      <textarea name="obs" rows="2" maxlength="200" placeholder="Ex.: primeira vez na Tazz, ou corte para meu filho de 6 anos">${esc(d.obs)}</textarea></label>
    <label class="check" data-campo="ok"><input type="checkbox" name="ok" ${d.ok ? 'checked' : ''} />
      <span>${RECEPCAO ? 'O cliente autorizou o uso do nome e do WhatsApp para este agendamento.' : 'Autorizo a Tazz a usar meu nome e WhatsApp só para este agendamento (confirmação e avisos de mudança).'}</span></label>
    <p class="form__erro" role="alert" hidden></p>
    <button class="botao botao--papel botao--grande" type="submit"><span class="mini-listras" aria-hidden="true"><i></i><i></i></span><span data-rot>Confirmar</span></button>
    <p class="nota">Pagamento na barbearia. Dá para cancelar pelo link do bilhete.</p>
  </form>`;
}

function atualizarBotao() {
  const rot = $('#passo-4 [data-rot]');
  if (!rot) return;
  rot.textContent = st.enviando ? 'Reservando…' : `Confirmar · ${dinheiro(st.slot?.preco)}`;
  $('#passo-4 button[type=submit]').disabled = st.enviando;
}

function ligarForm(corpo) {
  const form = $('form', corpo);
  form.addEventListener('input', (e) => {
    const { name, value, checked } = e.target;
    if (name === 'whatsapp') { e.target.value = mascaraTel(value); st.dados.whatsapp = normalizaTel(value); }
    else if (name === 'ok') st.dados.ok = checked;
    else if (name) st.dados[name] = value;
    e.target.closest('[data-campo]')?.classList.remove('is-erro');
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); confirmar(form); });
}

// ---------- Resumo (bilhete-rascunho) e barra do celular ----------
function renderResumo() {
  const s = srv();
  const v = st.slot ? st.slot.preco : s && st.quem && st.quem !== 'qualquer' ? preco(s, st.quem) : null;
  const linha = (rot, val) => `<div><dt>${rot}</dt><dd class="${val ? '' : 'vazio'}">${val ? esc(val) : 'a escolher'}</dd></div>`;
  const quem = st.slot ? barbeiro(st.slot.barbeiro).nome : st.quem ? nomeQuem(st.quem) : '';
  $('#resumo').innerHTML = `<div class="bilhete bilhete--rascunho">
    <div class="bilhete__faixa" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="bilhete__marca">TAZZ SOCIAL CLUB <span>Seu bilhete</span></p>
    <dl class="bilhete__linhas">
      ${linha('Barbeiro', quem)}
      ${linha('Serviço', s ? `${s.nome} · ${duracao(s.min)}` : '')}
      ${linha('Dia', st.slot ? cap(rotuloDiaLongo(st.dia)) : '')}
      ${linha('Horário', st.slot ? `${hora(st.slot.inicio)} às ${hora(st.slot.fim)}` : '')}
    </dl>
    <div class="bilhete__total"><span>Total</span><strong>${typeof v === 'number' ? dinheiro(v) : s ? faixaTexto(s) : '—'}</strong></div>
    <p class="bilhete__nota">Pagamento na barbearia</p>
  </div>
  <p class="resumo__ajuda">Dúvida? <a href="${linkWhats(WHATSAPP_TAZZ, 'Olá, Kelly! Estou agendando pelo site e fiquei com uma dúvida.')}" target="_blank" rel="noopener">Falar com a Kelly</a></p>`;

  const barra = $('#barra');
  const temAlgo = st.quem || s;
  barra.hidden = !temAlgo || !$('#final').hidden;
  if (temAlgo) {
    const partes = [s?.nome, quem].filter(Boolean).join(' · ');
    const quando = st.slot ? `${cap(rotuloDia(st.dia))}, ${hora(st.slot.inicio)}` : 'Escolha o horário';
    barra.innerHTML = `<div class="barra__info"><span>${esc(partes)}</span><small>${esc(quando)}</small></div>
      <strong class="barra__total">${typeof v === 'number' ? dinheiro(v) : s ? esc(faixaTexto(s)) : ''}</strong>`;
  }
}

// ---------- Dados assíncronos ----------
let pedidoDias = 0, pedidoHoras = 0;
async function carregarDias() {
  const s = srv();
  if (!s || !st.quem) return;
  const meu = ++pedidoDias;
  st.carregandoDias = true;
  st.dias = {};
  atualizarPasso3();
  const dias = proximosDias(agora().dia, JANELA);
  const res = await api.resumoDias({ servicoId: s.id, quem: st.quem, dias });
  if (meu !== pedidoDias) return;
  st.dias = res;
  st.carregandoDias = false;
  if (!st.dia || !res[st.dia]) st.dia = dias.find((d) => res[d] > 0) || null;
  atualizarPasso3({ tira: true });
  if (st.dia) carregarHoras();
}

async function carregarHoras({ silencioso = false } = {}) {
  const s = srv();
  if (!s || !st.dia) return;
  const meu = ++pedidoHoras;
  if (!silencioso) { st.carregandoHoras = true; atualizarPasso3(); }
  const lista = await api.horarios({ servicoId: s.id, quem: st.quem, dia: st.dia });
  if (meu !== pedidoHoras) return;
  st.horarios = lista;
  st.carregandoHoras = false;
  atualizarPasso3();
}

function atualizarPasso3({ tira = false } = {}) {
  if (passoAtual() !== 3) return;
  const corpo = $('#passo-3 [data-corpo]');
  if (tira || !$('.dias', corpo)) {
    const x = $('.dias', corpo)?.scrollLeft || 0;
    corpo.innerHTML = htmlPasso3();
    $('.dias', corpo).scrollLeft = x;
  } else {
    $('#horarios', corpo).innerHTML = htmlHorarios();
    corpo.querySelectorAll('.dia').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dia === st.dia));
  }
}

// ---------- Ações ----------
document.addEventListener('click', (e) => {
  const t = e.target.closest('button, a');
  if (!t || t.closest('#final')) return;

  if (t.dataset.trocar) {
    st.editando = Number(t.dataset.trocar);
    st.aviso = null;
    render({ focar: true });
    return;
  }
  if (t.dataset.quem) {
    st.quem = t.dataset.quem;
    const s = srv();
    if (s && st.quem !== 'qualquer' && !faz(s, st.quem)) st.servicoId = null;
    resetHorario();
    avancar();
    return;
  }
  if (t.hasAttribute('data-quem-qualquer')) {
    st.quem = 'qualquer';
    resetHorario();
    st.editando = 3;
    st.aviso = null;
    render();
    carregarDias();
    return;
  }
  if (t.dataset.cat) {
    st.categoria = t.dataset.cat;
    $('#passo-2 [data-corpo]').innerHTML = htmlPasso2();
    $(`#passo-2 [data-cat="${st.categoria}"]`)?.focus();
    return;
  }
  if (t.dataset.servico) {
    st.servicoId = t.dataset.servico;
    resetHorario();
    avancar();
    return;
  }
  if (t.dataset.dia && !t.disabled) {
    st.dia = t.dataset.dia;
    st.aviso = null;
    carregarHoras();
    return;
  }
  if (t.classList.contains('hora')) {
    const alt = t.hasAttribute('data-dia-alt');
    st.slot = { inicio: +t.dataset.ini, fim: +t.dataset.fim, barbeiro: t.dataset.b, preco: +t.dataset.preco };
    if (alt && st.quem !== 'qualquer') st.quem = t.dataset.b; // troca de barbeiro só por escolha explícita
    st.tentativa = null;
    st.aviso = null;
    st.alternativas = [];
    st.editando = null;
    render({ focar: true });
  }
});

function resetHorario() {
  st.slot = null;
  st.dias = {};
  st.horarios = [];
  st.aviso = null;
  st.alternativas = [];
}
function avancar() {
  st.editando = null;
  render({ focar: true });
}

async function confirmar(form) {
  if (st.enviando) return;
  const d = st.dados;
  const erros = [];
  if (d.nome.trim().length < 2) erros.push('nome');
  if (!telValido(d.whatsapp)) erros.push('whatsapp');
  if (!d.ok) erros.push('ok');
  form.querySelectorAll('[data-campo]').forEach((c) => c.classList.toggle('is-erro', erros.includes(c.dataset.campo)));
  const geral = $('.form__erro', form);
  if (erros.length) {
    geral.hidden = false;
    geral.textContent = erros.includes('ok') && erros.length === 1 ? 'Falta marcar a autorização para usarmos seu contato.' : 'Confira os campos destacados.';
    form.querySelector(`[name="${erros[0]}"]`)?.focus();
    return;
  }
  geral.hidden = true;
  st.enviando = true;
  st.tentativa ||= crypto.randomUUID?.() || String(Date.now());
  atualizarBotao();
  try {
    const res = await api.reservar({
      servicoId: st.servicoId, barbeiro: st.slot.barbeiro, dia: st.dia, inicio: st.slot.inicio,
      nome: d.nome, whatsapp: normalizaTel(d.whatsapp), obs: d.obs, origem: RECEPCAO ? 'recepcao' : 'site', tentativa: st.tentativa,
    });
    if (res.ok) {
      if (!RECEPCAO) guardarMeu(res.reserva);
      mostrarBilhete(res.reserva, { novo: true });
      return;
    }
    if (res.motivo === 'horario-tomado') {
      st.aviso = true;
      st.alternativas = res.alternativas || [];
      st.slot = null;
      st.tentativa = null;
      st.editando = 3;
      render({ focar: true });
      setTimeout(() => $('#alerta')?.focus({ preventScroll: true }), 50);
      return;
    }
    throw new Error(res.motivo);
  } catch {
    geral.hidden = false;
    geral.textContent = 'Não conseguimos confirmar agora. Tente de novo ou fale com a Kelly no WhatsApp.';
  } finally {
    st.enviando = false;
    atualizarBotao();
  }
}

// ---------- Bilhete ----------
function guardarMeu(r) {
  const lista = JSON.parse(localStorage.getItem(MEUS) || '[]').filter((x) => x.id !== r.id);
  lista.push({ id: r.id, token: r.token });
  localStorage.setItem(MEUS, JSON.stringify(lista.slice(-10)));
}

function textoBilhete(r) {
  const s = servico(r.servicoId), b = barbeiro(r.barbeiro);
  return `${s.nome} com ${b.nome} · ${cap(rotuloDiaLongo(r.dia))}, das ${hora(r.inicio)} às ${hora(r.fim)} · ${dinheiro(r.preco)}`;
}

function mostrarBilhete(r, { novo = false } = {}) {
  const s = servico(r.servicoId), b = barbeiro(r.barbeiro);
  const cancelado = r.status === 'cancelado';
  const link = `${location.origin}/agendar-v2/?reserva=${r.id}&t=${r.token}`;
  history.replaceState(null, '', comEmbed(`/agendar-v2/?reserva=${r.id}&t=${r.token}${RECEPCAO ? '&origem=recepcao' : ''}`));
  $('#intro').hidden = true;
  $('#fluxo').hidden = true;
  $('#barra').hidden = true;
  const final = $('#final');
  final.hidden = false;
  const titulo = cancelado ? 'Horário cancelado' : novo ? (RECEPCAO ? 'Cliente agendado' : 'Seu horário está marcado') : 'Seu bilhete';
  const sub = cancelado
    ? 'A vaga já foi liberada. Quando quiser, é só marcar de novo.'
    : RECEPCAO ? 'O horário já está na agenda do barbeiro. Envie o bilhete para o cliente.' : 'Mostre este bilhete na recepção, ou só diga seu nome. Já está na agenda do seu barbeiro.';
  const msgCliente = `Olá, ${r.cliente.nome.split(' ')[0]}! Seu horário na Tazz está confirmado ✂️\n\n${textoBilhete(r)}\nCódigo: ${r.codigo}\n\n${ENDERECO}\n\nSe precisar cancelar: ${link}`;
  const msgTazz = `Olá, Tazz! Acabei de agendar pelo site: ${textoBilhete(r)}. Código ${r.codigo}. Nome: ${r.cliente.nome}.`;

  final.innerHTML = `
    <div class="final__topo">
      <p class="sobretitulo"><span class="mini-listras" aria-hidden="true"><i></i><i></i></span> ${cancelado ? 'Cancelado' : 'Tudo certo'}</p>
      <h1 tabindex="-1">${titulo}<span class="ponto">.</span></h1>
      <p>${sub}</p>
    </div>
    <article class="bilhete bilhete--final ${cancelado ? 'is-cancelado' : ''} ${novo ? 'is-novo' : ''}" aria-label="Bilhete do agendamento">
      <div class="bilhete__faixa" aria-hidden="true"><i></i><i></i><i></i></div>
      <p class="bilhete__marca">TAZZ SOCIAL CLUB <span>${esc(r.codigo)}</span></p>
      <div class="bilhete__quando">
        <div class="bilhete__data"><span>${esc(rotuloDiaLongo(r.dia).split(',')[0])}</span><strong>${esc(diaMes(r.dia))}</strong><span>${esc(new Date(r.dia + 'T12:00:00Z').toLocaleDateString('pt-BR', { month: 'long', timeZone: 'UTC' }))}</span></div>
        <div class="bilhete__hora"><strong>${hora(r.inicio)}</strong><span>até ${hora(r.fim)}</span></div>
      </div>
      <dl class="bilhete__linhas">
        <div><dt>Serviço</dt><dd>${esc(s.nome)} · ${duracao(s.min)}</dd></div>
        <div><dt>Barbeiro</dt><dd>${esc(b.nomeCompleto)}</dd></div>
        <div><dt>Nome</dt><dd>${esc(r.cliente.nome)}</dd></div>
      </dl>
      <div class="bilhete__total"><span>Total · pago na barbearia</span><strong>${dinheiro(r.preco)}</strong></div>
      <div class="bilhete__picote" aria-hidden="true"></div>
      <p class="bilhete__endereco">${esc(ENDERECO)} <a href="${MAPA}" target="_blank" rel="noopener">Como chegar ↗</a></p>
      ${cancelado ? '<span class="carimbo" aria-hidden="true">Cancelado</span>' : ''}
    </article>
    <div class="final__acoes">
      ${cancelado ? '' : RECEPCAO
        ? `<a class="botao botao--papel" href="${linkWhats('55' + r.cliente.whatsapp, msgCliente)}" target="_blank" rel="noopener">Enviar bilhete ao cliente ↗</a>`
        : `<button type="button" class="botao botao--papel" data-acao="ics">Adicionar à minha agenda</button>
           <a class="botao botao--linha" href="${linkWhats(WHATSAPP_TAZZ, msgTazz)}" target="_blank" rel="noopener">Avisar a Tazz no WhatsApp ↗</a>`}
      ${cancelado ? '' : `<button type="button" class="botao botao--linha" data-acao="copiar">Copiar link do bilhete</button>`}
      <button type="button" class="botao botao--linha" data-acao="novo">${RECEPCAO ? 'Marcar outro cliente' : 'Fazer outro agendamento'}</button>
      ${cancelado ? '' : `<button type="button" class="link link--perigo" data-acao="cancelar">Cancelar este horário</button>`}
    </div>
    <div class="confirmar-cancelar" id="confirmar-cancelar" hidden role="alertdialog" aria-labelledby="cc-t">
      <p id="cc-t"><strong>Cancelar ${esc(s.nome.toLowerCase())} com o ${esc(b.nome)}, ${esc(rotuloDia(r.dia))} às ${hora(r.inicio)}?</strong> A vaga fica livre para outra pessoa.${api.minutosAte(r.dia, r.inicio) < LIMITE_TARDIO ? ' <strong>Faltam menos de 2 horas:</strong> o cancelamento fica registrado como “em cima da hora”.' : ''}</p>
      <div><button type="button" class="botao botao--perigo" data-acao="sim-cancelar">Sim, cancelar</button><button type="button" class="botao botao--linha" data-acao="voltar">Manter horário</button></div>
    </div>`;

  final.onclick = async (e) => {
    const a = e.target.closest('[data-acao]')?.dataset.acao;
    if (!a) return;
    if (a === 'ics') {
      baixarIcs({ uid: r.id, titulo: `Tazz · ${s.nome} com ${b.nome}`, dia: r.dia, inicio: r.inicio, fim: r.fim, local: ENDERECO, descricao: `Código ${r.codigo}. Cancelar: ${link}` });
      avisar('Arquivo de agenda baixado. Abra para salvar no seu calendário.');
    }
    if (a === 'copiar') {
      try { await navigator.clipboard.writeText(link); avisar('Link do bilhete copiado.'); } catch { avisar(link); }
    }
    if (a === 'novo') location.href = comEmbed(`/agendar-v2/${RECEPCAO ? '?origem=recepcao' : ''}`);
    if (a === 'cancelar') { $('#confirmar-cancelar').hidden = false; $('#confirmar-cancelar button').focus(); }
    if (a === 'voltar') $('#confirmar-cancelar').hidden = true;
    if (a === 'sim-cancelar') {
      e.target.disabled = true;
      e.target.textContent = 'Cancelando…';
      const res = await api.cancelar(r.id, r.token);
      if (res.ok) { mostrarBilhete(res.reserva); avisar('Horário cancelado. A vaga foi liberada.'); }
      else { e.target.disabled = false; e.target.textContent = 'Sim, cancelar'; avisar('Não deu para cancelar agora. Fale com a Kelly.', { tom: 'erro' }); }
    }
  };
  $('h1', final).focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
  requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
}

// ---------- "Seus próximos horários" ----------
async function renderMeus() {
  if (RECEPCAO) return;
  const lista = JSON.parse(localStorage.getItem(MEUS) || '[]');
  if (!lista.length) return;
  const agoraSP = agora();
  const reservas = (await Promise.all(lista.map((x) => api.reserva(x.id, x.token)))).filter(
    (r) => r && r.status !== 'cancelado' && (r.dia > agoraSP.dia || (r.dia === agoraSP.dia && r.fim > agoraSP.min)),
  );
  if (!reservas.length) return;
  reservas.sort((a, b) => a.dia.localeCompare(b.dia) || a.inicio - b.inicio);
  $('#meus').innerHTML = `<div class="meus"><p class="meus__titulo">Seus próximos horários</p>${reservas
    .map(
      (r) => `<a class="meus__item" href="${comEmbed(`/agendar-v2/?reserva=${r.id}&t=${r.token}`)}">
        <strong>${esc(cap(rotuloDia(r.dia)))} · ${hora(r.inicio)}</strong><span>${esc(servico(r.servicoId).nome)} com ${esc(barbeiro(r.barbeiro).nome)}</span><em>Ver bilhete →</em></a>`,
    )
    .join('')}</div>`;
}

// ---------- Ao vivo: outra pessoa marcou ou o barbeiro bloqueou ----------
api.aoMudar((m) => {
  if (m?.tipo === 'reinicio') { location.href = comEmbed(`/agendar-v2/${RECEPCAO ? '?origem=recepcao' : ''}`); return; }
  if (!$('#final').hidden) return;
  if (passoAtual() === 3 && st.dia) {
    // Atualiza sem piscar: a faixa de dias e os horários
    const s = srv();
    api.resumoDias({ servicoId: s.id, quem: st.quem, dias: proximosDias(agora().dia, JANELA) }).then((res) => { st.dias = res; atualizarPasso3({ tira: true }); });
    carregarHoras({ silencioso: true });
  }
});

// ---------- Início ----------
(async function iniciar() {
  if (EMBED) $('[data-marca]').addEventListener('click', (e) => e.preventDefault());
  if (RECEPCAO) {
    $('#modo-recepcao').hidden = false;
    const l = $('#topo-link');
    l.textContent = '← Agenda da equipe';
    l.href = comEmbed('/agendar-v2/barbeiro.html?quem=recepcao');
    l.removeAttribute('target');
    $('.ag-intro h1').innerHTML = 'Marcar<br />cliente<span class="ponto">.</span>';
    $('.ag-intro__texto').textContent = 'O mesmo fluxo do site, com a mesma trava: o horário nunca é vendido duas vezes.';
  }
  const id = params.get('reserva'), token = params.get('t');
  if (id && token) {
    const r = await api.reserva(id, token);
    if (r) return mostrarBilhete(r);
    avisar('Não encontramos esse bilhete. Ele pode ter sido apagado ao reiniciar a demonstração.', { tom: 'erro' });
    history.replaceState(null, '', comEmbed('/agendar-v2/'));
  }
  render({ focar: passoAtual() > 1 }); // veio por atalho: já leva ao passo aberto
  renderMeus();
})();
