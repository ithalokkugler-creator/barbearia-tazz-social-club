// =====================================================================
//  AGENDAMENTO v2 — agenda do barbeiro / recepção (Kelly) + estatísticas
//  Na versão real, os eventos vêm do Google Agenda e o realizado vai para
//  a planilha "Livro-caixa", ambos pela ponte (Apps Script), com senha.
// =====================================================================
import './estilo.js';
import { api } from './api-demo.js';
import { BARBEIROS, SERVICOS, PRODUTOS, PAGAMENTOS, servico, barbeiro, faz, preco, nomePagamento } from './catalogo.js';
import { JANELA, GRADE, LIMITE_TARDIO, expediente, FUSO } from './regras.js';
import {
  esc, agora, proximosDias, semanaCurta, diaMes, mesCurto, rotuloDia, rotuloDiaLongo, hora, duracao, dinheiro, mascaraTel, normalizaTel, telValido, ehTelefoneFicticio, linkWhats, abrirWhats, avisar, limparAvisos, somaDias,
} from './util.js';
import { folhaFechamento, resumoFechamento } from './fechamento.js';
import { criarEstatisticas } from './estatisticas-ui.js';
import { criarFerramentas } from './ferramentas-ui.js';
import { textoFidelidade, mensagemAvaliacao } from './clientes.js';

const $ = (s, r = document) => r.querySelector(s);
const params = new URLSearchParams(location.search);
const EMBED = params.has('embed');
const comEmbed = (url) => (EMBED ? url + (url.includes('?') ? '&' : '?') + 'embed=1' : url);
const OPCOES = [...BARBEIROS.map((b) => ({ id: b.id, nome: b.nome })), { id: 'recepcao', nome: 'Recepção' }];
const MOTIVOS = ['Almoço', 'Folga', 'Compromisso', 'Tazz Experience'];
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);

const st = {
  quem: OPCOES.some((o) => o.id === params.get('quem')) ? params.get('quem') : 'ian',
  aba: ['estatisticas', 'ferramentas'].includes(params.get('aba')) ? params.get('aba') : 'agenda',
  dia: agora().dia,
  eventos: {}, // barbeiroId -> lista
  vendas: [],
  novos: new Set(),
};
const colunas = () => (st.quem === 'recepcao' ? BARBEIROS.map((b) => b.id) : [st.quem]);
const passou = (e) => e.dia < agora().dia || (e.dia === agora().dia && e.inicio <= agora().min);
const aFechar = (e) => e.tipo === 'reserva' && e.status === 'confirmado' && passou(e);

const estatisticas = criarEstatisticas($('#painel-estatisticas'), { quem: st.quem, irParaAgenda: () => trocarAba('agenda'), irParaFerramentas: () => trocarAba('ferramentas') });
const ferramentas = criarFerramentas($('#painel-ferramentas'), { quem: st.quem, abrirAtendimento: (e) => detalhes(e) });
const painelDaAba = () => (st.aba === 'estatisticas' ? estatisticas : st.aba === 'ferramentas' ? ferramentas : null);

// ---------- Cabeçalho e abas ----------
function renderCab() {
  const rec = st.quem === 'recepcao';
  $('#eq-sobre').textContent = rec ? 'Recepção · as 4 cadeiras' : 'Agenda do barbeiro';
  $('#eq-titulo').innerHTML = rec ? 'Recepção<span class="ponto">.</span>' : `${esc(barbeiro(st.quem).nome)}<span class="ponto">.</span>`;
  $('#eq-quem').innerHTML = OPCOES.map(
    (o) => `<button type="button" class="chip" data-quem="${o.id}" aria-pressed="${o.id === st.quem}">${esc(o.nome)}</button>`,
  ).join('');
  // Na faixa de chips que rola, deixa o chip ativo à vista (ex.: "Recepção", o último, não fica escondido)
  const mostrarAtivo = () => $('#eq-quem [aria-pressed="true"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' });
  requestAnimationFrame(mostrarAtivo);
  document.fonts?.ready.then(mostrarAtivo); // as fontes alargam os chips: confere de novo quando carregarem
  document.body.classList.toggle('is-recepcao', rec);
  history.replaceState(null, '', comEmbed(`/agendar-v2/barbeiro.html?quem=${st.quem}${st.aba !== 'agenda' ? `&aba=${st.aba}` : ''}`));
}

function trocarAba(aba) {
  st.aba = aba;
  document.querySelectorAll('[data-aba]').forEach((b) => { b.setAttribute('aria-selected', b.dataset.aba === aba); b.tabIndex = b.dataset.aba === aba ? 0 : -1; });
  $('#painel-agenda').hidden = aba !== 'agenda';
  $('#painel-estatisticas').hidden = aba !== 'estatisticas';
  $('#painel-ferramentas').hidden = aba !== 'ferramentas';
  $('#eq-acoes').hidden = aba !== 'agenda';
  renderCab();
  if (painelDaAba()) painelDaAba().definirQuem(st.quem);
  else carregar();
}

