// =====================================================================
//  ESTATÍSTICAS — cálculos PUROS (sem navegador).
//  A mesma lógica vai para o Apps Script, que lê a planilha "Livro-caixa".
// =====================================================================
import { BARBEIROS, servico, barbeiro as acharBarbeiro, comissaoDe, pagamentosDe, taxaPag } from './catalogo.js';
import { expediente, diaSemana } from './regras.js';
import { somaDias } from './util.js';

const ultimoDiaDoMes = (dia) => {
  const d = new Date(dia.slice(0, 7) + '-01T12:00:00Z');
  d.setUTCMonth(d.getUTCMonth() + 1);
  d.setUTCDate(0);
  return d.toISOString().slice(0, 10);
};
const mesAnterior = (dia) => {
  const d = new Date(dia.slice(0, 7) + '-01T12:00:00Z');
  d.setUTCMonth(d.getUTCMonth() - 1);
  return d.toISOString().slice(0, 10);
};
export const diasEntre = (de, ate) => {
  const out = [];
  for (let d = de; d <= ate; d = somaDias(d, 1)) out.push(d);
  return out;
};

/**
 * Períodos de análise. "ate" do realizado nunca passa de hoje;
 * "fimAgenda" é até onde olhamos o que ainda está agendado (previsto).
 */
export function periodo(tipo, hoje) {
  if (tipo === 'hoje') return { de: hoje, ate: hoje, fimAgenda: hoje, anterior: { de: somaDias(hoje, -7), ate: somaDias(hoje, -7) }, rotulo: 'Hoje', comparado: 'mesmo dia da semana passada, até esta hora' };
  if (tipo === '7d') return { de: somaDias(hoje, -6), ate: hoje, fimAgenda: hoje, anterior: { de: somaDias(hoje, -13), ate: somaDias(hoje, -7) }, rotulo: 'Últimos 7 dias', comparado: '7 dias anteriores' };
  if (tipo === 'mes-passado') {
    const de = mesAnterior(hoje), ate = ultimoDiaDoMes(de);
    const ant = mesAnterior(de);
    return { de, ate, fimAgenda: ate, anterior: { de: ant, ate: ultimoDiaDoMes(ant) }, rotulo: 'Mês passado', comparado: 'mês retrasado' };
  }
  // este mês: do dia 1 até hoje (realizado) + agenda até o fim do mês (previsto)
  const de = hoje.slice(0, 7) + '-01';
  const antDe = mesAnterior(hoje);
  const diaNum = Number(hoje.slice(8));
  const antFim = ultimoDiaDoMes(antDe);
  const antAte = antDe.slice(0, 8) + String(Math.min(diaNum, Number(antFim.slice(8)))).padStart(2, '0');
  return { de, ate: hoje, fimAgenda: ultimoDiaDoMes(hoje), anterior: { de: antDe, ate: antAte }, rotulo: 'Este mês', comparado: `mesmo período do mês passado (até dia ${diaNum})` };
}

/** Minutos de trabalho possíveis numa data para um barbeiro (expediente − almoço). */
function minutosDisponiveis(dia, ateMin = Infinity) {
  const exp = expediente(dia);
  if (!exp) return 0;
  const fim = Math.min(exp[1], ateMin);
  const almoco = diaSemana(dia) === 6 ? 0 : 60;
  return Math.max(0, fim - exp[0] - (fim > 780 ? almoco : 0));
}


/**
 * Calcula todos os números de um período.
 * @param eventos  reservas (todas, inclusive canceladas/faltou) do período
 * @param vendas   vendas de balcão do período
 * @param de, ate  período realizado
 * @param quem     id do barbeiro, ou null para a casa toda
 * @param agora    {dia, min}
 * @param corte    {dia, min} opcional: ignora o que veio depois dessa hora nesse dia
 *
 * Regras de dinheiro: faturamento bruto = serviços + extras + produtos − descontos.
 * Gorjeta NÃO entra (fica em "gorjetas"). A taxa da maquininha sai do bruto e dá o líquido.
 */
