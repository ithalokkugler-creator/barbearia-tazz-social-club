// =====================================================================
//  CLIENTES — regras PURAS (sem navegador): fidelidade, clientes sumidos
//  e as mensagens de WhatsApp. O cliente é identificado pelo WhatsApp.
//  A mesma lógica vai para o Apps Script (agrupando as linhas do livro-caixa).
// =====================================================================
import { FIDELIDADE, LINK_AVALIACAO } from './catalogo.js';

export const primeiroNome = (nome) => String(nome || '').trim().split(' ')[0] || 'tudo bem';

/** Diferença em dias entre duas datas 'AAAA-MM-DD' (a − b). */
export const diasEntreDatas = (a, b) => Math.round((Date.parse(a + 'T12:00:00Z') - Date.parse(b + 'T12:00:00Z')) / 86400000);

/** Fidelidade: a cada N visitas, a seguinte é cortesia (regra de exemplo em catalogo.js). */
export function infoFidelidade(visita) {
  const cada = FIDELIDADE.cada;
  const cortesia = visita > 0 && visita % cada === 0;
  return { visita, cada, cortesia, faltam: cortesia ? 0 : cada - (visita % cada) };
}

export function textoFidelidade(f) {
  if (f.cortesia) return `${f.visita}ª visita: é a cortesia de fidelidade`;
  return `${f.visita}ª visita · ${f.faltam === 1 ? 'falta 1 para a cortesia' : `faltam ${f.faltam} para a cortesia`}`;
}

/**
 * Clientes que não voltam há `minDias` dias ou mais.
 * Agrupa pelo WhatsApp os atendimentos fechados. Quem já tem horário marcado pela frente não entra.
 * @param eventos  reservas (qualquer status) de um período longo
 * @param bases    {whatsapp: visitas antes do período} (opcional)
 * @returns [{whatsapp, nome, ultima, dias, visitas, barbeiro, servicoId}] — do que sumiu há menos tempo para o mais antigo
 */
export function clientesSumidos({ eventos, hoje, minDias = 45, bases = {} }) {
  const por = new Map();
  const voltara = new Set();
  for (const e of eventos) {
    const w = e.cliente?.whatsapp;
    if (!w) continue;
    if (e.status === 'confirmado' && e.dia >= hoje) voltara.add(w);
    if (e.status !== 'atendido') continue;
    const c = por.get(w) || { whatsapp: w, nome: e.cliente.nome, ultima: '', visitas: bases[w] || 0, barbeiro: e.barbeiro, servicoId: e.servicoId, inicio: 0 };
    c.visitas += 1;
    if (e.dia > c.ultima || (e.dia === c.ultima && e.inicio > c.inicio)) Object.assign(c, { ultima: e.dia, inicio: e.inicio, barbeiro: e.barbeiro, servicoId: e.fechamento?.servicoId || e.servicoId, nome: e.cliente.nome });
    por.set(w, c);
  }
  return [...por.values()]
    .filter((c) => !voltara.has(c.whatsapp))
    .map((c) => ({ ...c, dias: diasEntreDatas(hoje, c.ultima) }))
    .filter((c) => c.dias >= minDias)
    .sort((a, b) => a.dias - b.dias);
}

/** Mensagem da Kelly para quem sumiu (tom da bio dela). */
export function mensagemSumido({ nome, dias, barbeiroNome }) {
  return `Fala, ${primeiroNome(nome)}! Aqui é a Kelly, da Tazz Social Club ✂️ Faz uns ${dias} dias que a gente não te vê por aqui e a cadeira do ${barbeiroNome} está sentindo sua falta. Esse é aquele contato para você não sumir da cadeira: quer que eu já reserve um horário para essa semana?`;
}

/** Pedido de avaliação no Google, depois do atendimento. */
export function mensagemAvaliacao({ nome, barbeiroNome }) {
  return `Oi, ${primeiroNome(nome)}! Obrigado pela visita na Tazz hoje, foi um prazer te atender com o ${barbeiroNome}. Se você curtiu, uma avaliação de 1 minutinho no Google ajuda muito a gente: ${LINK_AVALIACAO}`;
}
