import { CATEGORIAS, PROFISSIONAIS } from '../data/services.js';
import { HORARIO } from '../data/site.js';

import { slug } from './catalog-id.js';
export const services = CATEGORIAS.flatMap(cat => cat.itens.map(item => ({ ...item, id: slug(item.nome), category: cat.id })));
export const money = value => 'R$ ' + value.toLocaleString('pt-BR');
export const clock = min => String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
export const dateLabel = (day, options = {weekday:'long', day:'numeric', month:'long'}) => new Date(day + 'T12:00:00Z').toLocaleDateString('pt-BR', { ...options, timeZone:'UTC' });
export const provider = id => PROFISSIONAIS.find(person => person.id === id);
export const price = (service, id) => service?.precos?.[id];
export const eligible = (service, id) => typeof price(service, id) === 'number';
export function priceLabel(service) {
  if (service.unico) return money(service.unico);
  const values = Object.values(service.precos).filter(Number.isFinite);
  const min = Math.min(...values), max = Math.max(...values);
  return min === max ? money(min) : money(min) + ' a ' + money(max);
}
export function demoDays(now = new Date()) {
  const localDay = new Intl.DateTimeFormat('sv-SE', {timeZone:HORARIO.timezone}).format(now);
  const start = new Date(localDay + 'T12:00:00Z');
  return Array.from({length:30}, (_, i) => new Date(start.getTime() + i * 86400000).toISOString().slice(0,10));
}
export function appointments(day, records) {
  const weekday = new Date(day + 'T12:00:00Z').getUTCDay();
  if (!HORARIO.semana[weekday]) return [];
  const shift = Number(day.slice(-2)) % 3 * 15;
  const fixtures = PROFISSIONAIS.flatMap((p, i) => [
    {start:555+i*15+shift, duration:45, label:'Corte', name:['Rafa M.', 'André S.', 'Bruno L.', 'Leo F.'][i]},
    {start:720, duration:60, label:'Almoço', name:''}
  ].map(slot => ({...slot, barber:p.id, day, kind:'exemplo'})));
  return [...fixtures, ...records.filter(r => r.day === day && r.status !== 'cancelado')].sort((a,b) => a.start-b.start);
}
export function slots(day, service, pref, records, ignore, now = new Date()) {
  if (!service) return [];
  const hours = HORARIO.semana[new Date(day+'T12:00:00Z').getUTCDay()];
  if (!hours) return [];
  const minute = h => Number(h.slice(0,2))*60 + Number(h.slice(3));
  const today = demoDays(now)[0];
  const current = new Intl.DateTimeFormat('pt-BR',{timeZone:HORARIO.timezone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
  const earliest = day === today ? minute(current) + 60 : 0;
  const busy = appointments(day, records).filter(r => !ignore || r.id !== ignore);
  const result = [];
  for (let start = minute(hours[0]); start + service.min <= minute(hours[1]); start += 15) {
    if (start < earliest) continue;
    for (const {id} of PROFISSIONAIS) {
      if ((pref && pref !== 'qualquer' && pref !== id) || !eligible(service,id)) continue;
      if (busy.some(r => r.barber === id && start < r.start + r.duration && r.start < start + service.min)) continue;
      result.push({start, barber:id, value:price(service,id)});
    }
  }
  return result.sort((a,b) => a.start-b.start || a.value-b.value);
}