export function calcularEstatisticas({ eventos, vendas, de, ate, quem = null, agora, corte = null }) {
  // corte: na comparação, o último dia conta só até a mesma hora de agora (comparação justa)
  const depoisDoCorte = (dia, min) => corte && dia === corte.dia && min > corte.min;
  const doPeriodo = (d) => d >= de && d <= ate;
  const ev = eventos.filter((e) => (!quem || e.barbeiro === quem) && !depoisDoCorte(e.dia, e.inicio));
  const vd = vendas.filter((v) => (!quem || v.barbeiro === quem) && doPeriodo(v.dia) && !depoisDoCorte(v.dia, v.hora));

  const atendidos = ev.filter((e) => e.status === 'atendido' && doPeriodo(e.dia));
  const faltas = ev.filter((e) => e.status === 'faltou' && doPeriodo(e.dia)).length;
  const cancelamentos = ev.filter((e) => e.status === 'cancelado' && doPeriodo(e.dia));
  const canceladosTarde = cancelamentos.filter((e) => e.tardio).length; // menos de 2 h antes
  const cancelados = cancelamentos.length - canceladosTarde; // cancelamentos normais
  const passou = (e) => e.dia < agora.dia || (e.dia === agora.dia && e.inicio <= agora.min);
  const aFechar = ev.filter((e) => e.status === 'confirmado' && doPeriodo(e.dia) && passou(e));
  const agendados = ev.filter((e) => e.status === 'confirmado' && !passou(e));

  let servicos = 0, extras = 0, produtos = 0, descontos = 0, gorjetas = 0, gorjetasQtd = 0, taxas = 0, cortesias = 0, cortesiasValor = 0, divididos = 0;
  const porServico = new Map();
  const porExtra = new Map();
  const porProduto = new Map();
  const porPagamento = { pix: 0, cartao: 0, dinheiro: 0 };
  const porCanal = { site: 0, recepcao: 0, balcao: 0 };
  const porDia = new Map(diasEntre(de, ate).map((d) => [d, 0]));
  const pico = Array.from({ length: 7 }, () => Array(24).fill(0));
  const porBarbeiro = new Map(BARBEIROS.map((b) => [b.id, { id: b.id, nome: b.nome, total: 0, atendimentos: 0, minutos: 0, servicosLiq: 0, produtos: 0, gorjeta: 0, comissao: 0, agendado: 0 }]));
  const somaMapa = (m, chave, nome, valor, qtd = 1) => {
    const x = m.get(chave) || { nome, qtd: 0, valor: 0 };
    x.qtd += qtd; x.valor += valor; m.set(chave, x);
  };
  // Recebimentos por forma de pagamento (inclui o pagamento dividido) e a taxa de cada um
  const receber = (obj) => {
    const pgs = pagamentosDe(obj);
    for (const p of pgs) { porPagamento[p.forma] = (porPagamento[p.forma] || 0) + p.valor; taxas += taxaPag(p); } // taxa GRAVADA no fechamento (exemplo antigo: percentual atual)
    return pgs.length;
  };

  for (const e of atendidos) {
    const f = e.fechamento || { servicoId: e.servicoId, valor: e.preco, extras: [], desconto: 0, pagamento: 'pix', total: e.preco };
    const s = servico(f.servicoId);
    const b = porBarbeiro.get(e.barbeiro);
    let extrasE = 0, produtosE = 0;
    servicos += f.valor;
    descontos += f.desconto || 0;
    somaMapa(porServico, f.servicoId, s?.nome || f.servicoId, f.valor);
    for (const x of f.extras || []) {
      if (x.tipo === 'produto') { produtosE += x.valor; somaMapa(porProduto, x.id, x.nome, x.valor); }
      else { extrasE += x.valor; somaMapa(porExtra, x.id, x.nome, x.valor); somaMapa(porServico, x.id, x.nome, x.valor); }
    }
    extras += extrasE; produtos += produtosE;
    if (receber(f) > 1) divididos += 1;
    if (f.gorjeta) { gorjetas += f.gorjeta; gorjetasQtd += 1; }
    if (f.cortesia) { cortesias += 1; cortesiasValor += f.desconto || 0; }
    const c = e.canal || e.origem;
    if (c in porCanal) porCanal[c] += 1;
    porDia.set(e.dia, (porDia.get(e.dia) || 0) + f.total);
    pico[diaSemana(e.dia)][Math.floor(e.inicio / 60)] += 1;
    if (b) {
      b.total += f.total; b.atendimentos += 1; b.minutos += e.fim - e.inicio;
      b.servicosLiq += Math.max(0, f.valor + extrasE - (f.desconto || 0)); // base da comissão dos serviços
      b.produtos += produtosE;
      b.gorjeta += f.gorjeta || 0;
    }
  }
  for (const v of vd) {
    for (const i of v.itens) { produtos += i.valor * i.qtd; somaMapa(porProduto, i.id, i.nome, i.valor * i.qtd, i.qtd); }
    receber(v);
    porDia.set(v.dia, (porDia.get(v.dia) || 0) + v.total);
    // Venda de balcão da recepção (sem barbeiro) vira a linha "Recepção/balcão", para a soma por barbeiro bater com o total
    if (!v.barbeiro && !porBarbeiro.has('recepcao')) porBarbeiro.set('recepcao', { id: 'recepcao', nome: 'Recepção/balcão', recepcao: true, total: 0, atendimentos: 0, minutos: 0, servicosLiq: 0, produtos: 0, gorjeta: 0, comissao: 0, agendado: 0 });
    const b = porBarbeiro.get(v.barbeiro || 'recepcao');
    if (b) { b.total += v.total; b.produtos += v.total; }
  }
  for (const e of agendados) {
    const b = porBarbeiro.get(e.barbeiro);
    if (b) b.agendado += e.preco;
  }

  // Comissão (regra de exemplo em catalogo.js): % dos serviços + % dos produtos
  let comissao = 0;
  for (const b of porBarbeiro.values()) {
    if (b.recepcao) continue; // a recepção não tem comissão
    const r = comissaoDe(b.id);
    b.comissao = Math.round((b.servicosLiq * r.servicos + b.produtos * r.produtos) * 100) / 100;
    comissao += b.comissao;
  }

  // Ocupação: minutos atendidos ÷ minutos possíveis (até agora, para hoje)
  const diasAteHoje = diasEntre(de, ate < agora.dia ? ate : agora.dia);
  const possivel = (d) => minutosDisponiveis(d, d === agora.dia ? agora.min : Infinity);
  const minutosCasa = diasAteHoje.reduce((t, d) => t + possivel(d), 0);
  for (const b of porBarbeiro.values()) b.ocupacao = minutosCasa && !b.recepcao ? b.minutos / minutosCasa : 0;

  const total = servicos + extras + produtos - descontos;
  taxas = Math.round(taxas * 100) / 100;
  const n = atendidos.length;
  const extrasQtd = [...porExtra.values()].reduce((t, x) => t + x.qtd, 0);
  const ordenar = (m) => [...m.entries()].map(([id, x]) => ({ id, ...x })).sort((a, b) => b.qtd - a.qtd || b.valor - a.valor);

  // Agendado (previsto) por dia, para o gráfico: só dias de hoje em diante
  const agendadoPorDia = new Map();
  for (const e of agendados) agendadoPorDia.set(e.dia, (agendadoPorDia.get(e.dia) || 0) + e.preco);

  return {
    total, servicos, extras, produtos, descontos,
    taxas, liquido: total - taxas, gorjetas, gorjetasQtd, comissao, cortesias, cortesiasValor, divididos,
    atendimentos: n,
    ticket: n ? (servicos + extras - descontos) / n : 0,
    faltas, cancelados, canceladosTarde,
    taxaFaltas: n + faltas ? faltas / (n + faltas) : 0,
    aFechar: aFechar.length,
    aFecharValor: aFechar.reduce((t, e) => t + e.preco, 0),
    agendado: agendados.reduce((t, e) => t + e.preco, 0),
    agendadoQtd: agendados.length,
    porDia: [...porDia.entries()].map(([dia, valor]) => ({ dia, valor })),
    agendadoPorDia,
    porBarbeiro: [...porBarbeiro.values()].sort((a, b) => b.total - a.total),
    servicosTop: ordenar(porServico),
    extrasTop: ordenar(porExtra),
    extrasQtd,
    produtosTop: ordenar(porProduto),
    porPagamento,
    porCanal,
    pico,
  };
}