// Setas, Home e End trocam de aba (padrão de abas acessíveis)
$('.abas').addEventListener('keydown', (ev) => {
  const abas = [...document.querySelectorAll('[data-aba]')];
  const i = abas.findIndex((b) => b.dataset.aba === st.aba);
  const novo = ev.key === 'ArrowRight' ? (i + 1) % abas.length : ev.key === 'ArrowLeft' ? (i - 1 + abas.length) % abas.length : ev.key === 'Home' ? 0 : ev.key === 'End' ? abas.length - 1 : -1;
  if (novo < 0) return;
  ev.preventDefault();
  abas[novo].focus();
  trocarAba(abas[novo].dataset.aba);
});

// Selo na aba Ferramentas: quantos produtos estão com estoque baixo
async function atualizarSelo() {
  const baixos = (await api.estoque()).filter((x) => x.baixo).length;
  const selo = $('.aba__selo');
  selo.hidden = !baixos;
  selo.textContent = baixos;
  $('[data-aba="ferramentas"]').setAttribute('aria-label', baixos ? `Ferramentas, ${baixos} ${baixos === 1 ? 'produto' : 'produtos'} com estoque baixo` : 'Ferramentas');
}

function renderDias() {
  const hoje = agora().dia;
  $('#eq-dias').innerHTML = proximosDias(somaDias(hoje, -2), JANELA + 2)
    .map((d) => {
      const fechado = !expediente(d);
      return `<button type="button" class="dia" data-dia="${d}" aria-pressed="${st.dia === d}" ${fechado ? 'data-nivel="fechado"' : ''} aria-label="${esc(rotuloDiaLongo(d))}${fechado ? ', fechado' : ''}">
        <span class="dia__sem">${d === hoje ? 'hoje' : esc(semanaCurta(d))}</span><span class="dia__num">${esc(diaMes(d))}</span><span class="dia__mes">${esc(mesCurto(d))}</span></button>`;
    })
    .join('');
  requestAnimationFrame(() => $('#eq-dias [aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' }));
}

// ---------- Dados ----------
let pedido = 0;
async function carregar() {
  const meu = ++pedido;
  const ids = colunas();
  const [listas, vendas] = await Promise.all([Promise.all(ids.map((b) => api.eventos({ barbeiro: b, dia: st.dia, quem: st.quem }))), api.vendas({ dia: st.dia, quem: st.quem })]);
  if (meu !== pedido) return;
  st.eventos = Object.fromEntries(ids.map((b, i) => [b, listas[i]]));
  st.vendas = vendas; // a api já filtra pelo perfil
  renderResumo();
  renderTempo();
}

function renderResumo() {
  const reservas = Object.values(st.eventos).flat().filter((e) => e.tipo === 'reserva');
  const atendidos = reservas.filter((e) => e.status === 'atendido');
  const realizado = atendidos.reduce((s, e) => s + (e.fechamento?.total ?? e.preco ?? 0), 0) + st.vendas.reduce((s, v) => s + v.total, 0);
  const previsto = reservas.filter((e) => e.status !== 'faltou').reduce((s, e) => s + (e.fechamento?.total ?? e.preco ?? 0), 0);
  const pendentes = reservas.filter(aFechar);
  const a = agora();
  const prox = st.dia === a.dia ? reservas.filter((e) => e.status === 'confirmado' && e.inicio > a.min).sort((x, y) => x.inicio - y.inicio)[0] : null;
  if (!expediente(st.dia)) { $('#eq-resumo').innerHTML = ''; return; }
  const terceiro = pendentes.length
    ? `<button type="button" class="eq-resumo__alerta" data-primeiro-pendente><strong>${pendentes.length}</strong><span>a fechar · toque</span></button>`
    : `<div><strong>${prox ? hora(prox.inicio) : '—'}</strong><span>${prox ? 'próximo: ' + esc(prox.cliente.nome.split(' ')[0]) : cap(rotuloDia(st.dia))}</span></div>`;
  $('#eq-resumo').innerHTML = `
    <div><strong>${reservas.filter((e) => e.status !== 'faltou').length}</strong><span>${reservas.length === 1 ? 'cliente' : 'clientes'}${atendidos.length ? ` · ${atendidos.length} ${atendidos.length === 1 ? 'atendido' : 'atendidos'}` : ''}</span></div>
    <div><strong>${dinheiro(realizado)}</strong><span>realizado · de ${dinheiro(previsto)}</span></div>
    ${terceiro}`;
}

// ---------- Linha do tempo ----------
function renderTempo() {
  const box = $('#eq-tempo');
  const exp = expediente(st.dia);
  if (!exp) {
    box.innerHTML = `<div class="eq-fechado"><strong>Fechado</strong><span>${esc(cap(rotuloDiaLongo(st.dia)))}. A Tazz não abre aos domingos.</span></div>`;
    return;
  }
  const [ini, fim] = exp;
  const ids = colunas();
  const horas = [];
  for (let h = ini; h <= fim; h += 60) horas.push(h);
  const a = agora();
  const agoraLinha = st.dia === a.dia && a.min >= ini && a.min <= fim ? `<div class="agora" style="--t:${a.min - ini}"><span>${hora(a.min)}</span></div>` : '';

  box.style.setProperty('--dur', fim - ini);
  box.innerHTML = `
    ${ids.length > 1 ? `<div class="eq-cols-cab"><span></span>${ids.map((b) => `<span>${esc(barbeiro(b).nome)}</span>`).join('')}</div>` : ''}
    <div class="eq-grade" style="--cols:${ids.length}">
      <div class="eq-horas">${horas.map((h) => `<span style="--t:${h - ini}">${hora(h)}</span>`).join('')}</div>
      ${ids.map((b) => `<div class="eq-col" data-col="${b}" aria-label="Agenda de ${esc(barbeiro(b).nome)}">
          ${horas.map((h) => `<i class="linha-h" style="--t:${h - ini}"></i>`).join('')}
          ${(st.eventos[b] || []).map((e) => htmlEvento(e, ini)).join('')}
        </div>`).join('')}
      ${agoraLinha}
    </div>`;
}

