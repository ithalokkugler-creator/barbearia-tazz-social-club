// =====================================================================
//  ABA FERRAMENTAS — o que a recepção usa no dia a dia, fora dos gráficos.
//  Na ordem da urgência:
//    · Pendências a fechar (o aviso das 20h para a Kelly, simulado)
//    · Estoque             (estoque baixo primeiro; a recepção repõe)
//    · Clientes sumidos    (não voltam há 45+ dias; chama no WhatsApp)  — só a recepção
//    · Resumo do mês       (o e-mail do dia 1º para o dono, em prévia) — só a recepção
//  Nomes e telefones aparecem SÓ aqui (ferramenta operacional), nunca nas estatísticas (LGPD).
// =====================================================================
import { api } from './api-demo.js';
import { barbeiro, servico } from './catalogo.js';
import { periodo, calcularEstatisticas } from './estatisticas.js';
import { mensagemSumido } from './clientes.js';
import { textoPendencias, textoResumoMes, recortarParaLink } from './rotinas.js';
import { FUSO } from './regras.js';
import { esc, agora, hora, dinheiro, linkWhats, avisar, somaDias, mascaraTel, ehTelefoneFicticio, plural, trocarHtml } from './util.js';

const brData = (d) => d.split('-').reverse().join('/');
const LIMITE_LISTA = 10;
const LIMITE_PEND = 5;
const chip = (attr, id, nome, ativo) => `<button type="button" class="chip" data-${attr}="${id}" aria-pressed="${ativo}">${nome}</button>`;