/** Variação percentual (null quando não há base de comparação). */
export const variacao = (atual, anterior) => (anterior ? (atual - anterior) / anterior : null);

/**
 * Meta do mês: quanto já foi feito, quanto está agendado e quanto falta preencher.
 * @param realizado  faturamento bruto do mês até agora
 * @param agendado   horários ainda confirmados até o fim do mês
 */
export function progressoMeta({ meta, realizado, agendado, hoje, fimMes }) {
  const projecao = realizado + agendado;
  const falta = Math.max(0, meta - projecao);
  const diasAbertos = diasEntre(hoje, fimMes).filter((d) => expediente(d)).length;
  const pctReal = meta ? Math.min(1, realizado / meta) : 0;
  return {
    meta, realizado, agendado, projecao, falta,
    faltaReal: Math.max(0, meta - realizado),
    diasAbertos,
    porDia: diasAbertos ? falta / diasAbertos : 0, // quanto ainda precisa entrar na agenda, por dia aberto
    pctReal,
    pctAgendado: meta ? Math.min(1 - pctReal, agendado / meta) : 0,
    batida: realizado >= meta,
    previstaBatida: projecao >= meta,
  };
}

/**
 * Previsão de movimento: média das últimas semanas, por dia da semana e hora.
 * Serve para planejar escala e folgas. Olha só atendimentos fechados e dias em que a casa abriu.
 * @param eventos  reservas das últimas semanas + agenda dos próximos dias
 */
