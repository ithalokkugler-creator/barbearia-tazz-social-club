// =====================================================================
//  "GOOGLE AGENDA + LIVRO-CAIXA DE MENTIRA" — só para a demonstração.
//  Guarda tudo no localStorage deste navegador e avisa as outras abas
//  (BroadcastChannel), simulando a notificação que o barbeiro receberia.
//
//  No sistema real, este arquivo é trocado por api-google.js, com AS MESMAS
//  funções, que chama a ponte (Apps Script) — as telas não mudam.
// =====================================================================
import { BARBEIROS, PRODUTOS, PAGAMENTOS, ESTOQUE_EXEMPLO, servico, faz, preco, taxaTotal, taxaDe, arredonda } from './catalogo.js';
import { expediente, horariosLivres, maisProximos, sobrepoe, diaSemana, JANELA, GRADE, LIMITE_TARDIO } from './regras.js';
import { agora, somaDias, normalizaTel, telValido } from './util.js';
import { infoFidelidade, clientesSumidos, diasEntreDatas } from './clientes.js';

const CHAVE = 'tazz-agenda-v2-demo';
const HIST = 95; // dias de histórico de exemplo (para as estatísticas)
const canal = 'BroadcastChannel' in window ? new BroadcastChannel('tazz-agenda-v2') : null;

const VERSAO = 3; // 3 = taxa gravada por pagamento, telefones fictícios 41 90000-xxxx, validações
const vazio = () => ({ versao: VERSAO, eventos: [], cancelados: [], tardios: [], tentativas: {}, fechamentos: {}, vendas: [], reposicoes: [], contatos: {} });
const ehObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const nums = (...v) => v.every((x) => typeof x === 'number' && Number.isFinite(x));
/** Evento salvo por versão antiga ou com lixo: só passa o que tem formato válido. */
function eventoValido(e) {
  if (!ehObj(e) || typeof e.id !== 'string' || typeof e.barbeiro !== 'string' || typeof e.dia !== 'string' || !nums(e.inicio, e.fim)) return null;
  if (e.tipo === 'reserva') return { ...e, cliente: ehObj(e.cliente) ? { nome: String(e.cliente.nome ?? 'Cliente'), whatsapp: String(e.cliente.whatsapp ?? ''), obs: e.cliente.obs } : { nome: 'Cliente', whatsapp: '' } };
  return e;
}
const itemValido = (i) => ehObj(i) && typeof i.id === 'string' && nums(i.qtd, i.valor);
function vendaValida(v) {
  if (!ehObj(v) || typeof v.dia !== 'string') return null;
  const itens = Array.isArray(v.itens) ? v.itens.filter(itemValido) : [];
  return { ...v, itens, total: Number.isFinite(v.total) ? v.total : itens.reduce((t, i) => t + i.valor * i.qtd, 0) };
}
function fechamentoValido(f) {
  if (!ehObj(f) || typeof f.status !== 'string') return null;
  if (f.fechamento == null) return { ...f, fechamento: null };
  if (!ehObj(f.fechamento)) return null;
  return { ...f, fechamento: { ...f.fechamento, extras: (Array.isArray(f.fechamento.extras) ? f.fechamento.extras : []).filter((x) => ehObj(x) && nums(x.valor)) } };
}
/** Lê o que está salvo. Estado de versão anterior (ou corrompido) é completado com segurança, nunca quebra a página. */
function ler() {
  try {
    const b = JSON.parse(localStorage.getItem(CHAVE));
    if (!ehObj(b)) return vazio();
    const lista = (x) => (Array.isArray(x) ? x : []);
    const mapa = (x) => (ehObj(x) ? x : {});
    return {
      versao: VERSAO,
      eventos: lista(b.eventos).map(eventoValido).filter(Boolean),
      cancelados: lista(b.cancelados).filter((x) => typeof x === 'string'),
      tardios: lista(b.tardios).filter((x) => typeof x === 'string'),
      vendas: lista(b.vendas).map(vendaValida).filter(Boolean),
      reposicoes: lista(b.reposicoes).filter((r) => ehObj(r) && typeof r.produtoId === 'string' && nums(r.qtd)),
      tentativas: mapa(b.tentativas),
      fechamentos: Object.fromEntries(Object.entries(mapa(b.fechamentos)).map(([k, f]) => [k, fechamentoValido(f)]).filter(([, f]) => f)),
      contatos: mapa(b.contatos),
    };
  } catch {
    return vazio();
  }
}
function gravar(estado, aviso) {
  localStorage.setItem(CHAVE, JSON.stringify(estado));
  if (aviso) canal?.postMessage(aviso);
  // local: true = a ação foi feita NESTA tela (as outras telas recebem o aviso pelo canal, sem essa marca)
  ouvintesLocais.forEach((fn) => fn({ ...(aviso || { tipo: 'mudou' }), local: true }));
}
// Latência parecida com a do Apps Script (0,3 a 0,7 s)
const rede = (ms = 300) => new Promise((r) => setTimeout(r, ms + Math.random() * 400));
const aleatorio = (n = 6) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
const soDigitosOk = (w) => typeof w === 'string' && /^\d{10,13}$/.test(w);
const soma = (lista, f = (x) => x) => lista.reduce((t, x) => t + (f(x) || 0), 0);

