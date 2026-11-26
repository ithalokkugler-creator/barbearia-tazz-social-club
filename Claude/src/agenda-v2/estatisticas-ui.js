// =====================================================================
//  ABA ESTATÍSTICAS — recepção/dono vê a casa toda; barbeiro vê só as dele.
//  Gráficos em HTML/CSS (uma cor só: âmbar), com dica ao passar o dedo/mouse
//  e tabela para quem prefere números.
//
//  Organização (para não virar uma parede):
//    no topo (sempre):  período e os 4 números principais
//    chips de seção logo abaixo dos números:
//    Resumo:            alertas (a fechar, agendado, cancelamentos…), meta do mês, faturamento por dia,
//                       por barbeiro, serviços, extras
//    Dinheiro:          comissão, gorjetas, formas de pagamento e taxa (líquido), produtos, exportar (só a recepção)
//    Movimento:         previsão dos próximos 7 dias, horários de pico, de onde vêm os clientes
//
//  Dinheiro: inteiro por extenso ("R$ 35.561"); centavos só onde importam (taxa e líquido).
// =====================================================================
import { api } from './api-demo.js';
import { barbeiro, nomePagamento, comissaoDe, METAS, TAXAS } from './catalogo.js';
import { periodo, calcularEstatisticas, variacao, linhasLivroCaixa, progressoMeta, previsaoMovimento } from './estatisticas.js';
import { HORARIO } from '../data/site.js';
import { paraMin, FUSO } from './regras.js';
import { esc, agora, dinheiro, dinheiroCent, semanaCurta, diaMes, rotuloDiaLongo, rotuloDia, avisar, somaDias, plural, rolarPara, trocarHtml } from './util.js';
import { nomeMes } from './rotinas.js';

const PERIODOS = [
  { id: 'hoje', nome: 'Hoje' },
  { id: '7d', nome: '7 dias' },
  { id: 'mes', nome: 'Este mês' },
  { id: 'mes-passado', nome: 'Mês passado' },
];
const SECOES = [
  { id: 'resumo', nome: 'Resumo' },
  { id: 'dinheiro', nome: 'Dinheiro' },
  { id: 'movimento', nome: 'Movimento' },
];
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const HORAS_PICO = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
const DIAS_PICO = [1, 2, 3, 4, 5, 6];
const pct = (x) => `${Math.round(x * 100)}%`;
const pctRegra = (x) => `${Math.round(x * 100)}%`;
const num1 = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const reais = (v) => dinheiro(Math.round(v)); // formato único: inteiro por extenso
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const chip = (attr, id, nome, ativo) => `<button type="button" class="chip" data-${attr}="${id}" aria-pressed="${ativo}">${nome}</button>`;