export function previsaoMovimento({ eventos, hoje, semanas = 6, dias = 7, quem = null }) {
  const ev = eventos.filter((e) => !quem || e.barbeiro === quem);
  const ini = somaDias(hoje, -7 * semanas);
  const abertos = Array(7).fill(0); // quantas vezes a casa abriu em cada dia da semana
  for (const d of diasEntre(ini, somaDias(hoje, -1))) if (expediente(d)) abertos[diaSemana(d)] += 1;
  const qtd = Array(7).fill(0), valor = Array(7).fill(0);
  const horas = Array.from({ length: 7 }, () => Array(24).fill(0));
  for (const e of ev) {
    if (e.status !== 'atendido' || e.dia < ini || e.dia >= hoje) continue;
    const w = diaSemana(e.dia);
    qtd[w] += 1;
    valor[w] += e.fechamento?.total ?? e.preco;
    horas[w][Math.floor(e.inicio / 60)] += 1;
  }
  const lista = diasEntre(hoje, somaDias(hoje, dias - 1)).map((dia) => {
    const w = diaSemana(dia);
    const aberto = !!expediente(dia) && abertos[w] > 0;
    return {
      dia, dow: w, aberto,
      esperados: aberto ? qtd[w] / abertos[w] : 0,
      esperadoValor: aberto ? valor[w] / abertos[w] : 0,
      marcados: ev.filter((e) => e.dia === dia && (e.status === 'confirmado' || e.status === 'atendido')).length,
    };
  });
  const abertosLista = lista.filter((x) => x.aberto);
  const mediaGeral = abertosLista.length ? abertosLista.reduce((t, x) => t + x.esperados, 0) / abertosLista.length : 0;
  for (const x of lista) x.nivel = !x.aberto ? 'fechado' : mediaGeral === 0 ? 'sem-dados' : x.esperados >= mediaGeral * 1.15 ? 'forte' : x.esperados <= mediaGeral * 0.85 ? 'fraco' : 'normal';
  return { dias: lista, mediaGeral, semanas, mediaHora: horas.map((linha, w) => linha.map((v) => (abertos[w] ? v / abertos[w] : 0))) };
}