// ---------- Movimento de exemplo (sempre igual para o mesmo dia) ----------
function semente(texto) {
  let h = 1779033703 ^ texto.length;
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 3432918353), (h = (h << 13) | (h >>> 19));
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
const NOMES = ['Rafael', 'André', 'Bruno', 'Leonardo', 'Thiago', 'Gustavo', 'Matheus', 'Diego', 'Felipe', 'João Pedro', 'Caio', 'Marcelo', 'Vinícius', 'Eduardo', 'Pedro', 'Rodrigo', 'Henrique', 'Lucas M.', 'Otávio', 'Samuel', 'Davi', 'Arthur'];
const SOBRENOMES = 'ABCDFGLMNPRSTV';
const COMUNS = ['corte', 'corte-barba', 'barba', 'combo-express', 'pezinho', 'corte', 'corte-barba', 'corte-infantil'];
const EXTRAS_COMUNS = ['sobrancelha', 'pezinho', 'hidratacao', 'bigode', 'depilacao-de-nariz', 'sobrancelha'];
const ALMOCO = { ian: 720, lucas: 780, emerson: 720, herivelto: 780 };
const escolhe = (lista, r) => lista[Math.floor(r() * lista.length)];

// ---------- Clientes recorrentes de exemplo (fictícios) ----------
// Um grupo fixo de clientes, com WhatsApp, que volta de tempos em tempos. Alguns "sumiram" (param de vir
// há 47 a 86 dias) e alguns são novos. Serve para clientes sumidos, fidelidade e contagem de visitas.
const PRIMEIROS = ['Rafael', 'André', 'Bruno', 'Leonardo', 'Thiago', 'Gustavo', 'Matheus', 'Diego', 'Felipe', 'João Pedro', 'Caio', 'Marcelo', 'Vinícius', 'Eduardo', 'Pedro', 'Rodrigo', 'Henrique', 'Lucas', 'Otávio', 'Samuel', 'Davi', 'Arthur', 'Fábio', 'Renato', 'Alan', 'Murilo', 'Wesley', 'Igor'];
const POOL_TAMANHO = 150;
const PCT_RECORRENTE = 0.7; // de cada 10 atendimentos, 7 são de cliente recorrente
let POOL = null;
function pool() {
  if (POOL) return POOL;
  const r = semente('pool-clientes-v1');
  const lista = [];
  const nomes = new Set();
  while (lista.length < POOL_TAMANHO) {
    const nome = `${escolhe(PRIMEIROS, r)} ${SOBRENOMES[Math.floor(r() * SOBRENOMES.length)]}.`;
    r(); r(); // (mantém a mesma sequência de sorteios de antes: nomes e perfis não mudam)
    const fone = `41900000${String(lista.length + 1).padStart(3, '0')}`; // 41 90000-0001 a 0150: claramente fictício
    const sumiu = r() < 0.17;
    const base = Math.floor(r() * 13); // visitas de antes do histórico de exemplo
    const novo = r() < 0.15;
    const fav = escolhe(BARBEIROS, r).id;
    const ateDias = 47 + Math.floor(r() * 40);
    const desdeDias = Math.floor(r() * 70);
    if (nomes.has(nome)) continue;
    nomes.add(nome);
    lista.push({ id: 'c' + lista.length, nome, whatsapp: fone, fav, base, ateDias: sumiu ? ateDias : null, desdeDias: novo ? desdeDias : null, quase: false });
  }
  // Um cliente por barbeiro está na "visita da cortesia" no primeiro atendimento de hoje (para a demonstração).
  // Ele só aparece nas últimas 3 semanas: assim a contagem fecha na 10ª visita (e não numa 20ª).
  for (const b of BARBEIROS) {
    const c = lista.find((x) => x.fav === b.id && x.ateDias === null);
    if (c) { c.quase = true; c.desdeDias = Math.min(c.desdeDias ?? 21, 21); }
  }
  return (POOL = lista);
}
/** O cliente estava "ativo" nesse dia? (sumidos param de vir; novos começam depois) */
function ativoEm(c, dia, hoje) {
  const idade = diasEntreDatas(hoje, dia); // dias atrás (negativo = futuro)
  return (c.ateDias === null || idade >= c.ateDias) && (c.desdeDias === null || idade <= c.desdeDias);
}
/** Visitas anteriores ao histórico. Quem está na "visita da cortesia" é ajustado para fechar a contagem. */
function baseDe(c, atendidosAntesDeHoje) {
  if (!c) return 0;
  if (!c.quase) return c.base;
  const cada = infoFidelidade(1).cada;
  return (((cada - 1 - atendidosAntesDeHoje) % cada) + cada) % cada;
}
const cacheExemplos = new Map();
function exemplos(b, dia) {
  const chave = `${b}|${dia}|${agora().dia}`; // exemplos dependem do dia de hoje, mas são sempre iguais no mesmo dia
  let r = cacheExemplos.get(chave);
  if (!r) cacheExemplos.set(chave, (r = gerarExemplos(b, dia)));
  return r;
}
function gerarExemplos(b, dia) {
  const exp = expediente(dia);
  const hoje = agora().dia;
  if (!exp || dia < somaDias(hoje, -HIST) || dia > somaDias(hoje, JANELA + 1)) return [];
  const rnd = semente(`${b}|${dia}`);
  const lista = [];
  if (diaSemana(dia) !== 6) {
    lista.push({ id: `ex-${b}-${dia}-almoco`, tipo: 'bloqueio', motivo: 'Almoço', barbeiro: b, dia, inicio: ALMOCO[b], fim: ALMOCO[b] + 60, origem: 'exemplo', status: 'ativo' });
  }
  const lotacao = 0.18 + rnd() * 0.3; // dias mais cheios e mais vazios
  let n = 0;
  for (let t = exp[0]; t < exp[1]; ) {
    if (rnd() < lotacao) {
      const s = servico(COMUNS[Math.floor(rnd() * COMUNS.length)]);
      if (s && faz(s, b) && t + s.min <= exp[1] && !lista.some((e) => sobrepoe(t, t + s.min, e.inicio, e.fim))) {
        lista.push({
          id: `ex-${b}-${dia}-${n++}`, tipo: 'reserva', origem: 'exemplo', barbeiro: b, dia, inicio: t, fim: t + s.min,
          servicoId: s.id, preco: preco(s, b), status: 'confirmado',
          cliente: { nome: `${NOMES[Math.floor(rnd() * NOMES.length)]} ${SOBRENOMES[Math.floor(rnd() * SOBRENOMES.length)]}.`, whatsapp: '' },
        });
        t += s.min;
        continue;
      }
    }
    t += rnd() < 0.5 ? 15 : 30;
  }
  // Clientes recorrentes (com WhatsApp). Os que sobram ficam avulsos, sem WhatsApp.
  const rc = semente(`${b}|${dia}|clientes`);
  const usados = new Set();
  let k = 0;
  for (const e of lista) {
    if (e.tipo !== 'reserva') continue;
    const recorrente = rc() < PCT_RECORRENTE, outroBarbeiro = rc() < 0.15, sorte = rc();
    let c = null;
    if (dia === hoje && k === 0) c = pool().find((x) => x.quase && x.fav === b);
    else if (recorrente) {
      const ativos = pool().filter((x) => ativoEm(x, dia, hoje) && !usados.has(x.id) && (outroBarbeiro ? x.fav !== b : x.fav === b));
      if (ativos.length) c = ativos[Math.floor(sorte * ativos.length)];
    }
    k++;
    if (c) { usados.add(c.id); e.cliente = { nome: c.nome, whatsapp: c.whatsapp }; }
  }
  // Canal e fechamento de exemplo (dias passados já vêm fechados; hoje fica para você fechar)
  const r2 = semente(`${b}|${dia}|fechamento`);
  const r3 = semente(`${b}|${dia}|pagamento-gorjeta`); // gorjeta, pagamento dividido, cancelamento em cima da hora
  for (const e of lista) {
    if (e.tipo !== 'reserva') continue;
    const c = r2();
    e.canal = c < 0.45 ? 'site' : c < 0.9 ? 'recepcao' : 'balcao';
    if (dia >= hoje) continue;
    const y = r2();
    if (y < 0.05) { e.status = 'faltou'; continue; }
    if (y < 0.1) { e.status = 'cancelado'; e.tardio = r3() < 0.35; continue; }
    const extras = [];
    if (r2() < 0.16) {
      const s = servico(escolhe(EXTRAS_COMUNS, r2));
      if (s && faz(s, b) && s.id !== e.servicoId) extras.push({ tipo: 'extra', id: s.id, nome: s.nome, valor: preco(s, b), min: s.min });
    }
    if (r2() < 0.07) {
      const p = escolhe(PRODUTOS.slice(0, 3), r2);
      extras.push({ tipo: 'produto', id: p.id, nome: p.nome, valor: p.valor, min: 0 });
    }
    const desconto = r2() < 0.06 ? Math.round(e.preco * 0.1) : 0;
    const z = r2();
    const pagamento = z < 0.55 ? 'pix' : z < 0.9 ? 'cartao' : 'dinheiro';
    e.status = 'atendido';
    const total = Math.max(0, e.preco + soma(extras, (x) => x.valor) - desconto);
    // ~9% pagam metade no Pix e o resto em outra forma; ~17% deixam gorjeta (fora do faturamento)
    let pagamentos = [{ forma: pagamento, valor: total }];
    if (r3() < 0.09 && total >= 20) {
      const metade = Math.floor(total / 2 / 5) * 5 || Math.floor(total / 2);
      pagamentos = [{ forma: 'pix', valor: metade }, { forma: r3() < 0.7 ? 'cartao' : 'dinheiro', valor: total - metade }];
    }
    const gorjeta = r3() < 0.17 ? escolhe([3, 5, 5, 10, 10, 20], r3) : 0;
    e.fechamento = { servicoId: e.servicoId, valor: e.preco, extras, desconto, pagamento: pagamentos[0]?.forma ?? 'pix', pagamentos, gorjeta, cortesia: false, taxa: taxaTotal(pagamentos), total, por: b };
  }
  return lista;
}

