// Regras de horário — SEM dependência do navegador.
// Esta mesma lógica vai para o Apps Script quando o Google Agenda for ligado de verdade.
import { HORARIO } from '../data/site.js';
import { faz, preco, BARBEIROS } from './catalogo.js';

export const GRADE = 15; // horários começam a cada 15 min
export const ANTECEDENCIA = 60; // min antes do horário para poder marcar
export const JANELA = 14; // dias à frente
export const FUSO = HORARIO.timezone;
export const LIMITE_TARDIO = 120; // cancelar com menos de 2 h conta como "em cima da hora"

export const paraMin = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
export const diaSemana = (dia) => new Date(dia + 'T12:00:00Z').getUTCDay();

/** [abre, fecha] em minutos, ou null se a casa está fechada no dia. */
export function expediente(dia) {
  const h = HORARIO.semana[diaSemana(dia)];
  return h ? [paraMin(h[0]), paraMin(h[1])] : null;
}

export const sobrepoe = (a1, a2, b1, b2) => a1 < b2 && b1 < a2;

/**
 * Horários livres para um serviço num dia.
 * @param servico   objeto do catálogo
 * @param quem      id do barbeiro ou 'qualquer'
 * @param dia       'AAAA-MM-DD'
 * @param ocupados  (barbeiroId) => [{inicio, fim}] eventos que ocupam a agenda
 * @param agora     {dia, min} no fuso da Tazz
 * @returns [{inicio, fim, barbeiro, preco}] — um por horário (no "qualquer", o mais barato livre)
 */
export function horariosLivres({ servico, quem, dia, ocupados, agora }) {
  const exp = expediente(dia);
  if (!servico || !exp || dia < agora.dia) return [];
  const candidatos = (quem && quem !== 'qualquer' ? [quem] : BARBEIROS.map((b) => b.id)).filter((b) => faz(servico, b));
  const agendas = Object.fromEntries(candidatos.map((b) => [b, ocupados(b)]));
  const minimo = dia === agora.dia ? agora.min + ANTECEDENCIA : 0;
  const lista = [];
  for (let ini = exp[0]; ini + servico.min <= exp[1]; ini += GRADE) {
    if (ini < minimo) continue;
    const fim = ini + servico.min;
    const livres = candidatos
      .filter((b) => !agendas[b].some((e) => sobrepoe(ini, fim, e.inicio, e.fim)))
      .map((b) => ({ inicio: ini, fim, barbeiro: b, preco: preco(servico, b) }))
      .sort((a, b) => a.preco - b.preco); // empate: ordem fixa da equipe
    if (livres.length) lista.push({ ...livres[0], opcoes: livres.length });
  }
  return lista;
}

/** Os horários livres mais próximos de um horário pedido (para quando ele é tomado). */
export function maisProximos(lista, inicio, n = 3) {
  return [...lista].sort((a, b) => Math.abs(a.inicio - inicio) - Math.abs(b.inicio - inicio)).slice(0, n).sort((a, b) => a.inicio - b.inicio);
}
