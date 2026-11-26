// =====================================================================
//  FECHAR ATENDIMENTO — o que realmente aconteceu na cadeira.
//  Serviço realizado (pode trocar), extras pedidos na hora, produtos,
//  desconto, gorjeta e forma de pagamento (inclusive dividido).
//  Um toque quando nada mudou: o total e o botão ficam num rodapé fixo.
// =====================================================================
import { api } from './api-demo.js';
import { SERVICOS, PRODUTOS, PAGAMENTOS, servico, preco, faz, produto, nomePagamento, taxaTotal, pagamentosDe } from './catalogo.js';
import { esc, hora, dinheiro, dinheiroCent, duracao } from './util.js';
import { sobrepoe } from './regras.js';

const centavos = (v) => Math.round(v * 100) / 100;

/**
 * @param e          o atendimento (evento)
 * @param doDia      eventos do mesmo barbeiro no dia (para avisar do próximo cliente)
 * @param aoConcluir (resultado) => void
 * @param extra      { fidelidade: resultado de api.fidelidade (ou null), estoque: resultado de api.estoque,
 *                     mostrarTaxa: só a recepção/dono vê a taxa e o líquido, aoMudouFora: (motivo) => void,
 *                     por: perfil da tela que fecha ('recepcao' ou o barbeiro): vai para o registro de quem fechou }
 */