function vendasExemplo(dia) {
  const exp = expediente(dia);
  const hoje = agora().dia;
  if (!exp || dia >= hoje || dia < somaDias(hoje, -HIST)) return [];
  const r = semente(`vendas|${dia}`);
  const n = Math.floor(r() * 4);
  return Array.from({ length: n }, (_, i) => {
    const p = r() < 0.6 ? escolhe(PRODUTOS.slice(3), r) : escolhe(PRODUTOS.slice(0, 3), r);
    const qtd = p.valor < 15 && r() < 0.4 ? 2 : 1;
    const z = r();
    const forma = z < 0.5 ? 'pix' : z < 0.85 ? 'cartao' : 'dinheiro';
    return {
      id: `vx-${dia}-${i}`, dia, hora: exp[0] + Math.floor((r() * (exp[1] - exp[0])) / GRADE) * GRADE, barbeiro: escolhe(BARBEIROS, r).id,
      itens: [{ id: p.id, nome: p.nome, valor: p.valor, qtd }], pagamento: forma, pagamentos: [{ forma, valor: p.valor * qtd }], total: p.valor * qtd, origem: 'exemplo',
    };
  });
}

/** Aplica o que a equipe fez por cima do evento (cancelar, fechar, reabrir). */
function aplicar(estado, e) {
  // O cancelamento sempre vale mais do que um fechamento ou uma reabertura antiga
  if (estado.cancelados.includes(e.id) || e.status === 'cancelado') return { ...e, status: 'cancelado', tardio: !!(e.tardio || estado.tardios.includes(e.id)) };
  const f = estado.fechamentos[e.id];
  if (!f) return { ...e };
  return { ...e, status: f.status, fechamento: f.fechamento || null, fim: f.fim ?? e.fim };
}