export function criarEstatisticas(raiz, { quem, irParaAgenda, irParaFerramentas }) {
  const st = { periodo: 'mes', secao: 'resumo', picoModo: 'total', quem, dados: null };
  let pedido = 0;

  async function carregar() {
    const meu = ++pedido;
    raiz.setAttribute('aria-busy', 'true');
    if (!st.dados) raiz.innerHTML = `<div class="carregando" aria-label="Calculando">${'<span></span>'.repeat(8)}</div>`;
    const a = agora();
    const p = periodo(st.periodo, a.dia);
    const mesP = periodo('mes', a.dia);
    const passado = st.periodo === 'mes-passado';
    const quemFiltro = st.quem === 'recepcao' ? null : st.quem;
    // O perfil vai junto: quem filtra é a api (na ponte real, pela senha), nunca a tela
    const [atual, ant, mesDados, janela, estoque] = await Promise.all([
      api.lancamentos({ de: p.de, ate: p.fimAgenda, quem: st.quem }),
      api.lancamentos({ de: p.anterior.de, ate: p.anterior.ate, quem: st.quem }),
      st.periodo === 'mes' || passado ? null : api.lancamentos({ de: mesP.de, ate: mesP.fimAgenda, quem: st.quem }), // a meta é do mês atual
      api.lancamentos({ de: somaDias(a.dia, -42), ate: somaDias(a.dia, 6), quem: st.quem }), // base da previsão (6 semanas)
      api.estoque(),
    ]);
    if (meu !== pedido) return;
    const e = calcularEstatisticas({ ...atual, de: p.de, ate: p.ate, quem: quemFiltro, agora: a });
    const corte = passado ? null : { dia: p.anterior.ate, min: a.min };
    const anterior = calcularEstatisticas({ ...ant, de: p.anterior.de, ate: p.anterior.ate, quem: quemFiltro, agora: a, corte });

    // Meta: no "Mês passado", o resultado final daquele mês contra a meta; nos outros, a meta do mês atual
    let meta;
    if (passado) {
      const fim = somaDias(p.ate, 1);
      meta = {
        passado: true, mesDe: p.de,
        casa: progressoMeta({ meta: METAS.casa, realizado: e.total, agendado: 0, hoje: fim, fimMes: p.ate }),
        barbeiros: e.porBarbeiro.filter((b) => !b.recepcao).map((b) => ({ id: b.id, nome: b.nome, ...progressoMeta({ meta: METAS.barbeiros[b.id] || 0, realizado: b.total, agendado: 0, hoje: fim, fimMes: p.ate }) })),
      };
    } else {
      const mes = calcularEstatisticas({ ...(mesDados || atual), de: mesP.de, ate: a.dia, quem: null, agora: a });
      meta = {
        mesDe: mesP.de,
        casa: progressoMeta({ meta: METAS.casa, realizado: mes.total, agendado: mes.agendado, hoje: a.dia, fimMes: mesP.fimAgenda }),
        barbeiros: mes.porBarbeiro.filter((b) => !b.recepcao).map((b) => ({ id: b.id, nome: b.nome, ...progressoMeta({ meta: METAS.barbeiros[b.id] || 0, realizado: b.total, agendado: b.agendado, hoje: a.dia, fimMes: mesP.fimAgenda }) })),
      };
    }
    const previsao = previsaoMovimento({ eventos: janela.eventos, hoje: a.dia, quem: quemFiltro });
    st.dados = { p, e, anterior, atual, quemFiltro, meta, previsao, estoque };
    render();
    raiz.removeAttribute('aria-busy');
  }

  function render() {
    const { p, e, anterior, meta, estoque } = st.dados;
    const casa = st.quem === 'recepcao';
    const baixos = estoque.filter((x) => x.baixo);
    const eu = e.porBarbeiro.find((b) => b.id === st.quem);
    const euAnt = anterior.porBarbeiro.find((b) => b.id === st.quem);
    const cancel = e.cancelados + e.canceladosTarde;
    const terceiro = casa
      ? kpi('Ticket médio', reais(e.ticket), variacao(e.ticket, anterior.ticket), true, 'por atendimento, sem produtos')
      : kpi('Sua comissão', reais(eu?.comissao || 0), variacao(eu?.comissao || 0, euAnt?.comissao || 0), true, 'regra de exemplo · sem gorjeta');
    trocarHtml(raiz, `
      <div class="est-filtros">
        <div class="chips" role="group" aria-label="Período">${PERIODOS.map((x) => chip('periodo', x.id, x.nome, x.id === st.periodo)).join('')}</div>
        <p class="est-escopo">${casa ? 'Casa toda · as 4 cadeiras' : `Só os números do ${esc(barbeiro(st.quem).nome)}`} · comparado com ${esc(p.comparado)}</p>
      </div>

      <div class="est-kpis">
        ${kpi('Faturamento', reais(e.total), variacao(e.total, anterior.total), true, `serviços ${reais(e.servicos)} · extras ${reais(e.extras)} · produtos ${reais(e.produtos)}${e.descontos ? ` − descontos ${reais(e.descontos)}` : ''}`)}
        ${kpi('Atendimentos', String(e.atendimentos), variacao(e.atendimentos, anterior.atendimentos), true, `${e.extrasQtd} com extra na cadeira`)}
        ${terceiro}
        ${kpi('Faltas', pct(e.taxaFaltas), anterior.taxaFaltas ? (e.taxaFaltas - anterior.taxaFaltas) : null, false, `${plural(e.faltas, 'falta', 'faltas')} · ${plural(cancel, 'cancelamento', 'cancelamentos')}`, true)}
      </div>

      <div class="chips est-secoes" role="group" aria-label="Seção das estatísticas">${SECOES.map((x) => chip('secao', x.id, x.nome, x.id === st.secao)).join('')}</div>

      ${st.secao === 'resumo' ? secaoResumo(e, p, casa, meta) : st.secao === 'dinheiro' ? secaoDinheiro(e, casa, eu, baixos) : secaoMovimento(e)}

      <p class="eq-nota"><strong>Na versão real:</strong> os números vêm da planilha “Livro-caixa” no Google da Tazz, alimentada a cada atendimento fechado. Nenhum banco de dados é necessário. ${casa ? '' : 'Cada barbeiro, com a senha dele, só vê os próprios números.'}</p>`);
    ligarDicas();
    ligarPico();
  }

  // ---------- Seções ----------
  function miniCartoes(e, p, casa) {
    const cancel = e.cancelados + e.canceladosTarde;
    return `<div class="est-mini">
        ${e.aFechar ? `<button type="button" class="est-alerta" data-ir-agenda><strong>${e.aFechar} a fechar</strong><span>${reais(e.aFecharValor)} ainda não lançados · ver na agenda →</span></button>` : `<div class="est-ok"><strong>Tudo fechado</strong><span>nenhum atendimento pendente</span></div>`}
        ${p.fimAgenda > agora().dia || st.periodo === 'hoje' ? `<div><strong>${reais(e.agendado)}</strong><span>${plural(e.agendadoQtd, 'horário ainda agendado', 'horários ainda agendados')}${st.periodo === 'mes' ? ' até o fim do mês' : ''}</span></div>` : ''}
        ${casa ? `<div><strong>${dinheiroCent(e.liquido)}</strong><span>líquido · já sem a taxa da maquininha (${dinheiroCent(e.taxas)})</span></div>` : ''}
        <div><strong>${cancel}</strong><span>${cancel === 1 ? 'cancelamento' : 'cancelamentos'} · ${e.canceladosTarde} em cima da hora (menos de 2 h)</span></div>
        <div><strong>${reais(e.descontos)}</strong><span>em descontos${e.cortesias ? ` · ${plural(e.cortesias, 'cortesia', 'cortesias')} de fidelidade` : ''}</span></div>
      </div>`;
  }

  function secaoResumo(e, p, casa, meta) {
    return `
      ${miniCartoes(e, p, casa)}

      ${cartaoMeta(meta, casa)}

      <section class="est-card est-card--largo">
        <header><h3>Faturamento por dia</h3>${legendaDias(e)}</header>
        ${graficoDias(e, p)}
        <details class="est-tabela"><summary>Ver em tabela</summary>${tabelaDias(e)}</details>
      </section>

      ${casa ? `<section class="est-card est-card--largo"><header><h3>Por barbeiro</h3><p>faturamento · atendimentos · ocupação da cadeira. A linha “Recepção/balcão” é a venda de balcão sem barbeiro: a soma das linhas é o faturamento</p></header>${barrasBarbeiros(e)}</section>` : ''}

      <section class="est-card">
        <header><h3>Serviços mais vendidos</h3><p>inclui os extras pedidos na cadeira</p></header>
        ${ranking(e.servicosTop.slice(0, 8))}
      </section>

      <section class="est-card">
        <header><h3>Extras na cadeira</h3><p>o que o cliente pede a mais na hora</p></header>
        <div class="est-destaque"><strong>${e.extrasQtd}</strong><span>${e.extrasQtd === 1 ? 'extra' : 'extras'} · ${reais(e.extras)}${e.atendimentos ? ` · ${pct(e.extrasQtd / e.atendimentos)} dos atendimentos` : ''}</span></div>
        ${ranking(e.extrasTop.slice(0, 5), 'Nenhum extra no período.')}
      </section>`;
  }

  function secaoDinheiro(e, casa, eu, baixos) {
    const taxasTxt = Object.entries(TAXAS).filter(([, v]) => v > 0).map(([k, v]) => `${nomePagamento(k).toLowerCase()} ${pct(v)}`).join(', ') || 'nenhuma';
    return `
      ${casa ? cartaoComissaoCasa(e) : cartaoComissaoBarbeiro(eu)}

      <section class="est-card">
        <header><h3>Gorjetas</h3><p>ficam com o barbeiro · fora do faturamento da casa</p></header>
        <div class="est-destaque"><strong>${reais(e.gorjetas)}</strong><span>${plural(e.gorjetasQtd, 'gorjeta', 'gorjetas')}${e.atendimentos ? ` · ${pct(e.gorjetasQtd / e.atendimentos)} dos atendimentos` : ''}</span></div>
        ${casa ? barrasSimples(e.porBarbeiro.filter((b) => !b.recepcao).map((b) => [b.nome, b.gorjeta]), (v) => reais(v)) : ''}
      </section>

      <section class="est-card">
        <header><h3>Formas de pagamento</h3><p>valor recebido, contando o pagamento dividido</p></header>
        ${barrasSimples(Object.entries(e.porPagamento).map(([k, v]) => [nomePagamento(k), v]), (v) => reais(v))}
        ${casa ? `<dl class="est-contas">
          <div><dt>Faturamento</dt><dd>${reais(e.total)}</dd></div>
          <div><dt>Taxa da maquininha <em>exemplo: ${esc(taxasTxt)}</em></dt><dd>−&nbsp;${dinheiroCent(e.taxas)}</dd></div>
          <div class="est-contas__total"><dt>Líquido (depois da taxa)</dt><dd>${dinheiroCent(e.liquido)}</dd></div>
        </dl>` : ''}
        <p class="est-nota">${plural(e.divididos, 'atendimento com pagamento dividido', 'atendimentos com pagamento dividido')} no período.</p>
      </section>

      <section class="est-card est-card--largo">
        <header><h3>Produtos</h3><p>balcão e bar · ${reais(e.produtos)}</p></header>
        ${baixos.length ? `<button type="button" class="est-aviso" data-ir-ferramentas><strong>Estoque baixo</strong><span>${baixos.map((x) => `${esc(x.nome)} (${x.qtd})`).join(' · ')} · ver estoque →</span></button>` : ''}
        ${ranking(e.produtosTop.slice(0, 6), 'Nenhum produto vendido no período.')}
      </section>

      ${casa ? `<section class="est-card est-card--largo est-exportar">
        <div><h3>Livro-caixa do período</h3><p>Uma linha por item (serviço, extra, produto, desconto), mais uma linha por forma de pagamento (com a taxa) e uma por gorjeta. A soma da coluna “Valor” é o faturamento; a gorjeta tem coluna própria e fica de fora. Abre no Excel e no Google Planilhas. No sistema real, isto é a própria planilha da Tazz.</p></div>
        <button type="button" class="botao botao--papel" data-exportar>Exportar planilha (.csv)</button>
      </section>` : ''}`;
  }

  function secaoMovimento(e) {
    const { previsao } = st.dados;
    const casa = st.quem === 'recepcao';
    const media = st.picoModo === 'media';
    const pico = media ? previsao.mediaHora : e.pico;
    return `
      <section class="est-card est-card--largo">
        <header><h3>Previsão dos próximos 7 dias</h3><p>média das últimas ${previsao.semanas} semanas, no mesmo dia da semana · ajuda a decidir escala e folgas${casa ? '' : ' (só os seus atendimentos)'}</p></header>
        ${graficoPrevisao(previsao)}
        <details class="est-tabela"><summary>Ver em tabela</summary>${tabelaPrevisao(previsao)}</details>
      </section>

      <section class="est-card est-card--largo">
        <header><h3>Horários de pico</h3><p>${media ? 'média de atendimentos por semana, por dia e hora (a base da previsão)' : 'atendimentos do período, por dia da semana e hora'} · ajuda a decidir escala, folgas e promoções</p></header>
        <div class="chips est-modo" role="group" aria-label="O que mostrar no mapa">
          ${chip('pico', 'total', 'Total do período', !media)}${chip('pico', 'media', 'Média por semana', media)}
        </div>
        ${mapaPico(pico, media)}
        <details class="est-tabela"><summary>Ver em tabela</summary>${tabelaPico(pico, media)}</details>
      </section>

      <section class="est-card est-card--largo">
        <header><h3>De onde vêm os clientes</h3><p>atendimentos por canal</p></header>
        ${barrasSimples([['Site', e.porCanal.site], ['WhatsApp', e.porCanal.recepcao], ['Balcão', e.porCanal.balcao]], (v) => `${v}`)}
      </section>`;
  }

  // ---------- Peças ----------
  function kpi(rotulo, valor, delta, sobeBom, detalhe, emPontos = false) {
    let d = '';
    if (delta !== null && delta !== undefined && Number.isFinite(delta)) {
      const bom = delta === 0 ? null : (delta > 0) === sobeBom;
      const txt = emPontos ? `${delta > 0 ? '+' : ''}${(delta * 100).toFixed(1).replace('.', ',')} p.p.` : `${delta > 0 ? '+' : ''}${Math.round(delta * 100)}%`;
      // Vermelho só quando a piora passa de 5%; abaixo disso é ruído e fica neutro
      const classe = bom === true ? 'is-bom' : bom === false && Math.abs(delta) >= 0.05 ? 'is-ruim' : '';
      d = `<span class="kpi__delta ${classe}"><span aria-hidden="true">${delta > 0 ? '▲' : delta < 0 ? '▼' : '='}</span> ${txt}</span>`;
    }
    return `<div class="kpi"><span class="kpi__rot">${rotulo}</span><strong class="kpi__valor">${valor}</strong>${d}<span class="kpi__det">${detalhe}</span></div>`;
  }

  // Meta do mês: realizado (cheio), agendado (claro) e quanto falta. No "Mês passado": o resultado final contra a meta.
  function cartaoMeta(meta, casa) {
    const m = casa ? meta.casa : meta.barbeiros.find((x) => x.id === st.quem);
    if (!m || !m.meta) return '';
    const mes = nomeMes(meta.mesDe);
    const passado = !!meta.passado;
    const bateu = m.realizado >= m.meta;
    const texto = passado
      ? bateu
        ? `Meta batida: o mês fechou ${reais(m.realizado - m.meta)} acima da meta.`
        : `O mês fechou ${reais(m.realizado)}, faltaram ${reais(m.meta - m.realizado)} para a meta.`
      : m.batida
        ? `Meta batida! Já passou ${reais(m.realizado - m.meta)} da meta.`
        : m.previstaBatida
          ? `Com o que já está agendado, a meta é batida. Faltam ${reais(m.faltaReal)} para entrar até o fim do mês.`
          : `Faltam ${reais(m.falta)} para bater a meta, além do que já está agendado${m.diasAbertos ? `: cerca de ${reais(m.porDia)} por dia aberto (restam ${plural(m.diasAbertos, 'dia', 'dias')})` : ''}.`;
    const legenda = passado
      ? `<p class="legenda"><span><i class="leg leg--real"></i>Faturamento do mês ${reais(m.realizado)}</span></p>`
      : `<p class="legenda"><span><i class="leg leg--real"></i>Realizado ${reais(m.realizado)}</span><span><i class="leg leg--agenda"></i>Agendado ${reais(m.agendado)}</span></p>`;
    return `<section class="est-card est-card--largo meta" aria-label="Meta de ${esc(mes)}">
      <header><h3>Meta de ${esc(mes)}</h3><p>${passado ? 'resultado final do mês passado' : 'mês atual, vale para qualquer período acima'} · meta de exemplo, a Tazz define · sem gorjeta</p></header>
      <div class="meta__topo"><strong>${reais(m.realizado)}</strong><span>de ${reais(m.meta)} · ${passado ? `bateu ${pct(m.realizado / m.meta)} da meta` : `${pct(m.realizado / m.meta)} da meta`}</span></div>
      ${barraMeta(m, casa ? 'da casa' : `do ${barbeiro(st.quem).nome}`, false, passado)}
      ${legenda}
      <p class="meta__texto">${texto}</p>
      ${casa ? `<div class="meta__equipe">${meta.barbeiros.filter((b) => b.meta).map((b) => `<div class="meta__linha"><span>${esc(b.nome)}</span>${barraMeta(b, esc(b.nome), true, passado)}<em>${pct(b.realizado / b.meta)} de ${reais(b.meta)}</em></div>`).join('')}</div>
      <details class="est-tabela"><summary>Ver em tabela</summary><table><thead><tr><th>Barbeiro</th><th>Realizado</th>${passado ? '' : '<th>Agendado</th>'}<th>Meta</th></tr></thead><tbody>${meta.barbeiros
        .filter((b) => b.meta).map((b) => `<tr><td>${esc(b.nome)}</td><td>${reais(b.realizado)}</td>${passado ? '' : `<td>${reais(b.agendado)}</td>`}<td>${reais(b.meta)}</td></tr>`).join('')}</tbody></table></details>` : ''}
    </section>`;
  }
  function barraMeta(m, de, fina = false, passado = false) {
    const dica = `Meta ${de}: ${reais(m.realizado)} ${passado ? 'no mês' : 'realizado'} (${pct(m.realizado / m.meta)})${passado ? '' : ` · ${reais(m.agendado)} agendado`} · meta ${reais(m.meta)}`;
    return `<div class="meta__barra ${fina ? 'meta__barra--fina' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="${m.meta}" aria-valuenow="${Math.round(m.realizado)}" aria-label="${esc(dica)}" tabindex="0" data-dica="${esc(dica)}">
      <i class="meta__real" style="--v:${m.pctReal}"></i><i class="meta__agenda" style="--v:${m.pctAgendado}"></i></div>`;
  }

  // Comissão: regra de exemplo (a Tazz define)
  function textoRegra(id) {
    const r = comissaoDe(id);
    return `${pctRegra(r.servicos)} dos serviços e extras (depois do desconto) + ${pctRegra(r.produtos)} dos produtos`;
  }
  function cartaoComissaoCasa(e) {
    const lista = e.porBarbeiro.filter((b) => !b.recepcao).sort((a, b) => b.comissao - a.comissao);
    const max = Math.max(1, ...lista.map((b) => b.comissao));
    return `<section class="est-card est-card--largo">
      <header><h3>Comissão por barbeiro</h3><p>${reais(e.comissao)} no período · regra de exemplo: ${esc(textoRegra(lista[0]?.id))}. A Tazz define a regra real. Gorjeta não entra.</p></header>
      <div class="barras">${lista.map((b) => `<div class="barra-l" tabindex="0" data-dica="${esc(`${b.nome}: comissão ${reais(b.comissao)} · serviços ${reais(b.servicosLiq)} · produtos ${reais(b.produtos)}`)}">
        <span class="barra-l__nome">${esc(b.nome)}</span>
        <span class="barra-l__trilho"><span class="barra-l__fill" style="--v:${b.comissao / max}"></span></span>
        <strong class="barra-l__valor">${reais(b.comissao)}</strong>
        <span class="barra-l__det">sobre ${reais(b.servicosLiq)} em serviços e ${reais(b.produtos)} em produtos</span></div>`).join('')}</div>
      <details class="est-tabela"><summary>Ver em tabela</summary><table><thead><tr><th>Barbeiro</th><th>Serviços</th><th>Produtos</th><th>Comissão</th></tr></thead><tbody>${lista
        .map((b) => `<tr><td>${esc(b.nome)}</td><td>${reais(b.servicosLiq)}</td><td>${reais(b.produtos)}</td><td>${reais(b.comissao)}</td></tr>`).join('')}</tbody></table></details>
    </section>`;
  }
  function cartaoComissaoBarbeiro(b) {
    if (!b) return '';
    const r = comissaoDe(b.id);
    return `<section class="est-card est-card--largo">
      <header><h3>Sua comissão</h3><p>regra de exemplo: ${esc(textoRegra(b.id))}. A Tazz define a regra real.</p></header>
      <div class="est-destaque"><strong>${reais(b.comissao)}</strong><span>no período · gorjetas à parte: ${reais(b.gorjeta)}</span></div>
      <dl class="est-contas">
        <div><dt>Serviços e extras, depois do desconto <em>${pctRegra(r.servicos)}</em></dt><dd>${reais(b.servicosLiq)} → ${reais(b.servicosLiq * r.servicos)}</dd></div>
        <div><dt>Produtos vendidos <em>${pctRegra(r.produtos)}</em></dt><dd>${reais(b.produtos)} → ${reais(b.produtos * r.produtos)}</dd></div>
      </dl>
    </section>`;
  }

  function legendaDias(e) {
    const temAgenda = e.agendadoPorDia.size > 0;
    return `<p class="legenda"><span><i class="leg leg--real"></i>Realizado</span>${temAgenda ? '<span><i class="leg leg--agenda"></i>Agendado</span>' : ''}</p>`;
  }

  function graficoDias(e, p) {
    const dias = [];
    for (let d = p.de; d <= p.fimAgenda; ) {
      dias.push(d);
      const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); d = x.toISOString().slice(0, 10);
    }
    const real = new Map(e.porDia.map((x) => [x.dia, x.valor]));
    const linhas = dias.map((d) => ({ d, r: real.get(d) || 0, a: e.agendadoPorDia.get(d) || 0 }));
    const max = Math.max(1, ...linhas.map((x) => x.r + x.a));
    const passo = escalaLimpa(max);
    const topo = passo * Math.ceil(max / passo);
    const ticks = [0, topo / 2, topo];
    const hoje = agora().dia;
    const cada = dias.length > 20 ? 5 : dias.length > 8 ? 2 : 1;
    return `<div class="col-graf" style="--n:${dias.length}">
      <div class="col-graf__eixo">${ticks.map((t) => `<span style="--y:${t / topo}">${reais(t)}</span>`).reverse().join('')}</div>
      <div class="col-graf__area">
        ${ticks.map((t) => `<i class="col-graf__grade" style="--y:${t / topo}"></i>`).join('')}
        ${linhas.map((x, i) => {
          const fechado = !expedienteAberto(x.d);
          const dica = `${cap(rotuloDiaLongo(x.d))}${fechado ? ' · fechado' : ''} · ${reais(x.r)} realizado${x.a ? ` · ${reais(x.a)} agendado` : ''}`;
          const rotulo = i % cada === 0 || i === dias.length - 1 ? (dias.length <= 8 ? semanaCurta(x.d) : diaMes(x.d)) : '';
          return `<div class="col" tabindex="0" data-dica="${esc(dica)}" ${x.d === hoje ? 'data-hoje' : ''}>
            <div class="col__pilha">${x.a ? `<span class="col__barra col__barra--agenda" style="--v:${x.a / topo}"></span>` : ''}${x.r ? `<span class="col__barra" style="--v:${x.r / topo}"></span>` : ''}</div>
            <span class="col__rot">${rotulo}</span></div>`;
        }).join('')}
      </div></div>`;
  }

  function tabelaDias(e) {
    const linhas = e.porDia.filter((x) => x.valor > 0 || e.agendadoPorDia.get(x.dia));
    return `<table><thead><tr><th>Dia</th><th>Realizado</th><th>Agendado</th></tr></thead><tbody>${linhas
      .map((x) => `<tr><td>${esc(cap(rotuloDiaLongo(x.dia)))}</td><td>${reais(x.valor)}</td><td>${e.agendadoPorDia.get(x.dia) ? reais(e.agendadoPorDia.get(x.dia)) : '—'}</td></tr>`)
      .join('')}</tbody></table>`;
  }

  // Previsão dos próximos 7 dias. Como nos outros gráficos, a barra CHEIA é o que é certo (já marcado)
  // e o traço no trilho é o que se ESPERA (a média). Nível do dia: texto neutro com símbolo, sem cor própria.
  const NIVEL = { forte: '▲ dia forte', fraco: '▼ dia fraco', normal: 'dia normal', fechado: 'fechado', 'sem-dados': 'sem histórico ainda' };
  function graficoPrevisao(pv) {
    const max = Math.max(1, ...pv.dias.map((x) => Math.max(x.esperados, x.marcados)));
    return `<div class="barras prev">${pv.dias.map((x) => {
      const rot = rotuloDia(x.dia);
      const nome = `${rot === 'hoje' || rot === 'amanhã' ? cap(rot) + ' · ' : ''}${DIAS[x.dow]} ${diaMes(x.dia)}`;
      const esperados = Math.round(x.esperados);
      const dica = x.aberto
        ? `${cap(rotuloDiaLongo(x.dia))}: ${x.marcados} marcados · cerca de ${esperados} atendimentos esperados (${reais(x.esperadoValor)}) · ${NIVEL[x.nivel]}`
        : `${cap(rotuloDiaLongo(x.dia))}: fechado`;
      return `<div class="barra-l prev__dia" tabindex="0" data-dica="${esc(dica)}">
        <span class="barra-l__nome">${esc(nome)}</span>
        <span class="barra-l__trilho prev__trilho"><span class="barra-l__fill" style="--v:${x.marcados / max}"></span>${x.aberto ? `<i class="prev__marca" style="--v:${x.esperados / max}"></i>` : ''}</span>
        <strong class="barra-l__valor">${x.aberto ? `${x.marcados} marcados` : '—'}</strong>
        <span class="barra-l__det">${x.aberto ? `~${esperados} atend. esperados · ${reais(x.esperadoValor)} · ${NIVEL[x.nivel]}` : 'a Tazz não abre'}</span></div>`;
    }).join('')}</div>
    <p class="legenda"><span><i class="leg leg--real"></i>Já marcado</span><span><i class="leg leg--marca"></i>Esperado (média das últimas ${pv.semanas} semanas)</span></p>`;
  }
  function tabelaPrevisao(pv) {
    return `<table><thead><tr><th>Dia</th><th>Marcados</th><th>Esperados</th><th>Valor</th></tr></thead><tbody>${pv.dias
      .map((x) => `<tr><td>${esc(cap(rotuloDiaLongo(x.dia)))}</td><td>${x.aberto ? x.marcados : '—'}</td><td>${x.aberto ? `~${Math.round(x.esperados)}` : 'fechado'}</td><td>${x.aberto ? reais(x.esperadoValor) : '—'}</td></tr>`)
      .join('')}</tbody></table>`;
  }

  function barrasBarbeiros(e) {
    const max = Math.max(1, ...e.porBarbeiro.map((b) => b.total));
    return `<div class="barras">${e.porBarbeiro
      .map((b) => {
        const det = b.recepcao ? 'vendas de balcão sem barbeiro' : `${b.atendimentos} atend. · ocupação ${pct(b.ocupacao)}`;
        return `<div class="barra-l" tabindex="0" data-dica="${esc(`${b.nome}: ${reais(b.total)} · ${det}`)}">
        <span class="barra-l__nome">${esc(b.nome)}</span>
        <span class="barra-l__trilho"><span class="barra-l__fill" style="--v:${b.total / max}"></span></span>
        <strong class="barra-l__valor">${reais(b.total)}</strong>
        <span class="barra-l__det">${esc(det)}</span></div>`;
      })
      .join('')}</div>`;
  }

  function barrasSimples(pares, fmt) {
    const total = pares.reduce((t, [, v]) => t + v, 0);
    const max = Math.max(1, ...pares.map(([, v]) => v));
    return `<div class="barras">${pares
      .map(([nome, v]) => `<div class="barra-l" tabindex="0" data-dica="${esc(`${nome}: ${fmt(v)}${total ? ` (${pct(v / total)})` : ''}`)}">
        <span class="barra-l__nome">${esc(nome)}</span>
        <span class="barra-l__trilho"><span class="barra-l__fill" style="--v:${v / max}"></span></span>
        <strong class="barra-l__valor">${fmt(v)}</strong>
        <span class="barra-l__det">${total ? pct(v / total) : '—'}</span></div>`)
      .join('')}</div>`;
  }

  function ranking(lista, vazio = 'Nada no período.') {
    if (!lista.length) return `<p class="est-vazio">${vazio}</p>`;
    const max = Math.max(...lista.map((x) => x.qtd));
    return `<ol class="ranking">${lista
      .map((x) => `<li><span class="ranking__nome">${esc(x.nome)}</span><span class="ranking__qtd">${x.qtd}×</span><strong>${reais(x.valor)}</strong>
        <span class="ranking__barra" style="--v:${x.qtd / max}" aria-hidden="true"></span></li>`)
      .join('')}</ol>`;
  }

  // Mapa de calor: só a primeira célula aberta entra na ordem do Tab; as setas andam pelas outras.
  const abertoPico = (d, h) => {
    const exp = HORARIO.semana[d];
    return !!exp && h * 60 >= paraMin(exp[0]) && h * 60 < paraMin(exp[1]);
  };
  const fmtPico = (v, media) => (media ? `${num1(v)} por semana` : `${v} ${v === 1 ? 'atendimento' : 'atendimentos'}`);
  function mapaPico(pico, media = false) {
    const max = Math.max(media ? 0.1 : 1, ...DIAS_PICO.flatMap((d) => HORAS_PICO.map((h) => pico[d][h])));
    let primeira = true;
    const grade = `<div class="pico" role="table" aria-label="Atendimentos por dia da semana e hora">
      <div class="pico__linha pico__cab" role="row"><span role="columnheader"><span class="sr-only">Dia</span></span>${HORAS_PICO.map((h) => `<span role="columnheader">${h}h</span>`).join('')}</div>
      ${DIAS_PICO.map((d) => `<div class="pico__linha" role="row"><span class="pico__dia" role="rowheader">${DIAS[d]}</span>${HORAS_PICO
        .map((h) => {
          if (!abertoPico(d, h)) return `<span class="pico__cel is-fechado" role="cell" aria-label="${DIAS[d]} ${h}h fechado"></span>`;
          const v = pico[d][h];
          const tab = primeira ? 0 : -1;
          primeira = false;
          return `<span class="pico__cel" role="cell" tabindex="${tab}" data-d="${d}" data-h="${h}" style="--v:${v / max}" data-dica="${DIAS[d]}, ${h}h · ${fmtPico(v, media)}" aria-label="${DIAS[d]} ${h}h: ${fmtPico(v, media)}"></span>`;
        })
        .join('')}</div>`).join('')}
    </div>`;
    // A legenda fica FORA da tabela (não é uma linha de dados)
    return `${grade}<p class="pico__leg"><span>menos</span><i style="--v:.1"></i><i style="--v:.4"></i><i style="--v:.7"></i><i style="--v:1"></i><span>mais</span><span class="pico__fech"><i class="is-fechado"></i>fechado</span></p>`;
  }
  function tabelaPico(pico, media) {
    return `<div class="est-tabela__rolagem"><table class="est-tabela__pico"><thead><tr><th>Dia</th>${HORAS_PICO.map((h) => `<th>${h}h</th>`).join('')}</tr></thead><tbody>${DIAS_PICO
      .map((d) => `<tr><td>${DIAS[d]}</td>${HORAS_PICO.map((h) => `<td>${abertoPico(d, h) ? (media ? num1(pico[d][h]) : pico[d][h]) : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="est-nota">${media ? 'Média de atendimentos por semana' : 'Atendimentos no período'}, por dia da semana e hora. “—” é fora do expediente.</p>`;
  }
  function ligarPico() {
    raiz.querySelectorAll('.pico').forEach((grade) => grade.addEventListener('keydown', (ev) => {
      const c = ev.target.closest('.pico__cel[data-d]');
      const seta = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[ev.key];
      if (!c || !seta) return;
      ev.preventDefault();
      let d = Number(c.dataset.d), h = Number(c.dataset.h);
      for (let k = 0; k < 20; k++) {
        d += seta[0]; h += seta[1];
        if (d < DIAS_PICO[0] || d > DIAS_PICO[DIAS_PICO.length - 1] || h < HORAS_PICO[0] || h > HORAS_PICO[HORAS_PICO.length - 1]) return;
        const alvo = grade.querySelector(`.pico__cel[data-d="${d}"][data-h="${h}"]`);
        if (alvo) { c.tabIndex = -1; alvo.tabIndex = 0; alvo.focus(); return; }
      }
    }));
  }

  // ---------- Dica (tooltip) única — o texto entra com textContent ----------
  let dica;
  function ligarDicas() {
    dica ||= Object.assign(document.createElement('div'), { className: 'tooltip-dado', role: 'tooltip' });
    if (!dica.isConnected) document.body.append(dica);
    const mostrar = (el, x, y) => {
      dica.textContent = el.dataset.dica;
      dica.classList.add('is-on');
      const r = dica.getBoundingClientRect();
      dica.style.left = `${Math.min(window.innerWidth - r.width - 8, Math.max(8, x - r.width / 2))}px`;
      dica.style.top = `${Math.max(8, y - r.height - 12)}px`;
    };
    raiz.querySelectorAll('[data-dica]').forEach((el) => {
      el.addEventListener('pointermove', (ev) => mostrar(el, ev.clientX, ev.clientY));
      el.addEventListener('pointerleave', () => dica.classList.remove('is-on'));
      el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); mostrar(el, r.left + r.width / 2, r.top); });
      el.addEventListener('blur', () => dica.classList.remove('is-on'));
    });
  }

  // ---------- Exportar CSV (livro-caixa) ----------
  function exportar() {
    if (st.quem !== 'recepcao') return; // a exportação é do dono/recepção (seção 9 da especificação)
    const { p, atual, quemFiltro } = st.dados;
    const linhas = linhasLivroCaixa({ ...atual, de: p.de, ate: p.ate, quem: quemFiltro });
    // Colunas de TEXTO: quem começa com = + - @ (ou tab/enter) ganha um ' na frente, para o Excel não rodar como fórmula.
    // Colunas de número (Qtd, Valor, Recebido, Taxa, Gorjeta) ficam como estão: o "-10,00" do desconto é número de verdade.
    const cab = [['Data', 1], ['Hora', 1], ['Código', 1], ['Barbeiro', 1], ['Cliente', 1], ['Tipo', 1], ['Item', 1], ['Qtd', 0], ['Valor (R$)', 0], ['Recebido (R$)', 0], ['Forma de pagamento', 1], ['Taxa (R$)', 0], ['Gorjeta (R$)', 0], ['Status', 1], ['Origem', 1], ['Registrado por', 1], ['Registrado em', 1]];
    const seguro = (v) => { const t = String(v ?? ''); return /^[=+\-@\t\r]/.test(t) ? `'${t}` : t; };
    const aspas = (t) => `"${String(t).replace(/"/g, '""')}"`;
    const brData = (d) => d.split('-').reverse().join('/');
    const din = (v) => Number(v).toFixed(2).replace('.', ',');
    const opc = (v) => (v ? din(v) : ''); // colunas que ficam em branco quando zero
    const quemRegistrou = (id) => (id === 'recepcao' ? 'Recepção' : id ? barbeiro(id)?.nome || '' : '');
    const quandoRegistrou = (ms) => (ms ? new Date(ms).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: FUSO }) : '');
    const pagto = (id) => (nomePagamento(id) === '—' ? '' : nomePagamento(id));
    const csv = [
      cab.map(([n]) => aspas(n)).join(';'),
      ...linhas.map((l) => [
        brData(l.data), l.hora, l.codigo, l.barbeiro, l.cliente, l.tipo, l.item, l.qtd,
        l.tipo === 'pagamento' || l.tipo === 'gorjeta' ? '' : din(l.valor), opc(l.recebido), pagto(l.forma), opc(l.taxa), opc(l.gorjeta), l.status, l.origem, quemRegistrou(l.por), quandoRegistrou(l.em),
      ].map((v, i) => aspas(cab[i][1] ? seguro(v) : v ?? '')).join(';')),
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `tazz-livro-caixa-${p.de}-a-${p.ate}.csv` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    avisar(`Planilha exportada: ${plural(linhas.length, 'linha', 'linhas')}.`);
  }

  raiz.addEventListener('click', (ev) => {
    const t = ev.target.closest('button');
    if (!t) return;
    if (t.dataset.periodo) { st.periodo = t.dataset.periodo; carregar(); }
    if (t.dataset.secao) {
      st.secao = t.dataset.secao;
      render();
      // As seções começam logo abaixo dos chips: se eles estiverem longe da vista, leva até lá
      const chips = raiz.querySelector('.est-secoes');
      const topo = chips?.getBoundingClientRect().top;
      if (chips && (topo < 0 || topo > window.innerHeight * 0.6)) rolarPara(chips, (document.querySelector('.topo')?.offsetHeight || 0) + 12);
    }
    if (t.dataset.pico) { st.picoModo = t.dataset.pico; render(); }
    if (t.hasAttribute('data-exportar')) exportar();
    if (t.hasAttribute('data-ir-agenda')) irParaAgenda?.();
    if (t.hasAttribute('data-ir-ferramentas')) irParaFerramentas?.();
  });

  return {
    carregar,
    // Aqui não há campo de texto: atualiza direto (o que o usuário abriu é preservado por trocarHtml)
    atualizarQuandoLivre: carregar,
    definirQuem(q) { st.quem = q; st.dados = null; carregar(); },
  };
}

// Passo "limpo" para o eixo (1, 2, 2,5 ou 5 × 10ⁿ)
function escalaLimpa(max) {
  const bruto = max / 2;
  const p = 10 ** Math.floor(Math.log10(bruto));
  const n = bruto / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
function expedienteAberto(dia) {
  return new Date(dia + 'T12:00:00Z').getUTCDay() !== 0;
}
