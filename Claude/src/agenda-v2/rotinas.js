// =====================================================================
//  ROTINAS AUTOMÁTICAS (seção 7.4) — os TEXTOS, puros (sem navegador).
//  Na demo, aparecem como prévia. No sistema real, os gatilhos do Apps Script
//  montam o mesmo texto e mandam: 20h para a Kelly, dia 1º às 8h para o dono.
// =====================================================================
import { barbeiro, servico } from './catalogo.js';
import { hora, dinheiro } from './util.js';
import { variacao } from './estatisticas.js';

const pct1 = (x) => `${(x * 100).toFixed(1).replace('.', ',')}%`;
const brData = (d) => d.split('-').reverse().join('/');
const NOMES_MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const nomeMes = (dia) => NOMES_MES[Number(dia.slice(5, 7)) - 1];

/**
 * "Pendências do dia": o aviso das 20h para a Kelly.
 * @param pendentes  atendimentos que já passaram e ainda não foram fechados
 */
export function textoPendencias({ pendentes, hoje }) {
  const cab = `Pendências · ${brData(hoje)} (aviso das 20h)`;
  if (!pendentes.length) return `${cab}\n\nOi, Kelly! Tudo fechado por hoje, nenhum atendimento pendente.`;
  const valor = pendentes.reduce((t, e) => t + (e.preco || 0), 0);
  const por = new Map();
  for (const e of [...pendentes].sort((a, b) => (a.dia + a.inicio).localeCompare(b.dia + b.inicio))) {
    if (!por.has(e.barbeiro)) por.set(e.barbeiro, []);
    por.get(e.barbeiro).push(e);
  }
  const blocos = [...por.entries()].map(([b, lista]) => {
    const linhas = lista.map((e) => `• ${e.dia === hoje ? '' : brData(e.dia).slice(0, 5) + ' '}${hora(e.inicio)} · ${e.cliente?.nome || 'Cliente'} · ${servico(e.servicoId)?.nome || ''} · ${dinheiro(e.preco)}`);
    return `${barbeiro(b)?.nome || b}\n${linhas.join('\n')}`;
  });
  return `${cab}\n\nOi, Kelly! Faltam fechar ${pendentes.length} ${pendentes.length === 1 ? 'atendimento' : 'atendimentos'} (${dinheiro(valor)} combinados):\n\n${blocos.join('\n\n')}\n\nÉ só tocar no atendimento e escolher Atendido ou Faltou. Nada é fechado sozinho.`;
}

/**
 * Texto para o LINK do WhatsApp: o link tem limite de tamanho, então corta nas linhas inteiras
 * e termina com "…e mais N". O botão "Copiar" leva o texto completo.
 */
export function recortarParaLink(texto, max = 1500) {
  if (texto.length <= max) return texto;
  const linhas = texto.split(String.fromCharCode(10));
  const folga = 40; // espaço para o "…e mais N"
  let usado = 0, i = 0;
  const fica = [];
  for (; i < linhas.length; i++) {
    if (usado + linhas[i].length + 1 > max - folga) break;
    fica.push(linhas[i]);
    usado += linhas[i].length + 1;
  }
  const restantes = linhas.slice(i).filter((l) => l.startsWith('• ')).length;
  while (fica.length && fica[fica.length - 1] === '') fica.pop();
  return `${fica.join(String.fromCharCode(10))}${String.fromCharCode(10)}…e mais ${restantes || 1}`;
}

/**
 * "Resumo do mês": o e-mail do dia 1º para o dono.
 * @param e, anterior  resultado de calcularEstatisticas do mês e do mês anterior a ele
 * @param mesDe        primeiro dia do mês resumido
 */
export function textoResumoMes({ e, anterior, mesDe, mesAnteriorDe, parcial = false }) {
  const mes = `${nomeMes(mesDe)}/${mesDe.slice(0, 4)}`;
  const v = variacao(e.total, anterior.total);
  const comp = v === null ? 'sem mês anterior para comparar' : `${v >= 0 ? '+' : ''}${Math.round(v * 100)}% sobre ${nomeMes(mesAnteriorDe)}`;
  const campeao = e.servicosTop[0];
  const destaque = [...e.porBarbeiro].filter((b) => !b.recepcao).sort((a, b) => b.total - a.total)[0];
  const dFaltas = anterior.taxaFaltas ? ` (${nomeMes(mesAnteriorDe)}: ${pct1(anterior.taxaFaltas)})` : '';
  const linhas = [
    `Faturamento: ${dinheiro(Math.round(e.total))} (${comp})`,
    `Líquido, depois da taxa da maquininha: ${dinheiro(Math.round(e.liquido))}`,
    `Atendimentos: ${e.atendimentos} · ticket médio ${dinheiro(Math.round(e.ticket))}`,
    campeao ? `Serviço campeão: ${campeao.nome} (${campeao.qtd}×, ${dinheiro(Math.round(campeao.valor))})` : '',
    destaque && destaque.total ? `Barbeiro com mais faturamento: ${destaque.nome} (${dinheiro(Math.round(destaque.total))})` : '',
    `Taxa de faltas: ${pct1(e.taxaFaltas)}${dFaltas} · ${e.faltas} ${e.faltas === 1 ? 'falta' : 'faltas'}`,
    `Cancelamentos: ${e.cancelados + e.canceladosTarde}, sendo ${e.canceladosTarde} em cima da hora (menos de 2 h)`,
    `Gorjetas (ficam com os barbeiros, fora do faturamento): ${dinheiro(Math.round(e.gorjetas))}`,
    `Comissões do mês (regra de exemplo): ${dinheiro(Math.round(e.comissao))}`,
  ].filter(Boolean);
  const abertura = parcial ? `Aqui vai o parcial de ${mes}, até hoje.` : `Aqui vai o resumo de ${mes}.`;
  return `Assunto: ${parcial ? 'Parcial' : 'Resumo'} de ${nomeMes(mesDe)} · Tazz Social Club\n\nOlá! ${abertura}\n\n${linhas.join('\n')}\n\nA planilha completa (livro-caixa) está na aba Estatísticas > Exportar.`;
}