function eventosDe(estado, b, dia, { todos = false } = {}) {
  const lista = [...exemplos(b, dia), ...estado.eventos.filter((e) => e.barbeiro === b && e.dia === dia)].map((e) => aplicar(estado, e));
  return (todos ? lista : lista.filter((e) => e.status !== 'cancelado')).sort((x, y) => x.inicio - y.inicio);
}
const ocupa = (e) => e.status !== 'cancelado' && e.status !== 'faltou';

const publico = (e) => e && ({ ...e, token: undefined });

/** Quantos minutos faltam para o início (negativo = já começou). Usado no "cancelou em cima da hora". */
const minutosAte = (dia, inicio) => {
  const a = agora();
  return diasEntreDatas(dia, a.dia) * 1440 + inicio - a.min;
};

/** Todas as reservas (qualquer status) de um período. */
function reservasDe(estado, de, ate) {
  const lista = [];
  for (let d = de; d <= ate; d = somaDias(d, 1)) {
    for (const b of BARBEIROS) lista.push(...eventosDe(estado, b.id, d, { todos: true }).filter((e) => e.tipo === 'reserva'));
  }
  return lista;
}

/**
 * Estoque de cada produto agora: inicial de exemplo + reposições − vendas de balcão − produtos dos atendimentos fechados.
 * É sempre CALCULADO (nada é contado "na mão"), por isso reabrir um atendimento devolve o produto sozinho.
 * @param semFechamento  id de um atendimento a ignorar (ao refazer o fechamento dele)
 */
function estoqueDe(estado, semFechamento = null) {
  const mapa = Object.fromEntries(PRODUTOS.map((p) => [p.id, ESTOQUE_EXEMPLO[p.id]?.inicial ?? 0]));
  const cancelados = new Set([...estado.cancelados, ...estado.eventos.filter((e) => e.status === 'cancelado').map((e) => e.id)]);
  for (const r of estado.reposicoes) if (r.produtoId in mapa) mapa[r.produtoId] += r.qtd;
  for (const v of estado.vendas) for (const i of v.itens) if (i.id in mapa) mapa[i.id] -= i.qtd;
  for (const [id, f] of Object.entries(estado.fechamentos)) {
    if (id === semFechamento || f.status !== 'atendido' || cancelados.has(id)) continue; // cancelar um atendimento fechado devolve o produto
    for (const x of f.fechamento?.extras || []) if (x.tipo === 'produto' && x.id in mapa) mapa[x.id] -= 1;
  }
  return mapa;
}
/** Confere se há estoque para os itens pedidos. Devolve o primeiro produto que não tem, ou null. */
function faltaEstoque(mapa, pedidos) {
  for (const [id, qtd] of Object.entries(pedidos)) {
    if (qtd > (mapa[id] ?? 0)) return { id, disponivel: Math.max(0, mapa[id] ?? 0), nome: PRODUTOS.find((p) => p.id === id)?.nome || id };
  }
  return null;
}