/**
 * Linhas do livro-caixa — vira CSV na demo e linhas da planilha no real.
 * REGRA: a soma da coluna "valor" das linhas de serviço, extra, produto e desconto é EXATAMENTE o faturamento bruto.
 * As linhas "pagamento" levam o recebido por forma (a soma também fecha no bruto) e a taxa da maquininha.
 * A "gorjeta" tem coluna própria e nunca entra no valor. Pagamento dividido = uma linha de pagamento por forma.
 */
export function linhasLivroCaixa({ eventos, vendas, de, ate, quem = null }) {
  const linhas = [];
  const dentro = (d) => d >= de && d <= ate;
  const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const nomeB = (id) => acharBarbeiro(id)?.nome || '';
  const vazia = { qtd: 1, valor: 0, recebido: 0, forma: '', taxa: 0, gorjeta: 0 };
  const pagamentos = (base, obj) =>
    pagamentosDe(obj).map((p) => ({ ...base, ...vazia, tipo: 'pagamento', item: 'Pagamento', qtd: 0, recebido: p.valor, forma: p.forma, taxa: taxaPag(p) }));
  for (const e of eventos) {
    if (!dentro(e.dia) || (quem && e.barbeiro !== quem)) continue;
    const base = { data: e.dia, hora: hhmm(e.inicio), codigo: e.codigo || e.id, barbeiro: nomeB(e.barbeiro), cliente: e.cliente?.nome || '', status: e.status, origem: e.canal || e.origem };
    if (e.status !== 'atendido') {
      const status = e.status === 'cancelado' && e.tardio ? 'cancelado-tarde' : e.status;
      linhas.push({ ...base, ...vazia, status, qtd: 0, tipo: 'servico', item: servico(e.servicoId)?.nome }); // não atendido: não vendeu nada (qtd 0)
      continue;
    }
    const f = e.fechamento || { servicoId: e.servicoId, valor: e.preco, extras: [], desconto: 0, pagamento: 'pix', total: e.preco };
    const bf = { ...base, por: f.por || '', em: f.fechadoEm || '' }; // quem registrou o fechamento e quando (se a demo souber)
    linhas.push({ ...bf, ...vazia, tipo: 'servico', item: servico(f.servicoId)?.nome, valor: f.valor });
    for (const x of f.extras || []) linhas.push({ ...bf, ...vazia, tipo: x.tipo, item: x.nome, valor: x.valor });
    if (f.desconto) linhas.push({ ...bf, ...vazia, tipo: 'desconto', item: f.cortesia ? 'Cortesia de fidelidade' : 'Desconto', valor: -f.desconto });
    linhas.push(...pagamentos(bf, f)); // cortesia total (R$ 0): nenhuma linha de pagamento
    if (f.gorjeta) linhas.push({ ...bf, ...vazia, tipo: 'gorjeta', item: 'Gorjeta (fora do faturamento)', qtd: 0, gorjeta: f.gorjeta });
  }
  for (const v of vendas) {
    if (!dentro(v.dia) || (quem && v.barbeiro !== quem)) continue;
    const base = { data: v.dia, hora: hhmm(v.hora), codigo: v.id, barbeiro: nomeB(v.barbeiro), cliente: '', status: 'atendido', origem: 'balcao', por: v.por || '', em: v.criadoEm || '' };
    for (const i of v.itens) linhas.push({ ...base, ...vazia, tipo: 'produto', item: i.nome, qtd: i.qtd, valor: i.valor * i.qtd });
    linhas.push(...pagamentos(base, v));
  }
  return linhas.sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
}
