// Catálogo do agendamento v2 — lido dos mesmos dados da página principal.
// Mudou um preço em src/data/services.js? O agendamento acompanha.
import { CATEGORIAS, PROFISSIONAIS } from '../data/services.js';
import { BARBEIROS as EQUIPE } from '../data/team.js';

// Mesmo formato de identificador usado pelos links da página principal (render.js)
export const slug = (t) =>
  t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const CATEGORIAS_LISTA = CATEGORIAS.map((c) => ({ id: c.id, label: c.label }));

// ⚠ Serviços de preço único: na demo, todos os barbeiros fazem (a confirmar com a Tazz).
export const SERVICOS = CATEGORIAS.flatMap((cat) =>
  cat.itens.map((it) => ({
    id: slug(it.nome),
    nome: it.nome,
    desc: it.desc || '',
    min: it.min,
    categoria: cat.id,
    precos: it.unico ? Object.fromEntries(PROFISSIONAIS.map((p) => [p.id, it.unico])) : { ...it.precos },
  })),
);

export const BARBEIROS = PROFISSIONAIS.map((p) => {
  const t = EQUIPE.find((b) => b.id === p.id) || {};
  return {
    id: p.id,
    nome: t.plaquinha || p.nome,
    nomeCompleto: t.nome || p.nome,
    papel: t.papel || p.papel,
    especialidade: t.especialidade || '',
    inicial: (t.plaquinha || p.nome).slice(0, 1),
  };
});

export const servico = (id) => SERVICOS.find((s) => s.id === id) || null;
export const barbeiro = (id) => BARBEIROS.find((b) => b.id === id) || null;

/** Preço do serviço com aquele barbeiro: número, 'consultar' ou undefined (não faz). */
export const preco = (s, b) => s?.precos?.[b];
/** O barbeiro faz esse serviço com preço definido (reservável online)? */
export const faz = (s, b) => typeof preco(s, b) === 'number';

// ⚠ EXEMPLOS — a Tazz define a lista real de produtos do balcão e do bar.
export const PRODUTOS = [
  { id: 'pomada', nome: 'Pomada modeladora', valor: 45 },
  { id: 'oleo-barba', nome: 'Óleo para barba', valor: 40 },
  { id: 'shampoo', nome: 'Shampoo para barba', valor: 38 },
  { id: 'cerveja', nome: 'Cerveja long neck', valor: 12 },
  { id: 'refrigerante', nome: 'Refrigerante', valor: 7 },
  { id: 'agua', nome: 'Água', valor: 5 },
];
export const produto = (id) => PRODUTOS.find((p) => p.id === id) || null;

// ⚠ EXEMPLOS — estoque inicial e mínimo de cada produto (a Tazz informa os números reais).
export const ESTOQUE_EXEMPLO = {
  pomada: { inicial: 14, minimo: 5 },
  'oleo-barba': { inicial: 6, minimo: 4 },
  shampoo: { inicial: 3, minimo: 4 },
  cerveja: { inicial: 48, minimo: 12 },
  refrigerante: { inicial: 36, minimo: 12 },
  agua: { inicial: 40, minimo: 12 },
};

// ⚠ EXEMPLO — regra de comissão a definir com o dono. Pode ter uma regra diferente por barbeiro.
// Base dos serviços = serviços + extras − descontos. Gorjeta nunca entra (é do barbeiro).
export const COMISSAO = {
  padrao: { servicos: 0.5, produtos: 0.1 },
  porBarbeiro: {}, // ex.: { ian: { servicos: 0.55 } }
};
export const comissaoDe = (id) => ({ ...COMISSAO.padrao, ...(COMISSAO.porBarbeiro[id] || {}) });

// ⚠ EXEMPLO — metas de faturamento do mês (a Tazz define; na planilha ficam na aba "Metas").
export const METAS = { casa: 48000, barbeiros: { herivelto: 14000, emerson: 12500, lucas: 11000, ian: 10500 } };

// ⚠ EXEMPLO — taxa da maquininha por forma de pagamento (confirmar com a Tazz, ela varia por contrato).
export const TAXAS = { pix: 0, cartao: 0.03, dinheiro: 0 };

// ⚠ EXEMPLO — fidelidade: a cada N visitas, a visita seguinte é cortesia.
export const FIDELIDADE = { cada: 10 };

// ⚠ EXEMPLO — link de avaliação do Google. Troque pelo link real do perfil da Tazz.
export const LINK_AVALIACAO = 'https://g.page/r/EXEMPLO-tazz-social-club/review';

export const PAGAMENTOS = [
  { id: 'pix', nome: 'Pix' },
  { id: 'cartao', nome: 'Cartão' },
  { id: 'dinheiro', nome: 'Dinheiro' },
];
export const nomePagamento = (id) => PAGAMENTOS.find((p) => p.id === id)?.nome || '—';

export function faixaPreco(s) {
  const v = Object.values(s.precos).filter((x) => typeof x === 'number');
  if (!v.length) return null;
  const min = Math.min(...v), max = Math.max(...v);
  return { min, max };
}

// ---------- Pagamentos e taxa (puros: servem também para o Apps Script) ----------
const centavos = (v) => Math.round(v * 100) / 100;
/** Taxa da maquininha de um valor pago numa forma (em R$, com centavos). */
export const taxaDe = (forma, valor) => centavos(valor * (TAXAS[forma] || 0));
/** Pagamentos de um fechamento ou venda. Dados antigos (uma forma só) viram uma lista de um item; cortesia total (R$ 0) não tem pagamento. */
export const pagamentosDe = (x) =>
  Array.isArray(x?.pagamentos) ? x.pagamentos : x?.total > 0 ? [{ forma: x?.pagamento || 'pix', valor: x.total }] : []; // cortesia total (R$ 0): nenhum pagamento
/** Taxa de um pagamento: o valor GRAVADO no fechamento (não muda se o percentual mudar depois). Só o histórico de exemplo, sem taxa gravada, usa o percentual atual. */
export const taxaPag = (p) => (typeof p?.taxa === 'number' && Number.isFinite(p.taxa) ? p.taxa : taxaDe(p?.forma, p?.valor));
export const taxaTotal = (pagamentos) => centavos(pagamentos.reduce((t, p) => t + taxaPag(p), 0));
/** Arredonda para centavos. */
export const arredonda = centavos;