export function criarFerramentas(raiz, { quem, abrirAtendimento }) {
  const st = { quem, minDias: 45, resumo: 'passado', todos: false, todasPend: false, dados: null, enviando: false, pendente: false };
  let pedido = 0;
  const casa = () => st.quem === 'recepcao';

  /** Tem um campo em uso (foco ou texto digitado e ainda não enviado)? Então não se refaz a aba. */
  function editando() {
    if (st.enviando) return false;
    const a = document.activeElement;
    if (a && raiz.contains(a) && a.matches('input, textarea, select')) return true;
    return [...raiz.querySelectorAll('.repor input')].some((i) => i.value !== i.defaultValue);
  }
  /** Chamado a cada aviso de outra tela: espera a pessoa terminar de digitar antes de atualizar. */
  function atualizarQuandoLivre() {
    if (editando()) { st.pendente = true; return; }
    carregar();
  }
  raiz.addEventListener('focusout', () => setTimeout(() => {
    if (st.pendente && !editando()) carregar();
  }, 0));

  async function carregar() {
    const meu = ++pedido;
    st.pendente = false;
    raiz.setAttribute('aria-busy', 'true');
    if (!st.dados) raiz.innerHTML = `<div class="carregando" aria-label="Carregando">${'<span></span>'.repeat(6)}</div>`;
    const a = agora();
    const p = periodo(st.resumo === 'passado' ? 'mes-passado' : 'mes', a.dia);
    // O perfil vai junto: a api só devolve o que esse perfil pode ver (sumidos e resumo: só a recepção)
    const [recentes, estoque, sumidos, mes, mesAnt] = await Promise.all([
      api.lancamentos({ de: somaDias(a.dia, -7), ate: a.dia, quem: st.quem }),
      api.estoque(),
      casa() ? api.sumidos({ minDias: st.minDias, quem: st.quem }) : [],
      casa() ? api.lancamentos({ de: p.de, ate: p.ate, quem: st.quem }) : null,
      casa() ? api.lancamentos({ de: p.anterior.de, ate: p.anterior.ate, quem: st.quem }) : null,
    ]);
    if (meu !== pedido) return;
    if (st.dados && editando()) { st.pendente = true; raiz.removeAttribute('aria-busy'); return; } // a pessoa começou a digitar enquanto carregava
    const passou = (e) => e.dia < a.dia || (e.dia === a.dia && e.inicio <= a.min);
    const pendentes = recentes.eventos
      .filter((e) => e.status === 'confirmado' && passou(e) && (casa() || e.barbeiro === st.quem))
      .sort((x, y) => (x.dia + x.inicio).localeCompare(y.dia + y.inicio));
    let resumo = null;
    if (mes) {
      const e = calcularEstatisticas({ ...mes, de: p.de, ate: p.ate, agora: a });
      const anterior = calcularEstatisticas({ ...mesAnt, de: p.anterior.de, ate: p.anterior.ate, agora: a });
      resumo = textoResumoMes({ e, anterior, mesDe: p.de, mesAnteriorDe: p.anterior.de, parcial: st.resumo !== 'passado' });
    }
    st.dados = { a, pendentes, estoque, sumidos, resumo };
    render();
    raiz.removeAttribute('aria-busy');
  }

  function render() {
    const { a, pendentes, estoque, sumidos, resumo } = st.dados;
    // O que foi digitado nos campos de reposição sobrevive a uma troca de tela (ex.: "Ver todos")
    const digitado = new Map([...raiz.querySelectorAll('[data-repor]')].map((f) => [f.dataset.repor, f.querySelector('input')]).filter(([, i]) => i.value !== i.defaultValue).map(([id, i]) => [id, i.value]));
    trocarHtml(raiz, `
      <div class="est-filtros"><p class="est-escopo">${casa() ? 'Recepção · ferramentas do dia a dia' : `Ferramentas do ${esc(barbeiro(st.quem).nome)}`}</p></div>
      ${cartaoPendencias(a, pendentes)}
      ${cartaoEstoque(estoque)}
      ${casa() ? cartaoSumidos(sumidos) : ''}
      ${casa() ? cartaoResumo(resumo) : ''}
      <p class="eq-nota"><strong>Na versão real:</strong> a lista das 20h e o resumo do mês saem sozinhos (gatilhos do Apps Script, por WhatsApp ou e-mail). Aqui você vê o texto que seria enviado. Os clientes sumidos vêm do livro-caixa agrupado pelo WhatsApp.</p>`);
    digitado.forEach((v, id) => { const i = raiz.querySelector(`[data-repor="${CSS.escape(id)}"] input`); if (i) i.value = v; });
  }

  // ---------- Pendências a fechar ----------
  function cartaoPendencias(a, pendentes) {
    const texto = textoPendencias({ pendentes, hoje: a.dia });
    return `<section class="est-card est-card--largo" id="ferr-pendencias">
      <header><h3>Pendências a fechar</h3><p>atendimentos dos últimos 7 dias que ainda não foram fechados (o aviso das 20h). Nada é fechado sozinho${casa() ? '' : '. Aqui só os seus'}</p></header>
      ${pendentes.length
        ? `<ul class="lista-op">${(st.todasPend ? pendentes : pendentes.slice(0, LIMITE_PEND)).map((e) => `<li><button type="button" class="lista-op__item" data-abrir="${esc(e.id)}" data-b="${esc(e.barbeiro)}">
            <strong>${e.dia === a.dia ? '' : esc(brData(e.dia).slice(0, 5)) + ' · '}${hora(e.inicio)} · ${esc(e.cliente?.nome || 'Cliente')}</strong>
            <span>${esc(servico(e.servicoId)?.nome || '')} · ${dinheiro(e.preco)}${casa() ? ' · ' + esc(barbeiro(e.barbeiro)?.nome || '') : ''}</span></button></li>`).join('')}</ul>${pendentes.length > LIMITE_PEND ? `<button type="button" class="link" data-todas-pend>${st.todasPend ? 'Mostrar menos' : `Ver todas as ${pendentes.length}`}</button>` : ''}`
        : '<p class="est-ok-linha"><strong>Tudo fechado.</strong> Nenhum atendimento pendente.</p>'}
      ${casa() ? `<div class="texto-pronto-caixa"><p class="campo__rot">Texto pronto para a Kelly</p><pre class="texto-pronto" tabindex="0">${esc(texto)}</pre>
        <div class="folha__acoes"><button type="button" class="botao botao--linha" data-copiar="${esc(texto)}">Copiar texto</button>
        <a class="botao botao--papel" href="${linkWhats('', recortarParaLink(texto))}" target="_blank" rel="noopener">Mandar no WhatsApp ↗</a></div>
        ${texto.length > 1500 ? '<p class="est-nota">O link do WhatsApp leva só o começo da lista (termina com “…e mais N”). O botão Copiar leva o texto completo.</p>' : ''}</div>` : ''}
    </section>`;
  }

  // ---------- Estoque (o que está acabando vem primeiro) ----------
  function cartaoEstoque(estoque) {
    const baixos = estoque.filter((x) => x.baixo).length;
    const peso = (x) => (x.qtd <= 0 ? 0 : x.baixo ? 1 : 2);
    const ordem = [...estoque].sort((x, y) => peso(x) - peso(y));
    return `<section class="est-card est-card--largo" id="ferr-estoque">
      <header><h3>Estoque de produtos</h3><p>${baixos ? plural(baixos, 'produto com estoque baixo', 'produtos com estoque baixo') : 'tudo em dia'} · cada venda e cada produto fechado no atendimento dá baixa; reabrir devolve${casa() ? '' : ' · só a recepção repõe'}</p></header>
      <ul class="lista-op">${ordem.map((x) => `<li class="lista-op__linha ${x.baixo ? 'is-baixo' : ''}"><div><strong>${esc(x.nome)}</strong>
        <span>${x.qtd} em estoque · aviso quando chegar a ${x.minimo}${x.qtd <= 0 ? ' · <b class="selo-baixo selo-baixo--zero">esgotado</b>' : x.baixo ? ' · <b class="selo-baixo">estoque baixo</b>' : ''}</span></div>
        ${casa() ? `<form class="repor" data-repor="${esc(x.id)}"><input type="number" inputmode="numeric" min="1" max="500" step="1" value="${x.baixo ? 12 : 6}" aria-label="Quantidade a repor de ${esc(x.nome)}" /><button type="submit" class="botao botao--linha">Repor</button></form>` : ''}</li>`).join('')}</ul>
      <p class="est-nota">Estoque inicial e mínimos de exemplo: a Tazz informa os reais.</p>
    </section>`;
  }

  // ---------- Clientes sumidos ----------
  function cartaoSumidos(lista) {
    const ordem = [...lista].sort((x, y) => (x.contatadoEm ? 1 : 0) - (y.contatadoEm ? 1 : 0) || x.dias - y.dias);
    const visiveis = st.todos ? ordem : ordem.slice(0, LIMITE_LISTA);
    return `<section class="est-card est-card--largo" id="ferr-sumidos">
      <header><h3>Clientes sumidos</h3><p>quem não volta há ${st.minDias} dias ou mais, para chamar antes de perder · lista da recepção, com nome e telefone, que nunca aparece nas estatísticas</p></header>
      <div class="chips est-modo" role="group" aria-label="Há quanto tempo">${[45, 60, 90].map((d) => chip('min-dias', d, `${d}+ dias`, d === st.minDias)).join('')}</div>
      ${lista.length
        ? `<p class="est-nota">${plural(lista.length, 'cliente', 'clientes')}. Toque em “Chamar” para abrir o WhatsApp com a mensagem pronta.${lista.some((c) => c.contatadoEm) ? ' Quem já foi chamado vai para o fim da lista.' : ''}</p>
        <ul class="lista-op">${visiveis.map((c) => {
          const b = barbeiro(c.barbeiro);
          const msg = mensagemSumido({ nome: c.nome, dias: c.dias, barbeiroNome: b?.nome || 'barbeiro' });
          const fic = ehTelefoneFicticio(c.whatsapp) ? ' <b class="selo-ficticio">fictício</b>' : '';
          const chamado = c.contatadoEm ? ` · <em>chamado em ${esc(new Date(c.contatadoEm).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: FUSO }))}</em>` : '';
          return `<li class="lista-op__linha ${c.contatadoEm ? 'is-feito' : ''}"><div><strong>${esc(c.nome)}</strong>
            <span>${esc(mascaraTel(c.whatsapp))}${fic} · ${c.dias} dias sem vir · última em ${esc(brData(c.ultima))} com ${esc(b?.nome || '')} · ${plural(c.visitas, 'visita', 'visitas')}${chamado}</span></div>
            <a class="botao botao--linha" data-chamar="${esc(c.whatsapp)}" href="${linkWhats('55' + c.whatsapp, msg)}" target="_blank" rel="noopener" aria-label="Chamar ${esc(c.nome)} no WhatsApp">${c.contatadoEm ? 'Chamar de novo' : 'Chamar'} ↗</a></li>`;
        }).join('')}</ul>
        ${ordem.length > LIMITE_LISTA ? `<button type="button" class="link" data-todos>${st.todos ? 'Mostrar menos' : `Ver todos os ${ordem.length}`}</button>` : ''}`
        : '<p class="est-ok-linha"><strong>Ninguém sumido</strong> nesse prazo. Todo mundo voltou.</p>'}
      <p class="est-nota">Clientes e telefones de exemplo, fictícios (41 90000-0001 a 0150). A mensagem sai no tom da Kelly e você ainda confere antes de enviar.</p>
    </section>`;
  }

  // ---------- Resumo do mês ----------
  function cartaoResumo(texto) {
    return `<section class="est-card est-card--largo" id="ferr-resumo">
      <header><h3>Resumo do mês</h3><p>o e-mail que o dono recebe todo dia 1º às 8h · prévia</p></header>
      <div class="chips est-modo" role="group" aria-label="Qual mês">
        ${chip('resumo', 'passado', 'Mês passado', st.resumo === 'passado')}${chip('resumo', 'atual', 'Este mês até hoje', st.resumo === 'atual')}
      </div>
      <div class="texto-pronto-caixa"><p class="campo__rot">Para: dono · Tazz Social Club</p><pre class="texto-pronto" tabindex="0">${esc(texto)}</pre>
        <div class="folha__acoes"><button type="button" class="botao botao--linha" data-copiar="${esc(texto)}">Copiar texto</button></div></div>
    </section>`;
  }

  // ---------- Ações ----------
  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      avisar('Texto copiado.');
    } catch {
      const t = Object.assign(document.createElement('textarea'), { value: texto });
      t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t);
      t.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { /* sem permissão */ }
      t.remove();
      avisar(ok ? 'Texto copiado.' : 'Não deu para copiar sozinho. Selecione o texto e copie.', ok ? {} : { tom: 'erro' });
    }
  }

  raiz.addEventListener('click', (ev) => {
    const chamar = ev.target.closest('[data-chamar]');
    if (chamar) {
      // O link abre o WhatsApp; aqui só anotamos. Se a pessoa desistiu na pergunta do número fictício, não anota.
      if (!ev.defaultPrevented) api.marcarContato({ whatsapp: chamar.dataset.chamar, por: st.quem });
      return;
    }
    const t = ev.target.closest('button');
    if (!t) return;
    if (t.dataset.abrir) {
      const e = st.dados.pendentes.find((x) => x.id === t.dataset.abrir && x.barbeiro === t.dataset.b);
      if (e) abrirAtendimento?.(e);
    }
    if (t.dataset.copiar) copiar(t.dataset.copiar);
    if (t.dataset.minDias) { st.minDias = Number(t.dataset.minDias); st.todos = false; carregar(); }
    if (t.dataset.resumo) { st.resumo = t.dataset.resumo; carregar(); }
    if (t.hasAttribute('data-todas-pend')) { st.todasPend = !st.todasPend; render(); }
    if (t.hasAttribute('data-todos')) { st.todos = !st.todos; render(); }
  });
  // Ao tocar no campo "Repor", seleciona tudo (digitar substitui o 12 ou o 6 sugerido)
  raiz.addEventListener('focusin', (ev) => {
    if (ev.target.matches?.('.repor input')) { try { ev.target.select(); } catch { /* alguns navegadores não deixam */ } }
  });
  raiz.addEventListener('submit', async (ev) => {
    const f = ev.target.closest('[data-repor]');
    if (!f) return;
    ev.preventDefault();
    const botao = f.querySelector('button');
    const campo = f.querySelector('input');
    botao.disabled = true;
    st.enviando = true; // enquanto envia, o campo não conta como "em uso"
    const res = await api.reporEstoque({ produtoId: f.dataset.repor, qtd: campo.value, por: st.quem });
    if (!res.ok) { st.enviando = false; botao.disabled = false; avisar('Informe uma quantidade inteira entre 1 e 500.', { tom: 'erro' }); return; }
    campo.value = campo.defaultValue; // o que foi digitado já foi enviado: a aba pode ser atualizada
    st.enviando = false;
    avisar('<b>Estoque reposto</b>Já aparece na venda de balcão e no fechamento.');
    // Enter (ou "Ir" do teclado) deixa o foco no campo: tira o foco e recarrega já, senão a lista pareceria "em uso" e não atualizaria
    campo.blur();
    carregar();
  });

  return {
    carregar,
    atualizarQuandoLivre,
    definirQuem(q) { st.quem = q; st.dados = null; carregar(); },
  };
}