function htmlEvento(e, ini) {
  const altura = e.fim - e.inicio;
  const curto = altura <= 30;
  const novo = st.novos.has(e.id);
  if (e.tipo === 'bloqueio') {
    return `<button type="button" class="ev ev--bloqueio ${curto ? 'ev--curto' : ''}" data-ev="${e.id}" data-b="${e.barbeiro}" style="--t:${e.inicio - ini};--h:${altura}"
      aria-label="Bloqueado: ${esc(e.motivo)}, ${hora(e.inicio)} a ${hora(e.fim)}"><span class="ev__hora">${hora(e.inicio)}–${hora(e.fim)}</span><strong>${esc(e.motivo)}</strong></button>`;
  }
  const s = servico(e.fechamento?.servicoId || e.servicoId);
  const origem = e.origem === 'site' ? '<em class="ev__selo">site</em>' : e.origem === 'recepcao' ? '<em class="ev__selo ev__selo--rec">recepção</em>' : e.origem === 'balcao' ? '<em class="ev__selo ev__selo--rec">encaixe</em>' : '';
  const pend = aFechar(e);
  const estado = e.status === 'atendido' ? 'ev--atendido' : e.status === 'faltou' ? 'ev--faltou' : pend ? 'ev--pendente' : '';
  const marca = e.status === 'atendido' ? '<b class="ev__marca" aria-hidden="true">✓</b>' : e.status === 'faltou' ? '<b class="ev__marca" aria-hidden="true">✗</b>' : '';
  const valor = e.status === 'atendido' ? dinheiro(e.fechamento?.total ?? e.preco) : dinheiro(e.preco);
  const extras = e.fechamento?.extras?.length ? ` + ${e.fechamento.extras.length}` : '';
  const rotEstado = e.status === 'atendido' ? 'atendido' : e.status === 'faltou' ? 'faltou' : pend ? 'a fechar' : '';
  return `<button type="button" class="ev ev--${e.origem} ${estado} ${curto ? 'ev--curto' : ''} ${novo ? 'is-novo' : ''}" data-ev="${e.id}" data-b="${e.barbeiro}" style="--t:${e.inicio - ini};--h:${altura}"
    aria-label="${hora(e.inicio)} a ${hora(e.fim)}: ${esc(e.cliente.nome)}, ${esc(s?.nome)}, ${valor}${rotEstado ? ', ' + rotEstado : ''}">
    <span class="ev__hora">${hora(e.inicio)}–${hora(e.fim)} ${origem}${pend ? '<em class="ev__selo ev__selo--fechar">fechar</em>' : ''}</span>
    <strong>${marca}${esc(e.cliente.nome)}</strong>
    <span class="ev__srv">${esc(s?.nome || '')}${extras} · ${valor}</span>
  </button>`;
}

// ---------- Folha (detalhes, fechamento, + Novo) ----------
const folha = $('#folha');
function abrirFolha(html, aoLigar) {
  limparAvisos(); // o aviso ficaria escondido atrás da folha
  folha.innerHTML = `<div class="folha__conteudo">${html}</div>`;
  folha.querySelector('[data-fechar]')?.addEventListener('click', () => folha.close());
  aoLigar?.(folha);
  if (!folha.open) folha.showModal();
  folha.scrollTop = 0;
}
folha.addEventListener('click', (e) => { if (e.target === folha) folha.close(); });
const topoFolha = (sobre, titulo) =>
  `<header class="folha__topo"><div><p class="sobretitulo">${sobre}</p><h2 id="folha-titulo">${titulo}</h2></div><button type="button" class="folha__x" data-fechar aria-label="Fechar">×</button></header>`;

/** A api recusou (outro aparelho mudou o horário antes): avisa e atualiza a tela. */
function avisarFalha(motivo) {
  avisar(motivo === 'ja-fechado' ? 'Este atendimento já foi fechado em outro aparelho.' : motivo === 'cancelado' ? 'Este horário foi cancelado.' : 'Não deu para concluir agora. Tente de novo.', { tom: 'erro' });
  if (painelDaAba()) painelDaAba().carregar();
  else carregar();
}

function acharEvento(id, b) {
  return (st.eventos[b] || []).find((e) => e.id === id);
}