export function folhaFechamento(e, doDia, aoConcluir, { fidelidade = null, estoque = [], mostrarTaxa = false, aoMudouFora = null, por: porTela = null } = {}) {
  const b = e.barbeiro;
  const opcoes = SERVICOS.filter((s) => faz(s, b));
  const disponivel = Object.fromEntries(estoque.map((x) => [x.id, x.qtd]));
  const st = {
    servicoId: e.servicoId,
    valor: e.preco,
    extras: [],
    desconto: 0,
    cortesia: false,
    gorjeta: 0,
    pagamento: 'pix',
    dividir: false,
    formaA: 'pix',
    formaB: 'cartao',
    valorA: null, // null = metade automática
    enviando: false,
  };
  const noMesmoDia = doDia.filter((x) => x.dia === e.dia);
  // Número digitado: nunca negativo, nunca "não numérico" (a api confere de novo)
  const n = (v) => { const x = Number(v); return Number.isFinite(x) ? Math.max(0, x) : 0; };
  const mostraCampo = (el, v) => { el.value = v ? String(v) : ''; };

  const opcoesForma = (atual, fora = '') =>
    PAGAMENTOS.filter((p) => p.id !== fora).map((p) => `<option value="${p.id}" ${p.id === atual ? 'selected' : ''}>${p.nome}</option>`).join('');

  const html = `
    <header class="folha__topo"><div><p class="sobretitulo">Fechar atendimento · ${hora(e.inicio)}</p><h2 id="folha-titulo">${esc(e.cliente.nome)}</h2></div>
      <button type="button" class="folha__x" data-fechar aria-label="Fechar">×</button></header>
    <form class="form fech" novalidate>
      ${fidelidade ? `<p class="fech__fid ${fidelidade.cortesia ? 'is-cortesia' : ''}"><strong>${fidelidade.visita}ª visita</strong> ${fidelidade.cortesia ? '· é a cortesia de fidelidade' : `· ${fidelidade.faltam === 1 ? 'falta 1' : `faltam ${fidelidade.faltam}`} para a cortesia`}</p>` : ''}
      ${fidelidade?.cortesia ? `<div class="fech__cortesia"><p>Esta é a ${fidelidade.visita}ª visita do cliente: a cortesia de fidelidade (a cada ${fidelidade.cada} visitas) cobre o serviço. Aplique com um toque.</p>
        <button type="button" class="botao botao--linha" data-cortesia>Aplicar cortesia</button></div>` : ''}
      <div class="form__duas">
        <label class="campo"><span class="campo__rot">Serviço realizado</span>
          <select name="servico">${opcoes.map((s) => `<option value="${s.id}" ${s.id === e.servicoId ? 'selected' : ''}>${esc(s.nome)}</option>`).join('')}</select></label>
        <label class="campo"><span class="campo__rot">Valor (R$)</span>
          <input name="valor" type="number" inputmode="decimal" min="0" step="1" value="${e.preco}" /></label>
      </div>
      <div class="fech__itens" data-itens></div>
      <div class="form__duas">
        <label class="campo"><span class="campo__rot">+ Extra na cadeira</span>
          <select name="extra"><option value="">Escolher…</option>${opcoes.map((s) => `<option value="${s.id}">${esc(s.nome)} · ${dinheiro(preco(s, b))} · ${duracao(s.min)}</option>`).join('')}</select></label>
        <label class="campo"><span class="campo__rot">+ Produto</span>
          <select name="produto" data-produtos></select></label>
      </div>
      <p class="fech__aviso" data-aviso hidden></p>
      <details class="fech__ajustes" data-ajustes>
        <summary>+ Desconto ou gorjeta</summary>
        <div class="form__duas">
          <label class="campo"><span class="campo__rot">Desconto (R$)</span>
            <input name="desconto" type="number" inputmode="decimal" min="0" step="1" value="" placeholder="0" /></label>
          <label class="campo"><span class="campo__rot">Gorjeta (R$)</span>
            <input name="gorjeta" type="number" inputmode="decimal" min="0" step="1" value="" placeholder="0" /></label>
        </div>
        <p class="fech__nota">A gorjeta é do barbeiro: não entra no total nem no faturamento da casa.</p>
      </details>
      <div class="fech__pagto" data-bloco-pagamento>
        <div class="fech__pagto-cab"><span class="campo__rot">Pagamento</span>
          <button type="button" class="link fech__dividir" data-dividir>Dividir em duas formas</button></div>
        <fieldset class="motivos" data-pagamento-unico aria-label="Forma de pagamento">
          ${PAGAMENTOS.map((p) => `<label class="motivo"><input type="radio" name="pagamento" value="${p.id}" ${p.id === 'pix' ? 'checked' : ''} /><span>${p.nome}</span></label>`).join('')}
        </fieldset>
        <div class="fech__dividido" data-pagamento-dividido hidden>
          <div class="fech__parte"><label class="campo"><span class="campo__rot">Forma 1</span><select name="formaA">${opcoesForma('pix')}</select></label>
            <label class="campo"><span class="campo__rot">Valor (R$)</span><input name="valorA" type="number" inputmode="decimal" min="0" step="0.01" /></label></div>
          <div class="fech__parte"><label class="campo"><span class="campo__rot">Forma 2</span><select name="formaB">${opcoesForma('cartao', 'pix')}</select></label>
            <div class="campo"><span class="campo__rot">Valor (R$)</span><output class="fech__restante" data-valor-b>—</output></div></div>
        </div>
      </div>
      <p class="fech__sem-cobranca" data-sem-cobranca hidden>Sem cobrança: não há forma de pagamento a escolher.</p>
      <div class="fech__rodape">
        <div class="fech__total"><span>Total</span><strong data-total>${dinheiro(e.preco)}</strong></div>
        <p class="fech__nota" data-resumo-taxa></p>
        <p class="form__erro" role="alert" hidden></p>
        <button type="submit" class="botao botao--papel botao--grande"><span data-rot>Fechar · ${dinheiro(e.preco)}</span></button>
      </div>
    </form>`;

  function ligar(folha) {
    const form = folha.querySelector('form');
    const total = () => centavos(Math.max(0, n(st.valor) + st.extras.reduce((t, x) => t + x.valor, 0) - n(st.desconto)));
    const metade = (t) => Math.floor(t / 2 / 5) * 5 || Math.floor(t / 2);
    const valorA = () => (st.valorA === null ? metade(total()) : Math.min(total(), centavos(n(st.valorA)))); // sempre em centavos, entre 0 e o total (a forma 2 nunca fica negativa)
    /** Pagamentos que vão ser gravados. */
    const pagamentos = () => {
      const t = total();
      if (t <= 0) return []; // cortesia total: não há pagamento a gravar
      if (!st.dividir) return [{ forma: st.pagamento, valor: t }];
      const a = valorA();
      return [{ forma: st.formaA, valor: a }, { forma: st.formaB, valor: centavos(t - a) }];
    };

    function atualizar() {
      form.querySelector('[data-itens]').innerHTML = st.extras.length
        ? st.extras.map((x, i) => `<div class="fech__item"><span>${x.tipo === 'produto' ? 'Produto' : 'Extra'}</span><strong>${esc(x.nome)}</strong>
            <em>${x.min ? duracao(x.min) + ' · ' : ''}${dinheiro(x.valor)}</em><button type="button" data-remover="${i}" aria-label="Remover ${esc(x.nome)}">×</button></div>`).join('')
        : '';
      // Produtos: mostra quantos há no estoque e não deixa passar do que existe
      form.querySelector('[data-produtos]').innerHTML = `<option value="">Escolher…</option>${PRODUTOS.map((p) => {
        const resta = (disponivel[p.id] ?? 0) - st.extras.filter((x) => x.tipo === 'produto' && x.id === p.id).length;
        return `<option value="${p.id}" ${resta <= 0 ? 'disabled' : ''}>${esc(p.nome)} · ${dinheiro(p.valor)} · ${resta > 0 ? `${resta} em estoque` : 'sem estoque'}</option>`;
      }).join('')}`;
      const t = total();
      const semCobranca = t <= 0;
      form.querySelector('[data-total]').textContent = semCobranca ? 'Sem cobrança' : dinheiro(t);
      form.querySelector('[data-rot]').textContent = st.enviando ? 'Fechando…' : semCobranca ? 'Fechar · sem cobrança' : `Fechar · ${dinheiro(t)}`;
      // Total zero (cortesia total): nada de forma de pagamento
      form.querySelector('[data-bloco-pagamento]').hidden = semCobranca;
      form.querySelector('[data-sem-cobranca]').hidden = !semCobranca;
      // Desconto e gorjeta ficam recolhidos; abrem sozinhos quando há valor ou cortesia
      if (st.cortesia || n(st.desconto) > 0 || n(st.gorjeta) > 0) form.querySelector('[data-ajustes]').open = true;
      // Cortesia de fidelidade
      const bc = form.querySelector('[data-cortesia]');
      if (bc) bc.textContent = st.cortesia ? 'Cortesia aplicada · desfazer' : `Aplicar cortesia · − ${dinheiro(n(st.valor))}`;
      // Pagamento dividido
      form.querySelector('[data-pagamento-unico]').hidden = st.dividir;
      form.querySelector('[data-pagamento-dividido]').hidden = !st.dividir;
      form.querySelector('[data-dividir]').textContent = st.dividir ? 'Pagar numa forma só' : 'Dividir em duas formas';
      if (st.dividir && !semCobranca) {
        const a = valorA();
        if (document.activeElement !== form.valorA) form.valorA.value = a;
        form.querySelector('[data-valor-b]').textContent = dinheiro(centavos(t - a));
      }
      // Taxa da maquininha (só a recepção/dono vê) e gorjeta
      const taxa = taxaTotal(pagamentos().filter((p) => p.valor > 0));
      const partes = [];
      if (mostrarTaxa && taxa) partes.push(`Taxa da maquininha (exemplo): ${dinheiroCent(taxa)} · líquido ${dinheiroCent(t - taxa)}`);
      if (n(st.gorjeta) > 0) partes.push(`Gorjeta de ${dinheiro(n(st.gorjeta))} para o barbeiro`);
      form.querySelector('[data-resumo-taxa]').textContent = partes.join(' · ');
      // Extras de serviço esticam o horário: avisa se invade o próximo cliente
      const s = servico(st.servicoId);
      const minExtras = st.extras.filter((x) => x.tipo === 'extra').reduce((t2, x) => t2 + x.min, 0);
      const fim = e.inicio + s.min + minExtras;
      const proximo = noMesmoDia
        .filter((x) => x.id !== e.id && x.tipo === 'reserva' && x.status !== 'faltou' && x.status !== 'cancelado' && x.inicio >= e.inicio && sobrepoe(e.inicio, fim, x.inicio, x.fim))
        .sort((x, y) => x.inicio - y.inicio)[0];
      const aviso = form.querySelector('[data-aviso]');
      const mudouTempo = fim !== e.fim;
      aviso.hidden = !mudouTempo && !proximo;
      aviso.classList.toggle('is-alerta', !!proximo);
      aviso.innerHTML = proximo
        ? `<strong>O próximo cliente vai esperar.</strong> ${esc(proximo.cliente?.nome || proximo.motivo)} está marcado às ${hora(proximo.inicio)}, e este atendimento agora vai até ${hora(fim)} (cerca de ${fim - proximo.inicio} min de atraso).`
        : mudouTempo ? `O atendimento passa a ir até <strong>${hora(fim)}</strong> na agenda (antes: ${hora(e.fim)}).` : '';
    }

    // Ao tocar num campo de número, seleciona tudo (digitar substitui, sem sobrar "010")
    form.addEventListener('focusin', (ev) => {
      if (ev.target.matches?.('input[type=number]')) { try { ev.target.select(); } catch { /* alguns navegadores não deixam */ } }
    });
    form.addEventListener('change', (ev) => {
      const { name, value } = ev.target;
      if (name === 'servico') {
        st.servicoId = value;
        st.valor = preco(servico(value), b);
        form.valor.value = st.valor;
        if (st.cortesia) { st.desconto = st.valor; mostraCampo(form.desconto, st.desconto); }
      }
      if (name === 'extra' && value) {
        const s = servico(value);
        st.extras.push({ tipo: 'extra', id: s.id, nome: s.nome, valor: preco(s, b), min: s.min });
        ev.target.value = '';
      }
      if (name === 'produto' && value) {
        const p = produto(value);
        st.extras.push({ tipo: 'produto', id: p.id, nome: p.nome, valor: p.valor, min: 0 });
        ev.target.value = '';
      }
      if (name === 'pagamento') st.pagamento = value;
      if (name === 'formaA') {
        st.formaA = value;
        if (st.formaB === value) st.formaB = PAGAMENTOS.find((p) => p.id !== value).id;
        form.formaB.innerHTML = opcoesForma(st.formaB, value);
      }
      if (name === 'formaB') st.formaB = value;
      atualizar();
    });
    form.addEventListener('input', (ev) => {
      const { name, value } = ev.target;
      if (name === 'valor') { st.valor = n(value); if (st.cortesia) { st.desconto = st.valor; mostraCampo(form.desconto, st.desconto); } }
      if (name === 'desconto') { st.desconto = n(value); st.cortesia = false; }
      if (name === 'gorjeta') st.gorjeta = n(value);
      if (name === 'valorA') st.valorA = value === '' ? null : n(value);
      atualizar();
    });
    form.addEventListener('click', (ev) => {
      const r = ev.target.closest('[data-remover]');
      if (r) { st.extras.splice(Number(r.dataset.remover), 1); atualizar(); }
      if (ev.target.closest('[data-cortesia]')) {
        st.cortesia = !st.cortesia;
        st.desconto = st.cortesia ? n(st.valor) : 0;
        mostraCampo(form.desconto, st.desconto);
        atualizar();
      }
      if (ev.target.closest('[data-dividir]')) { st.dividir = !st.dividir; st.valorA = null; atualizar(); }
    });
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (st.enviando) return;
      const erro = form.querySelector('.form__erro');
      const mostrar = (txt) => { erro.hidden = false; erro.textContent = txt; };
      // Campos negativos ou que não são número: recusa com a mensagem certa (o estado interno nunca fica negativo)
      const ruim = (el, rot, neg = 'negativo') => (el.validity.badInput || (el.value !== '' && !Number.isFinite(Number(el.value))) ? `${rot}: digite só números.` : Number(el.value) < 0 ? `${rot} não pode ser ${neg}.` : '');
      const msg = ruim(form.valor, 'O valor') || ruim(form.desconto, 'O desconto') || ruim(form.gorjeta, 'A gorjeta', 'negativa') || (st.dividir ? ruim(form.valorA, 'O valor da primeira forma') : '');
      if (msg) return mostrar(msg);
      const bruto = n(st.valor) + st.extras.reduce((t, x) => t + x.valor, 0);
      if (n(st.desconto) > bruto) return mostrar('O desconto é maior que o total.');
      const t = total();
      const pgs = pagamentos();
      const dividiu = st.dividir && t > 0;
      if (dividiu && (!(pgs[0].valor > 0) || !(pgs[1].valor > 0))) return mostrar(`O valor da primeira forma precisa ser maior que zero e menor que ${dinheiro(t)}.`);
      if (dividiu && st.formaA === st.formaB) return mostrar('Escolha duas formas de pagamento diferentes.');
      erro.hidden = true;
      st.enviando = true;
      form.querySelector('button[type=submit]').disabled = true;
      atualizar();
      const res = await api.fechar({
        id: e.id, barbeiro: b, dia: e.dia, status: 'atendido', servicoId: st.servicoId, valor: n(st.valor),
        extras: st.extras, desconto: n(st.desconto), cortesia: st.cortesia, gorjeta: n(st.gorjeta),
        pagamento: pgs[0]?.forma ?? st.pagamento, pagamentos: dividiu ? pgs : null, por: porTela || b,
      });
      st.enviando = false;
      if (!res.ok) {
        if (res.motivo === 'ja-fechado' || res.motivo === 'cancelado') {
          // Outro aparelho fechou (ou cancelou) este horário: avisa e atualiza a agenda
          mostrar(res.motivo === 'ja-fechado' ? 'Este atendimento já foi fechado em outro aparelho.' : 'Este horário foi cancelado.');
          aoMudouFora?.(res.motivo);
          return;
        }
        mostrar(
          res.motivo === 'sem-estoque' ? `Sem estoque de ${res.produto.nome} (restam ${res.produto.disponivel}). Retire o produto ou peça a reposição à recepção.`
            : res.motivo === 'valor-invalido' ? 'O valor precisa ser um número maior ou igual a zero.'
            : res.motivo === 'desconto-invalido' ? 'O desconto precisa estar entre zero e o total.'
            : res.motivo === 'gorjeta-invalida' ? 'A gorjeta precisa ser um número maior ou igual a zero.'
            : res.motivo === 'pagamento-nao-fecha' ? 'As formas de pagamento não somam o total. Confira os valores.'
            : 'Não deu para fechar agora. Tente de novo.',
        );
        form.querySelector('button[type=submit]').disabled = false;
        atualizar();
        return;
      }
      aoConcluir(res); // res.gorjeta já vem validada e arredondada pela api
    });
    atualizar();
  }

  return { html, ligar };
}