// ---------- A API (mesmas funções que a versão Google terá) ----------
export const api = {
  modo: 'demo',

  /** Horários livres de um serviço num dia. quem = id do barbeiro ou 'qualquer'. */
  async horarios({ servicoId, quem, dia }) {
    await rede(180);
    return calcular(ler(), servicoId, quem, dia);
  },

  /** Quantos horários livres em cada dia (para a faixa de dias). */
  async resumoDias({ servicoId, quem, dias }) {
    await rede(120);
    const estado = ler();
    return Object.fromEntries(dias.map((d) => [d, calcular(estado, servicoId, quem, d).length]));
  },

  /** Reserva — confere de novo antes de gravar (no real: dentro do LockService). */
  async reservar({ servicoId, barbeiro, dia, inicio, nome, whatsapp, obs = '', origem = 'site', tentativa }) {
    await rede(500);
    const estado = ler();
    if (tentativa && estado.tentativas[tentativa]) {
      const ja = estado.eventos.find((e) => e.id === estado.tentativas[tentativa]);
      if (ja) return { ok: true, reserva: ja };
    }
    const s = servico(servicoId);
    if (!s || !faz(s, barbeiro)) return { ok: false, motivo: 'servico-invalido' };
    const fone = normalizaTel(whatsapp); // tira o +55 e deixa só DDD + número
    if (!telValido(fone)) return { ok: false, motivo: 'whatsapp-invalido' };
    const nomeLimpo = String(nome || '').trim().slice(0, 60);
    if (nomeLimpo.length < 2) return { ok: false, motivo: 'nome-invalido' };
    const fim = inicio + s.min;
    const livres = calcular(estado, servicoId, barbeiro, dia);
    if (!livres.some((h) => h.inicio === inicio)) {
      const todos = calcular(estado, servicoId, 'qualquer', dia);
      return { ok: false, motivo: 'horario-tomado', alternativas: maisProximos(livres.length ? livres : todos, inicio) };
    }
    const reserva = {
      id: 'r-' + aleatorio(8), token: aleatorio(16), codigo: 'TAZZ-' + aleatorio(4),
      tipo: 'reserva', status: 'confirmado', origem, canal: origem, barbeiro, dia, inicio, fim, servicoId, preco: preco(s, barbeiro),
      cliente: { nome: nomeLimpo, whatsapp: fone, obs: String(obs || '').trim().slice(0, 200) }, criadoEm: Date.now(),
    };
    estado.eventos.push(reserva);
    if (tentativa) estado.tentativas[tentativa] = reserva.id;
    gravar(estado, { tipo: 'nova', evento: publico(reserva) });
    return { ok: true, reserva };
  },

  /** Lê uma reserva pelo link pessoal (id + token). */
  async reserva(id, token) {
    await rede(150);
    const estado = ler();
    const e = estado.eventos.find((x) => x.id === id);
    if (!e || e.token !== token) return null;
    return aplicar(estado, e);
  },

  /** Cancela pelo link pessoal (cliente) ou pela equipe (sem token). */
  async cancelar(id, token, { equipe = false } = {}) {
    await rede(350);
    const estado = ler();
    if (id.startsWith('ex-')) {
      if (!equipe) return { ok: false };
      const [, b, ...resto] = id.split('-');
      const dia = resto.slice(0, 3).join('-');
      const ev = exemplos(b, dia).find((e) => e.id === id);
      const tardio = ev?.tipo === 'reserva' && minutosAte(ev.dia, ev.inicio) < LIMITE_TARDIO;
      estado.cancelados.push(id);
      if (tardio) estado.tardios.push(id);
      gravar(estado, { tipo: ev?.tipo === 'bloqueio' ? 'desbloqueio' : 'cancelada', evento: ev, por: 'equipe' });
      return { ok: true, tardio };
    }
    const e = estado.eventos.find((x) => x.id === id);
    if (!e || (!equipe && e.token !== token)) return { ok: false };
    if (e.status === 'cancelado') return { ok: true, reserva: e };
    e.status = 'cancelado';
    e.canceladoEm = Date.now();
    e.tardio = e.tipo === 'reserva' && minutosAte(e.dia, e.inicio) < LIMITE_TARDIO; // menos de 2 h antes
    gravar(estado, { tipo: e.tipo === 'bloqueio' ? 'desbloqueio' : 'cancelada', evento: publico(e), por: equipe ? 'equipe' : 'cliente' });
    return { ok: true, reserva: e, tardio: e.tardio };
  },

  /** Quantos minutos faltam para um horário (a tela avisa quando é menos de 2 h). */
  minutosAte,

  /**
   * Eventos do dia de um barbeiro (tela da equipe — no real, exige a senha da equipe).
   * quem: perfil de quem pede. 'recepcao' (ou vazio) vê qualquer barbeiro; um barbeiro só vê a própria agenda.
   */
  async eventos({ barbeiro, dia, quem = null }) {
    await rede(120);
    if (quem && quem !== 'recepcao' && quem !== barbeiro) return [];
    return eventosDe(ler(), barbeiro, dia).map(publico);
  },

  /** Vendas de balcão de um dia (produtos sem atendimento). quem: como em `eventos` — um barbeiro só recebe as vendas dele. */
  async vendas({ dia, quem = null }) {
    await rede(80);
    const estado = ler();
    const casa = !quem || quem === 'recepcao';
    return [...vendasExemplo(dia), ...estado.vendas.filter((v) => v.dia === dia)].filter((v) => casa || v.barbeiro === quem);
  },

  /** Bloqueia um intervalo. Recusa se houver cliente marcado no meio. */
  async bloquear({ barbeiro, dia, inicio, fim, motivo }) {
    await rede(300);
    const estado = ler();
    const choque = eventosDe(estado, barbeiro, dia).find((e) => e.tipo === 'reserva' && ocupa(e) && sobrepoe(inicio, fim, e.inicio, e.fim));
    if (choque) return { ok: false, motivo: 'tem-cliente', evento: publico(choque) };
    const ev = { id: 'b-' + aleatorio(8), tipo: 'bloqueio', motivo, origem: 'equipe', barbeiro, dia, inicio, fim, status: 'ativo', criadoEm: Date.now() };
    estado.eventos.push(ev);
    gravar(estado, { tipo: 'bloqueio', evento: ev });
    return { ok: true, evento: ev };
  },

  // ---------- Dia a dia: fechar atendimento, encaixe, balcão ----------

  /**
   * Fecha um atendimento. status: 'atendido' | 'faltou'.
   * extras: [{tipo:'extra'|'produto', id, nome, valor, min}] — extras de serviço esticam o horário.
   * pagamentos: [{forma, valor}] quando o cliente divide (ex.: metade Pix, metade cartão); a soma tem de fechar com o total.
   * gorjeta: fica FORA do faturamento da casa. cortesia: true quando o desconto é a cortesia de fidelidade.
   */
  async fechar({ id, barbeiro, dia, status, servicoId, valor, extras = [], desconto = 0, pagamento = 'pix', pagamentos = null, gorjeta = 0, cortesia = false, por = 'equipe' }) {
    await rede(400);
    const estado = ler();
    const e = eventosDe(estado, barbeiro, dia, { todos: true }).find((x) => x.id === id);
    if (!e || e.tipo !== 'reserva') return { ok: false, motivo: 'nao-encontrado' };
    if (e.status === 'cancelado') return { ok: false, motivo: 'cancelado' };
    if (e.status === 'atendido' || e.status === 'faltou') return { ok: false, motivo: 'ja-fechado' }; // só depois de "reabrir"
    if (status !== 'atendido' && status !== 'faltou') return { ok: false, motivo: 'status-invalido' };
    if (status === 'faltou') {
      estado.fechamentos[id] = { status: 'faltou', fechamento: null, por };
      gravar(estado, { tipo: 'fechado', evento: publico(aplicar(estado, e)) });
      return { ok: true, total: 0 };
    }
    const s = servico(servicoId) || servico(e.servicoId);
    // Validação dos números (a tela também confere, mas a api nunca confia)
    const dinheiroOk = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
    const lerNum = (v, padrao) => (v === undefined || v === null || v === '' ? padrao : typeof v === 'number' ? v : Number(v));
    const valorN = lerNum(valor, e.preco);
    const descontoN = lerNum(desconto, 0);
    const gorjetaN = lerNum(gorjeta, 0);
    if (!dinheiroOk(valorN)) return { ok: false, motivo: 'valor-invalido' };
    if (!Array.isArray(extras)) return { ok: false, motivo: 'extras-invalidos' };
    const extrasOk = [];
    for (const x of extras) {
      const v = lerNum(x?.valor, NaN), min = lerNum(x?.min, 0);
      if (!x || (x.tipo !== 'extra' && x.tipo !== 'produto') || typeof x.id !== 'string' || !dinheiroOk(v) || !dinheiroOk(min)) return { ok: false, motivo: 'extras-invalidos' };
      if (x.tipo === 'produto' && !PRODUTOS.some((p) => p.id === x.id)) return { ok: false, motivo: 'extras-invalidos' };
      extrasOk.push({ tipo: x.tipo, id: x.id, nome: String(x.nome ?? x.id), valor: arredonda(v), min });
    }
    const bruto = arredonda(arredonda(valorN) + soma(extrasOk, (x) => x.valor));
    if (!dinheiroOk(descontoN) || arredonda(descontoN) > bruto) return { ok: false, motivo: 'desconto-invalido' };
    if (!dinheiroOk(gorjetaN)) return { ok: false, motivo: 'gorjeta-invalida' };
    const total = arredonda(bruto - arredonda(descontoN));
    const minExtras = soma(extrasOk.filter((x) => x.tipo === 'extra'), (x) => x.min);
    const fim = e.inicio + s.min + minExtras;
    const proximo = eventosDe(estado, barbeiro, dia)
      .filter((x) => x.id !== id && x.tipo === 'reserva' && ocupa(x) && x.inicio >= e.inicio && sobrepoe(e.inicio, fim, x.inicio, x.fim))
      .sort((a, b) => a.inicio - b.inicio)[0];
    // Pagamentos: cada parte em centavos, e a soma tem de fechar EXATAMENTE com o total (cortesia total de R$ 0 não tem o que dividir)
    const bruta = total <= 0 ? [] : pagamentos?.length ? pagamentos : [{ forma: pagamento, valor: total }]; // cortesia total (R$ 0): nenhum pagamento é gravado
    const pgs = bruta.map((p) => ({ forma: p?.forma, valor: arredonda(lerNum(p?.valor, NaN)) }));
    if (pgs.some((p) => !PAGAMENTOS.some((x) => x.id === p.forma) || !dinheiroOk(p.valor))) return { ok: false, motivo: 'pagamento-invalido' };
    if (total > 0 && (Math.round(soma(pgs, (p) => p.valor) * 100) !== Math.round(total * 100) || pgs.some((p) => !(p.valor > 0)))) return { ok: false, motivo: 'pagamento-nao-fecha' };
    for (const p of pgs) p.taxa = taxaDe(p.forma, p.valor); // a taxa fica GRAVADA: mudar o percentual depois não altera o passado
    const pedidos = {};
    for (const x of extrasOk) if (x.tipo === 'produto') pedidos[x.id] = (pedidos[x.id] || 0) + 1;
    const falta = faltaEstoque(estoqueDe(estado, id), pedidos);
    if (falta) return { ok: false, motivo: 'sem-estoque', produto: falta };
    const gorjetaFinal = arredonda(gorjetaN);
    estado.fechamentos[id] = {
      status: 'atendido', fim,
      fechamento: {
        servicoId: s.id, valor: arredonda(valorN), extras: extrasOk, desconto: arredonda(descontoN), pagamento: pgs[0]?.forma ?? null, pagamentos: pgs,
        gorjeta: gorjetaFinal, cortesia: !!cortesia, taxa: taxaTotal(pgs), total, fechadoEm: Date.now(), por,
      },
    };
    gravar(estado, { tipo: 'fechado', evento: publico(aplicar(estado, e)) });
    return { ok: true, total, gorjeta: gorjetaFinal, atraso: proximo ? fim - proximo.inicio : 0, proximo: publico(proximo) };
  },

  /** Desfaz o fechamento (volta a "a fechar"). No real: a planilha guarda as duas versões. Reserva cancelada não reabre. */
  async reabrir({ id, barbeiro, dia }) {
    await rede(250);
    const estado = ler();
    const e = eventosDe(estado, barbeiro, dia, { todos: true }).find((x) => x.id === id);
    if (!e || e.tipo !== 'reserva') return { ok: false, motivo: 'nao-encontrado' };
    if (e.status === 'cancelado') return { ok: false, motivo: 'cancelado' };
    if (e.status === 'confirmado') return { ok: true, jaAberto: true };
    // Evento de exemplo que já nasceu fechado precisa de uma marca "confirmado"; os demais só perdem o fechamento
    const base = [...exemplos(barbeiro, dia), ...estado.eventos].find((x) => x.id === id);
    if (base && base.status !== 'confirmado') estado.fechamentos[id] = { status: 'confirmado', fechamento: null };
    else delete estado.fechamentos[id];
    gravar(estado, { tipo: 'reaberto', evento: publico(aplicar(estado, base || e)) });
    return { ok: true };
  },

  /** Cliente chegou sem marcar: ocupa a cadeira a partir de agora. */
  async encaixe({ barbeiro, servicoId, nome, whatsapp = '' }) {
    await rede(350);
    const estado = ler();
    const a = agora();
    const exp = expediente(a.dia);
    const s = servico(servicoId);
    if (!exp || a.min >= exp[1]) return { ok: false, motivo: 'fechado' };
    if (!s || !faz(s, barbeiro)) return { ok: false, motivo: 'servico-invalido' };
    const fone = normalizaTel(whatsapp);
    if (fone && !telValido(fone)) return { ok: false, motivo: 'whatsapp-invalido' }; // o WhatsApp é opcional, mas se vier tem de ser um número válido
    const inicio = Math.max(exp[0], Math.floor(a.min / GRADE) * GRADE);
    const fim = inicio + s.min;
    const choque = eventosDe(estado, barbeiro, a.dia).find((x) => ocupa(x) && sobrepoe(inicio, fim, x.inicio, x.fim));
    if (choque) return { ok: false, motivo: 'ocupado', evento: publico(choque) };
    const ev = {
      id: 'r-' + aleatorio(8), token: aleatorio(16), codigo: 'TAZZ-' + aleatorio(4), tipo: 'reserva', status: 'confirmado', origem: 'balcao', canal: 'balcao',
      barbeiro, dia: a.dia, inicio, fim, servicoId: s.id, preco: preco(s, barbeiro), cliente: { nome: String(nome || '').trim().slice(0, 60) || 'Cliente do balcão', whatsapp: fone }, criadoEm: Date.now(),
    };
    estado.eventos.push(ev);
    gravar(estado, { tipo: 'nova', evento: publico(ev) });
    return { ok: true, evento: ev };
  },

  /** Venda de produto sem atendimento (pomada, bebida do bar…). Linhas repetidas do mesmo produto são somadas antes de conferir o estoque. */
  async venderBalcao({ barbeiro = null, itens, pagamento }) {
    await rede(300);
    const estado = ler();
    if (!Array.isArray(itens) || !itens.length) return { ok: false, motivo: 'itens-invalidos' };
    if (!PAGAMENTOS.some((p) => p.id === pagamento)) return { ok: false, motivo: 'pagamento-invalido' };
    if (barbeiro !== null && !BARBEIROS.some((x) => x.id === barbeiro)) return { ok: false, motivo: 'barbeiro-invalido' };
    const somados = new Map();
    for (const i of itens) {
      const p = PRODUTOS.find((x) => x.id === i?.id);
      if (!p) return { ok: false, motivo: 'itens-invalidos' };
      const q = typeof i.qtd === 'number' ? i.qtd : Number(i.qtd);
      if (!Number.isInteger(q) || q <= 0 || q > 999) return { ok: false, motivo: 'quantidade-invalida' };
      somados.set(p.id, (somados.get(p.id) || 0) + q);
    }
    const falta = faltaEstoque(estoqueDe(estado), Object.fromEntries(somados));
    if (falta) return { ok: false, motivo: 'sem-estoque', produto: falta };
    const lista = [...somados].map(([id, qtd]) => { const p = PRODUTOS.find((x) => x.id === id); return { id, nome: p.nome, valor: p.valor, qtd }; });
    const a = agora();
    const total = soma(lista, (i) => i.valor * i.qtd);
    const venda = { id: 'v-' + aleatorio(8), dia: a.dia, hora: a.min, barbeiro, itens: lista, pagamento, pagamentos: [{ forma: pagamento, valor: total, taxa: taxaDe(pagamento, total) }], total, criadoEm: Date.now() };
    estado.vendas.push(venda);
    gravar(estado, { tipo: 'venda', venda });
    return { ok: true, venda };
  },

  /**
   * Tudo o que aconteceu num período (para as estatísticas e o livro-caixa).
   * quem: perfil de quem pede. 'recepcao' (ou vazio) vê a casa toda; um barbeiro recebe SÓ os dele
   * (na ponte real, quem filtra é o Apps Script, pela senha: nunca a tela).
   */
  async lancamentos({ de, ate, quem = null }) {
    await rede(250);
    const estado = ler();
    const casa = !quem || quem === 'recepcao';
    const eventos = reservasDe(estado, de, ate).filter((e) => casa || e.barbeiro === quem).map(publico);
    const vendas = [];
    for (let d = de; d <= ate; d = somaDias(d, 1)) vendas.push(...vendasExemplo(d), ...estado.vendas.filter((v) => v.dia === d));
    return { eventos, vendas: vendas.filter((v) => casa || v.barbeiro === quem) };
  },

  // ---------- Clientes: fidelidade, sumidos, contato ----------

  /**
   * Em que visita o cliente está (contado pelo WhatsApp) e quanto falta para a cortesia.
   * Conta os atendimentos fechados ANTES do horário informado; a visita atual é a seguinte.
   */
  async fidelidade({ whatsapp, dia, inicio }) {
    await rede(90);
    if (!whatsapp) return null;
    const estado = ler();
    const hoje = agora().dia;
    const meus = reservasDe(estado, somaDias(hoje, -HIST), somaDias(hoje, JANELA + 1)).filter((e) => e.cliente?.whatsapp === whatsapp && e.status === 'atendido');
    const antes = meus.filter((e) => e.dia < dia || (e.dia === dia && e.inicio < inicio)).length;
    const c = pool().find((x) => x.whatsapp === whatsapp);
    const anteriores = baseDe(c, meus.filter((e) => e.dia < hoje).length) + antes;
    return { ...infoFidelidade(anteriores + 1), anteriores };
  },

  /** Clientes que não voltam há minDias dias ou mais, para a recepção chamar no WhatsApp. */
  async sumidos({ minDias = 45, quem = 'recepcao' } = {}) {
    await rede(200);
    if (quem !== 'recepcao') return []; // nome e telefone de cliente: só a recepção/dono (LGPD)
    const estado = ler();
    const hoje = agora().dia;
    const eventos = reservasDe(estado, somaDias(hoje, -HIST), somaDias(hoje, JANELA + 1));
    const bases = Object.fromEntries(pool().map((c) => [c.whatsapp, c.base]));
    return clientesSumidos({ eventos, hoje, minDias, bases }).map((c) => ({ ...c, contatadoEm: estado.contatos[c.whatsapp] || null }));
  },

  /** A recepção já chamou esse cliente (não repetir o contato). */
  async marcarContato({ whatsapp, por = 'recepcao' }) {
    await rede(100);
    if (por !== 'recepcao') return { ok: false, motivo: 'sem-permissao' };
    if (!soDigitosOk(whatsapp)) return { ok: false, motivo: 'whatsapp-invalido' };
    const estado = ler();
    estado.contatos[whatsapp] = Date.now();
    gravar(estado, { tipo: 'contato' });
    return { ok: true };
  },

  // ---------- Estoque de produtos ----------

  /** Estoque atual de cada produto (com o alerta de estoque baixo). */
  async estoque() {
    await rede(80);
    const mapa = estoqueDe(ler());
    return PRODUTOS.map((p) => {
      const minimo = ESTOQUE_EXEMPLO[p.id]?.minimo ?? 0;
      return { id: p.id, nome: p.nome, valor: p.valor, qtd: mapa[p.id], minimo, baixo: mapa[p.id] <= minimo };
    });
  },

  /** Recepção repõe estoque (chegou mercadoria). */
  async reporEstoque({ produtoId, qtd, por = 'recepcao' }) {
    await rede(200);
    if (por !== 'recepcao') return { ok: false, motivo: 'sem-permissao' }; // só a recepção/dono repõe
    const n = typeof qtd === 'number' ? qtd : Number(qtd);
    if (!PRODUTOS.some((p) => p.id === produtoId) || !Number.isInteger(n) || n <= 0 || n > 500) return { ok: false, motivo: 'quantidade-invalida' };
    const estado = ler();
    estado.reposicoes.push({ id: 'rp-' + aleatorio(6), produtoId, qtd: n, por, em: Date.now() });
    gravar(estado, { tipo: 'estoque' });
    return { ok: true };
  },

  /** Avisa quando algo muda (nesta aba ou em outra). */
  aoMudar(fn) {
    ouvintesLocais.add(fn);
    canal?.addEventListener('message', (m) => fn(m.data));
    if (!canal) window.addEventListener('storage', (e) => e.key === CHAVE && fn({ tipo: 'mudou' }));
  },

  /** Apaga tudo o que foi marcado na demonstração. */
  reiniciar() {
    localStorage.removeItem(CHAVE);
    localStorage.removeItem('tazz-agenda-v2-meus');
    canal?.postMessage({ tipo: 'reinicio' });
    ouvintesLocais.forEach((fn) => fn({ tipo: 'reinicio' }));
  },
};

const ouvintesLocais = new Set();

function calcular(estado, servicoId, quem, dia) {
  return horariosLivres({
    servico: servico(servicoId),
    quem,
    dia,
    ocupados: (b) => eventosDe(estado, b, dia).filter(ocupa),
    agora: agora(),
  });
}


/** Só para testes em node (não é usado pelas telas). */
export const interno = { pool, exemplos, ler, eventosDe, estoqueDe };