function detalhes(e) {
  const b = barbeiro(e.barbeiro);
  const quando = `${cap(rotuloDiaLongo(e.dia))} · ${hora(e.inicio)} às ${hora(e.fim)}`;
  if (e.tipo === 'bloqueio') {
    return abrirFolha(
      `${topoFolha('Horário bloqueado', esc(e.motivo))}
      <dl class="folha__dados"><div><dt>Quando</dt><dd>${esc(quando)}</dd></div><div><dt>Barbeiro</dt><dd>${esc(b.nomeCompleto)}</dd></div></dl>
      <p class="folha__nota">Enquanto o bloqueio existir, esses horários não aparecem no site.</p>
      <div class="folha__acoes"><button type="button" class="botao botao--linha" data-remover>Remover bloqueio</button></div>`,
      (f) => f.querySelector('[data-remover]').addEventListener('click', async (ev) => {
        ev.target.disabled = true;
        await api.cancelar(e.id, null, { equipe: true });
        folha.close();
        avisar('Bloqueio removido. Os horários voltaram para o site.');
      }),
    );
  }
  const s = servico(e.servicoId);
  const primeiro = e.cliente.nome.split(' ')[0];
  const lembrete = `Oi, ${primeiro}! Passando para lembrar do seu horário na Tazz: ${rotuloDia(e.dia)}, às ${hora(e.inicio)}, ${s.nome.toLowerCase()} com o ${b.nome}. Te esperamos! Se precisar remarcar, é só responder aqui.`;
  const origem = { site: 'Marcado pelo cliente no site', recepcao: 'Marcado pela recepção', balcao: 'Encaixe no balcão (sem hora marcada)', exemplo: 'Cliente de exemplo (fictício)' }[e.origem];
  const criado = e.criadoEm ? ` · ${new Date(e.criadoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: FUSO })}` : '';
  const pend = aFechar(e);
  const faltam = api.minutosAte(e.dia, e.inicio);
  const jaPassou = faltam < 0; // já começou: não faz sentido lembrar nem cancelar (feche como Atendido ou Faltou)
  const emCimaDaHora = faltam >= 0 && faltam < LIMITE_TARDIO;
  const wa = e.cliente.whatsapp;
  const seloFic = (n) => (ehTelefoneFicticio(n) ? ' <span class="selo-ficticio">fictício</span>' : '');

  let blocoEstado = '';
  if (pend) {
    blocoEstado = `<div class="fech-chamada"><p><strong>Como foi?</strong> Feche o atendimento para ele entrar nas estatísticas.</p>
      <div class="folha__acoes"><button type="button" class="botao botao--papel" data-atendido>✓ Atendido</button><button type="button" class="botao botao--linha" data-faltou>Faltou</button></div></div>`;
  } else if (e.status === 'atendido') {
    blocoEstado = `<div class="fech-feito"><p class="sobretitulo">✓ Atendido</p>${resumoFechamento(e)}
      ${wa ? `<a class="botao botao--linha" href="${linkWhats('55' + wa, mensagemAvaliacao({ nome: e.cliente.nome, barbeiroNome: b.nome }))}" target="_blank" rel="noopener">Pedir avaliação no Google ↗</a><p class="folha__nota">Abre o WhatsApp do cliente com a mensagem pronta. O link de avaliação é um exemplo.</p>` : '<p class="folha__nota">Sem WhatsApp cadastrado: não dá para pedir a avaliação.</p>'}
      <button type="button" class="link" data-reabrir>Reabrir para corrigir</button></div>`;
  } else if (e.status === 'faltou') {
    blocoEstado = `<div class="fech-feito fech-feito--faltou"><p class="sobretitulo">✗ Faltou</p><p class="folha__nota">Não entra no faturamento. Conta na taxa de faltas.</p><button type="button" class="link" data-reabrir>Reabrir</button></div>`;
  }

  abrirFolha(
    `${topoFolha(`${esc(s.nome)} · ${dinheiro(e.preco)}`, esc(e.cliente.nome))}
    ${blocoEstado}
    <dl class="folha__dados">
      <div><dt>Quando</dt><dd>${esc(quando)}</dd></div>
      <div><dt>Serviço</dt><dd>${esc(s.nome)} · ${duracao(s.min)}</dd></div>
      <div><dt>Barbeiro</dt><dd>${esc(b.nomeCompleto)}</dd></div>
      <div><dt>WhatsApp</dt><dd>${e.cliente.whatsapp ? esc(mascaraTel(e.cliente.whatsapp)) + seloFic(e.cliente.whatsapp) : '—'}</dd></div>
      <div><dt>Fidelidade</dt><dd data-fid>${wa ? 'Contando as visitas…' : 'Sem WhatsApp: não dá para contar as visitas.'}</dd></div>
      ${e.cliente.obs ? `<div><dt>Observação</dt><dd>${esc(e.cliente.obs)}</dd></div>` : ''}
      <div><dt>Origem</dt><dd>${esc(origem)}${criado}${e.codigo ? ' · ' + esc(e.codigo) : ''}</dd></div>
    </dl>
    ${e.status === 'confirmado' && !jaPassou ? `<div class="folha__acoes">
      ${e.cliente.whatsapp
        ? `<a class="botao botao--linha" href="${linkWhats('55' + e.cliente.whatsapp, lembrete)}" target="_blank" rel="noopener">Lembrar pelo WhatsApp ↗</a>`
        : '<span class="folha__nota">Sem WhatsApp cadastrado.</span>'}
      <button type="button" class="botao botao--linha" data-cancelar>Cancelar horário</button>
    </div>
    <div class="folha__confirma" hidden><p>Cancelar o horário de <strong>${esc(primeiro)}</strong>? A vaga volta para o site na hora. Avise o cliente pelo WhatsApp.${emCimaDaHora ? ' <strong>Falta menos de 2 horas:</strong> conta como cancelamento em cima da hora nas estatísticas.' : ''}</p>
      <button type="button" class="botao botao--perigo" data-sim>Sim, cancelar</button></div>` : ''}`,
    (f) => {
      if (wa) {
        api.fidelidade({ whatsapp: wa, dia: e.dia, inicio: e.inicio }).then((fid) => {
          const dd = f.querySelector('[data-fid]');
          if (!dd || !fid) return;
          dd.textContent = e.status === 'atendido' && e.fechamento?.cortesia ? `${fid.visita}ª visita · cortesia de fidelidade aplicada` : textoFidelidade(fid);
          if (fid.cortesia && e.status === 'confirmado') dd.classList.add('is-cortesia');
        });
      }
      f.querySelector('[data-atendido]')?.addEventListener('click', () => abrirFechamento(e));
      f.querySelector('[data-faltou]')?.addEventListener('click', async (ev) => {
        ev.target.disabled = true;
        const res = await api.fechar({ id: e.id, barbeiro: e.barbeiro, dia: e.dia, status: 'faltou', por: st.quem });
        folha.close();
        if (!res.ok) { avisarFalha(res.motivo); return; }
        avisar(`${esc(primeiro)} marcado como falta.`);
      });
      f.querySelector('[data-reabrir]')?.addEventListener('click', async (ev) => {
        ev.target.disabled = true;
        const res = await api.reabrir({ id: e.id, barbeiro: e.barbeiro, dia: e.dia });
        folha.close();
        if (!res.ok) { avisarFalha(res.motivo); return; }
        avisar('Atendimento reaberto: está de novo “a fechar”.');
      });
      f.querySelector('[data-cancelar]')?.addEventListener('click', () => { f.querySelector('.folha__confirma').hidden = false; f.querySelector('[data-sim]').focus(); });
      f.querySelector('[data-sim]')?.addEventListener('click', async (ev) => {
        ev.target.disabled = true;
        ev.target.textContent = 'Cancelando…';
        const res = await api.cancelar(e.id, null, { equipe: true });
        folha.close();
        avisar(`Horário de ${esc(primeiro)} cancelado${res.tardio ? ' (em cima da hora, menos de 2 h)' : ''}. A vaga voltou para o site.`);
      });
    },
  );
}