/** Resumo de um atendimento já fechado (para a folha de detalhes). */
export function resumoFechamento(e) {
  const f = e.fechamento;
  if (!f) return '';
  const s = servico(f.servicoId);
  const linhas = [
    [s?.nome || '', f.valor, ''],
    ...(f.extras || []).map((x) => [x.nome, x.valor, x.tipo === 'produto' ? 'produto' : 'extra']),
    ...(f.desconto ? [[f.cortesia ? 'Cortesia de fidelidade' : 'Desconto', -f.desconto, '']] : []),
  ];
  const pgs = pagamentosDe(f);
  const forma = pgs.length > 1 ? pgs.map((p) => `${nomePagamento(p.forma)} ${dinheiro(p.valor)}`).join(' + ') : pgs[0] ? nomePagamento(pgs[0].forma) : '';
  return `<div class="fech__resumo">
    ${linhas.map(([n, v, t]) => `<div><span>${esc(n)}${t ? ` <em>${t}</em>` : ''}</span><strong>${v < 0 ? '− ' + dinheiro(-v) : dinheiro(v)}</strong></div>`).join('')}
    <div class="fech__resumo-total"><span>Total${f.total ? ` · ${esc(forma)}` : ''}</span><strong>${f.total ? dinheiro(f.total) : 'Sem cobrança'}</strong></div>
    ${f.gorjeta ? `<div class="fech__resumo-gorjeta"><span>Gorjeta <em>fora do faturamento</em></span><strong>${dinheiro(f.gorjeta)}</strong></div>` : ''}
  </div>`;
}