async function abrirFechamento(e) {
  // Antes de abrir: em que visita o cliente está (cortesia?) e o que há no estoque
  const [fidelidade, estoque] = await Promise.all([e.cliente.whatsapp ? api.fidelidade({ whatsapp: e.cliente.whatsapp, dia: e.dia, inicio: e.inicio }) : null, api.estoque()]);
  const { html, ligar } = folhaFechamento(e, st.eventos[e.barbeiro] || [], (res) => {
    folha.close();
    const zap = e.cliente.whatsapp;
    avisar(`<b>Atendimento fechado</b>${esc(e.cliente.nome)} · ${res.total > 0 ? dinheiro(res.total) : 'sem cobrança'}${res.gorjeta ? ` · gorjeta ${dinheiro(res.gorjeta)}` : ''}${res.atraso > 0 ? `<br>Atenção: ${esc(res.proximo.cliente?.nome || 'o próximo')} (${hora(res.proximo.inicio)}) vai esperar cerca de ${res.atraso} min.` : ''}`, {
      tempo: zap ? 11000 : 6500,
      acao: zap ? 'Pedir avaliação' : null,
      aoClicar: () => abrirWhats('55' + zap, mensagemAvaliacao({ nome: e.cliente.nome, barbeiroNome: barbeiro(e.barbeiro).nome })),
    });
  }, {
    fidelidade, estoque, mostrarTaxa: st.quem === 'recepcao', por: st.quem,
    aoMudouFora: () => { if (painelDaAba()) painelDaAba().carregar(); else carregar(); }, // outro aparelho mexeu no horário: atualiza a agenda por trás
  });
  abrirFolha(html, (f) => { f.querySelector('[data-fechar]')?.addEventListener('click', () => folha.close()); ligar(f); });
}

// "+ Novo": encaixe, venda de balcão, bloquear, marcar cliente
function menuNovo() {
  const hoje = agora().dia;
  abrirFolha(
    `${topoFolha(esc(cap(rotuloDiaLongo(st.dia))), 'O que aconteceu?')}
    <div class="menu-novo">
      <button type="button" class="menu-novo__item" data-novo="encaixe"><strong>Encaixe agora</strong><span>Cliente chegou sem marcar. Ocupa a cadeira a partir de agora${st.dia !== hoje ? ' (sempre hoje)' : ''}.</span></button>
      <button type="button" class="menu-novo__item" data-novo="venda"><strong>Venda de balcão</strong><span>Produto ou bebida do bar, sem atendimento.</span></button>
      <button type="button" class="menu-novo__item" data-novo="bloquear"><strong>Bloquear horário</strong><span>Almoço, folga, compromisso. Some do site na hora.</span></button>
      ${st.quem === 'recepcao' ? `<a class="menu-novo__item" href="${comEmbed('/agendar-v2/?origem=recepcao')}"><strong>Marcar cliente</strong><span>Agendar para quem chamou no WhatsApp ou ligou.</span></a>` : ''}
    </div>`,
    (f) => f.querySelectorAll('[data-novo]').forEach((b) =>
      b.addEventListener('click', () => ({ encaixe, venda: vendaBalcao, bloquear: () => bloquear() })[b.dataset.novo]()),
    ),
  );
}

function seletorBarbeiro(nome = 'b', atual = colunas()[0], extra = '') {
  return st.quem === 'recepcao'
    ? `<label class="campo"><span class="campo__rot">Barbeiro</span><select name="${nome}">${BARBEIROS.map((x) => `<option value="${x.id}" ${x.id === atual ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}${extra}</select></label>`
    : '';
}

function encaixe() {
  const opcoesServico = (b) => SERVICOS.filter((s) => faz(s, b)).map((s) => `<option value="${s.id}">${esc(s.nome)} · ${dinheiro(preco(s, b))} · ${duracao(s.min)}</option>`).join('');
  const b0 = colunas()[0];
  abrirFolha(
    `${topoFolha(`Agora · ${hora(agora().min)}`, 'Encaixe')}
    <form class="form">
      ${seletorBarbeiro('b', b0)}
      <label class="campo"><span class="campo__rot">Serviço</span><select name="servico">${opcoesServico(b0)}</select></label>
      <label class="campo"><span class="campo__rot">Nome do cliente <em>opcional</em></span><input name="nome" maxlength="60" autocomplete="off" /></label>
      <label class="campo"><span class="campo__rot">WhatsApp <em>opcional · conta a fidelidade e pede avaliação</em></span><input name="whatsapp" type="tel" inputmode="tel" autocomplete="off" placeholder="(41) 99999-9999" /></label>
      <p class="form__erro" role="alert" hidden></p>
      <button type="submit" class="botao botao--papel botao--grande">Ocupar a cadeira agora</button>
      <p class="nota">Entra na agenda como “encaixe”. Quando terminar, feche o atendimento como qualquer outro.</p>
    </form>`,
    (f) => {
      const form = f.querySelector('form');
      form.b?.addEventListener('change', () => { form.servico.innerHTML = opcoesServico(form.b.value); });
      form.whatsapp.addEventListener('input', () => { form.whatsapp.value = mascaraTel(form.whatsapp.value); });
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const bId = form.b ? form.b.value : st.quem;
        const botao = form.querySelector('button[type=submit]');
        const erro = form.querySelector('.form__erro');
        const fone = normalizaTel(form.whatsapp.value); // tira o +55 e deixa DDD + número
        if (fone && !telValido(fone)) { erro.hidden = false; erro.textContent = 'Confira o WhatsApp, com DDD (ou deixe em branco).'; form.whatsapp.focus(); return; }
        botao.disabled = true;
        const res = await api.encaixe({ barbeiro: bId, servicoId: form.servico.value, nome: form.nome.value, whatsapp: fone });
        if (!res.ok) {
          erro.hidden = false;
          erro.textContent = res.motivo === 'fechado'
            ? 'A casa está fechada agora: o encaixe só funciona durante o expediente.'
            : res.motivo === 'whatsapp-invalido' ? 'Confira o WhatsApp, com DDD (ou deixe em branco).'
            : res.motivo === 'ocupado' ? `${barbeiro(bId).nome} está ocupado agora (${res.evento.cliente?.nome || res.evento.motivo}, ${hora(res.evento.inicio)}–${hora(res.evento.fim)}).`
            : 'Não deu para fazer o encaixe agora. Tente de novo.';
          botao.disabled = false;
          return;
        }
        folha.close();
        st.dia = agora().dia;
        renderDias();
        carregar();
        avisar(`Encaixe com ${esc(barbeiro(bId).nome)} às ${hora(res.evento.inicio)}.`);
      });
    },
  );
}

async function vendaBalcao() {
  const qtd = Object.fromEntries(PRODUTOS.map((p) => [p.id, 0]));
  const disp = Object.fromEntries((await api.estoque()).map((x) => [x.id, x.qtd])); // quanto há de cada produto
  abrirFolha(
    `${topoFolha('Produtos e bar', 'Venda de balcão')}
    <form class="form">
      <div class="produtos">${PRODUTOS.map((p) => `<div class="produto"><span><strong>${esc(p.nome)}</strong><em>${dinheiro(p.valor)} · <b data-disp="${p.id}"></b></em></span>
        <span class="qtd"><button type="button" data-menos="${p.id}" aria-label="Menos ${esc(p.nome)}">−</button><output data-qtd="${p.id}">0</output><button type="button" data-mais="${p.id}" aria-label="Mais ${esc(p.nome)}">+</button></span></div>`).join('')}</div>
      ${st.quem === 'recepcao' ? `<label class="campo"><span class="campo__rot">Quem vendeu</span><select name="b"><option value="">Recepção</option>${BARBEIROS.map((x) => `<option value="${x.id}">${esc(x.nome)}</option>`).join('')}</select></label>` : ''}
      <fieldset class="motivos"><legend class="campo__rot">Pagamento</legend>
        ${PAGAMENTOS.map((p, i) => `<label class="motivo"><input type="radio" name="pagamento" value="${p.id}" ${i === 0 ? 'checked' : ''} /><span>${p.nome}</span></label>`).join('')}</fieldset>
      <div class="fech__total"><span>Total</span><strong data-total>R$ 0</strong></div>
      <button type="submit" class="botao botao--papel botao--grande" disabled>Registrar venda</button>
      <p class="nota">⚠ Produtos e preços de exemplo: a Tazz define a lista real.</p>
    </form>`,
    (f) => {
      const form = f.querySelector('form');
      const atualizar = () => {
        const total = PRODUTOS.reduce((t, p) => t + p.valor * qtd[p.id], 0);
        PRODUTOS.forEach((p) => {
          form.querySelector(`[data-qtd="${p.id}"]`).textContent = qtd[p.id];
          const resta = (disp[p.id] ?? 0) - qtd[p.id];
          form.querySelector(`[data-disp="${p.id}"]`).textContent = resta > 0 ? `${resta} em estoque` : 'sem estoque';
          form.querySelector(`[data-mais="${p.id}"]`).disabled = resta <= 0; // não deixa vender mais do que existe
        });
        form.querySelector('[data-total]').textContent = dinheiro(total);
        form.querySelector('button[type=submit]').disabled = total === 0;
      };
      atualizar();
      form.addEventListener('click', (ev) => {
        const m = ev.target.closest('[data-mais],[data-menos]');
        if (!m) return;
        if (m.dataset.mais && qtd[m.dataset.mais] < (disp[m.dataset.mais] ?? 0)) qtd[m.dataset.mais]++;
        if (m.dataset.menos) qtd[m.dataset.menos] = Math.max(0, qtd[m.dataset.menos] - 1);
        atualizar();
      });
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const itens = PRODUTOS.filter((p) => qtd[p.id]).map((p) => ({ id: p.id, nome: p.nome, valor: p.valor, qtd: qtd[p.id] }));
        form.querySelector('button[type=submit]').disabled = true;
        const res = await api.venderBalcao({ barbeiro: form.b ? form.b.value || null : st.quem, itens, pagamento: form.pagamento.value });
        if (!res.ok) {
          avisar(res.motivo === 'sem-estoque' ? `Sem estoque de ${esc(res.produto.nome)} (restam ${res.produto.disponivel}).` : 'Não deu para registrar a venda. Confira os itens e tente de novo.', { tom: 'erro' });
          folha.close();
          return;
        }
        folha.close();
        avisar(`<b>Venda registrada</b>${dinheiro(res.venda.total)} · ${esc(nomePagamento(res.venda.pagamento))}`);
      });
    },
  );
}

function bloquear({ b = colunas()[0], inicio } = {}) {
  const exp = expediente(st.dia);
  if (!exp) return avisar('A Tazz está fechada neste dia.', { tom: 'erro' });
  const opcoesHora = [];
  for (let t = exp[0]; t < exp[1]; t += GRADE) opcoesHora.push(t);
  const ini = inicio ?? (st.dia === agora().dia ? opcoesHora.find((t) => t >= agora().min) ?? exp[0] : 720);
  abrirFolha(
    `${topoFolha(esc(cap(rotuloDiaLongo(st.dia))), 'Bloquear horário')}
    <form class="form" id="form-bloqueio">
      ${seletorBarbeiro('b', b, '<option value="todos">Todos (casa fechada)</option>')}
      <div class="form__duas">
        <label class="campo"><span class="campo__rot">Começa às</span><select name="inicio">${opcoesHora.map((t) => `<option value="${t}" ${t === ini ? 'selected' : ''}>${hora(t)}</option>`).join('')}</select></label>
        <label class="campo"><span class="campo__rot">Duração</span><select name="dur">
          <option value="30">30 min</option><option value="60" selected>1 hora</option><option value="90">1h30</option><option value="120">2 horas</option><option value="180">3 horas</option><option value="fim">Até o fechamento</option></select></label>
      </div>
      <fieldset class="motivos"><legend class="campo__rot">Motivo</legend>
        ${MOTIVOS.map((m, i) => `<label class="motivo"><input type="radio" name="motivo" value="${m}" ${i === 2 ? 'checked' : ''} /><span>${m}</span></label>`).join('')}
      </fieldset>
      <p class="form__erro" role="alert" hidden></p>
      <button type="submit" class="botao botao--papel botao--grande">Bloquear</button>
      <p class="nota">Os horários somem do site na hora. No sistema real, vira um evento “Ocupado” no Google Agenda.</p>
    </form>`,
    (f) => {
      const form = f.querySelector('form');
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const dados = new FormData(form);
        const inicioB = Number(dados.get('inicio'));
        const fimB = dados.get('dur') === 'fim' ? exp[1] : Math.min(exp[1], inicioB + Number(dados.get('dur')));
        const alvo = st.quem === 'recepcao' ? dados.get('b') : st.quem;
        const ids = alvo === 'todos' ? BARBEIROS.map((x) => x.id) : [alvo];
        const botao = form.querySelector('button[type=submit]');
        botao.disabled = true;
        const res = await Promise.all(ids.map((id) => api.bloquear({ barbeiro: id, dia: st.dia, inicio: inicioB, fim: fimB, motivo: dados.get('motivo') })));
        const falhas = res.map((r, i) => [r, ids[i]]).filter(([r]) => !r.ok);
        if (falhas.length) {
          const [r, id] = falhas[0];
          const erro = form.querySelector('.form__erro');
          erro.hidden = false;
          erro.textContent = `${barbeiro(id).nome} tem cliente nesse intervalo (${r.evento.cliente.nome}, às ${hora(r.evento.inicio)}). Cancele o horário ou escolha outro intervalo.${ids.length > 1 && falhas.length < ids.length ? ' Os outros foram bloqueados.' : ''}`;
          botao.disabled = false;
          return;
        }
        folha.close();
        avisar(`Bloqueado das ${hora(inicioB)} às ${hora(fimB)}. Esses horários sumiram do site.`);
      });
    },
  );
}

// ---------- Ações ----------
document.addEventListener('click', (e) => {
  if (e.target.closest('#folha') || e.target.closest('#painel-estatisticas') || e.target.closest('#painel-ferramentas')) return;
  const t = e.target.closest('button');
  if (!t) {
    // Toque num espaço livre da coluna = bloquear a partir dali
    const col = e.target.closest('.eq-col');
    if (col) {
      const exp = expediente(st.dia);
      const px = col.getBoundingClientRect().height / (exp[1] - exp[0]);
      const min = exp[0] + Math.floor((e.clientY - col.getBoundingClientRect().top) / px / GRADE) * GRADE;
      bloquear({ b: col.dataset.col, inicio: Math.min(min, exp[1] - GRADE) });
    }
    return;
  }
  if (t.dataset.aba) { trocarAba(t.dataset.aba); return; }
  if (t.dataset.quem) {
    st.quem = t.dataset.quem;
    renderCab();
    if (painelDaAba()) painelDaAba().definirQuem(st.quem);
    else carregar();
    return;
  }
  if (t.dataset.dia) { st.dia = t.dataset.dia; renderDias(); carregar(); return; }
  if (t.dataset.ev) { const ev = acharEvento(t.dataset.ev, t.dataset.b); if (ev) detalhes(ev); return; }
  if (t.hasAttribute('data-primeiro-pendente')) {
    const p = Object.values(st.eventos).flat().filter(aFechar).sort((a, b) => a.inicio - b.inicio)[0];
    if (p) detalhes(p);
    return;
  }
  if (t.id === 'bt-novo') menuNovo();
});

// ---------- Ao vivo: "notificação" de novo horário ----------
api.aoMudar((m) => {
  if (m?.tipo === 'reinicio') { st.novos.clear(); carregar(); painelDaAba()?.carregar(); atualizarSelo(); return; }
  const e = m?.evento;
  const meu = e && (st.quem === 'recepcao' || e.barbeiro === st.quem);
  if (meu && m.tipo === 'nova' && !m.local) { // m.local: foi esta tela que fez (o encaixe já tem o próprio aviso)
    st.novos.add(e.id);
    setTimeout(() => { st.novos.delete(e.id); document.querySelector(`[data-ev="${e.id}"]`)?.classList.remove('is-novo'); }, 9000);
    navigator.vibrate?.(120);
    const s = servico(e.servicoId);
    const via = e.origem === 'recepcao' ? 'pela recepção' : e.origem === 'balcao' ? 'no balcão' : 'pelo site';
    avisar(`<b>Novo horário ${via}</b>${esc(e.cliente.nome)} · ${esc(s.nome)}${st.quem === 'recepcao' ? ' com ' + esc(barbeiro(e.barbeiro).nome) : ''}<br>${esc(cap(rotuloDia(e.dia)))}, ${hora(e.inicio)} · ${dinheiro(e.preco)}`, {
      acao: e.dia !== st.dia ? 'Ver' : null,
      aoClicar: () => { st.dia = e.dia; renderDias(); carregar(); },
      tempo: 8000,
    });
  }
  if (meu && m.tipo === 'cancelada' && m.por === 'cliente') {
    avisar(`<b>Cancelado pelo cliente</b>${esc(e.cliente.nome)} · ${esc(cap(rotuloDia(e.dia)))}, ${hora(e.inicio)}. A vaga voltou para o site.`, { tempo: 7000, tom: 'erro' });
  }
  // Aba com campo em uso (foco ou texto digitado): espera a pessoa terminar em vez de apagar o que ela escreveu
  if (painelDaAba()) painelDaAba().atualizarQuandoLivre();
  else carregar();
  atualizarSelo();
});

// Mantém a linha "agora" andando
setInterval(() => { if (st.aba === 'agenda' && st.dia === agora().dia) renderTempo(); }, 60000);

// ---------- Início ----------
if (EMBED) $('[data-marca]').addEventListener('click', (e) => e.preventDefault());
renderCab();
renderDias();
trocarAba(st.aba);
atualizarSelo();
