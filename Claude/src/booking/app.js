import './booking.css';
import { CATEGORIAS, PROFISSIONAIS } from '../data/services.js';
import { BARBEIROS } from '../data/team.js';
import { services, provider, eligible, price, priceLabel, money, dateLabel, demoDays, appointments, slots, clock } from './schedule.js';

const $ = s => document.querySelector(s);
const app = $('#app'), dialog = $('#dialog');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id = () => crypto.randomUUID?.() || Math.random().toString(36).slice(2);
const days = demoDays();
const titles = ['Serviço','Barbeiro','Horário','Seus dados'];
const key = 'tazz.agenda.demo.v1';
let records = [];
try { records = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
if (!Array.isArray(records)) records = [];
function save() { try { localStorage.setItem(key, JSON.stringify(records)); } catch {} }
const blank = () => ({service:'',pref:'',day:days[0],start:null,barber:'',name:'',phone:'',email:'',edit:'',origin:'site'});
let draft = blank(), category = 'cabelo', week = 0, notice = '';
let deskDay = days[0], deskBarber = '', currentStep = 0;
const item = () => services.find(s => s.id === draft.service);
const nameOf = b => BARBEIROS.find(p => p.id === b)?.nome || 'A escolher';
const stepRoute = n => ['inicio','barbeiro','horario','dados'][n];
const button = (act, label, cls='secondary', attrs='') => `<button type="button" data-act="${act}" class="${cls}" ${attrs}>${label}</button>`;
const opt = (v,label,sel) => `<option value="${esc(v)}" ${v === sel ? 'selected':''}>${esc(label)}</option>`;
const heading = (title,sub='') => `<div class="section-head"><div><h2 tabindex="-1">${title}</h2>${sub ? `<p class="sub">${sub}</p>`:''}</div></div>`;
const msg = () => notice ? `<p role="status" class="note">${esc(notice)}</p>` : '';
function go(route) {
  if (location.hash.slice(1) === route) render(true);
  else location.hash = route;
}
function modal(title, html) {
  $('#dialog-body').innerHTML = `<h3>${title}</h3>${html}`;
  if (!dialog.open) dialog.showModal();
}
function help() {
  modal('Falar com a Kelly',`<p>Na versão final, este botão abre o WhatsApp da recepção com a mensagem pronta para você enviar.</p><p class="note">Oi, Kelly! Queria saber mais sobre ${esc(item()?.nome || 'o meu horário na Tazz')}.</p>${button('close','Voltar à demonstração','primary')}`);
}
const shapes = {
  cabelo:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="m8.3 8.2 12 11M8.3 15.8 20.3 5"/>',
  barba:'<path d="M5 5h14l-2 6H7zM10 11v8a2 2 0 0 0 4 0v-8M7 8h10"/>',
  combos:'<circle cx="5" cy="5" r="2.5"/><circle cx="5" cy="16" r="2.5"/><path d="m7 7 10 9M7 14 18 4M14 20h7m-5-3v3m3-3v3"/>',
  tratamentos:'<path d="M8 8h8l2 3v9H6v-9zM10 8V4h7m-5 0v4M9 14h6"/>',
  detalhes:'<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z"/>'
};
function tile(cat) {return `<svg viewBox="0 0 24 24" aria-hidden="true">${shapes[cat]}</svg>`;}
function choice(act, value, icon, title, desc, amount, selected=false) {
  return `<button type="button" data-act="${act}" data-value="${esc(value)}" aria-pressed="${selected}" class="choice ${selected?'selected':''}"><span class="tile">${icon}</span><span class="choice-body"><strong>${esc(title)}</strong><small>${esc(desc)}</small></span><span class="choice-pricing">${esc(amount)}<i class="radio" aria-hidden="true"></i></span></button>`;
}
function summary(s=item(), d=draft, final=false) {
  const b=d.barber || (d.pref!=='qualquer' && d.pref);
  const val=final ? d.value : price(s,b);
  const row=(k,v,step)=>`<div><dt>${k}</dt><dd>${!final && v && !d.edit ? button('jump',esc(v),'',`data-value="${step}" aria-label="Alterar ${k}"`):esc(v || 'A escolher')}</dd></div>`;
  return `<aside class="receipt"><div class="paper"><div class="paper-head"><span class="kicker">Tazz Social Club</span></div><p class="ticket-title">${final?'Bilhete de agendamento':'Seu bilhete'}</p><dl>${row('Serviço',s?.nome,0)}${row('Barbeiro',b ? nameOf(b) : d.pref==='qualquer'?'Qualquer barbeiro':'',1)}${row('Dia',d.start!==null ? dateLabel(d.day,{day:'2-digit',month:'short'}):'',2)}${row('Horário',d.start!==null && s ? clock(d.start)+' – '+clock(d.start+s.min):'',2)}</dl><div class="paper-total"><b>Total</b><span class="amount">${typeof val==='number'?money(val):s?priceLabel(s):'—'}</span></div></div><div class="help">${button('help','Falar com a Kelly','quiet')}</div></aside>`;
}
function navButtons(n, ready, label='Continuar') {
  return `<div class="nextbar">${n ? button('back','Voltar','secondary'): '<span></span>'}${button('next',label,'primary',ready?'':'disabled')}</div>`;
}
function serviceView() {
  const visible=services.filter(s=>s.category===category && (!provider(draft.pref) || s.unico || price(s,draft.pref) !== undefined));
  return heading('Escolha seu serviço',provider(draft.pref)?'Com '+nameOf(draft.pref)+'.':'Veja a duração e o valor de cada atendimento.')+ (provider(draft.pref)?button('allbarbers','Ver serviços de toda a equipe','quiet'):'')+
    `<div class="tabs" aria-label="Categorias">${CATEGORIAS.map(c=>button('category',esc(c.label),category===c.id?'active':'',`data-value="${c.id}" aria-pressed="${category===c.id}"`)).join('')}</div>
    <div class="choices">${visible.map(s=>choice('service',s.id,tile(s.category),s.nome,s.min+' min'+(s.desc?' · '+s.desc:''),provider(draft.pref)&&eligible(s,draft.pref)?money(price(s,draft.pref)):priceLabel(s),draft.service===s.id)).join('') || '<p class="empty">Nenhum serviço nesta categoria para este barbeiro.</p>'}</div>`+navButtons(0,!!item());
}
function barberView() {
  const s=item();
  return heading('Quem vai atender você?',s.nome+' · '+s.min+' min')+`<div class="choices">`+
    choice('pref','qualquer','✳','Qualquer barbeiro','Ver o primeiro horário entre os disponíveis.',priceLabel(s),draft.pref==='qualquer')+
    PROFISSIONAIS.filter(p=>price(s,p.id)!==undefined).map(p=>choice('pref',p.id,p.nome.slice(0,1),nameOf(p.id),p.papel,eligible(s,p.id)?money(price(s,p.id)):'Consultar Kelly',draft.pref===p.id)).join('')+'</div>'+navButtons(1,!!draft.pref);
}
function available(day) {return slots(day,item(),draft.pref,records,draft.edit);}
function selectFirstDay() {
  draft.day=days.find(d=>available(d).length) || days[0];
  week=Math.floor(days.indexOf(draft.day)/7);
}
function scheduleView() {
  const all=available(draft.day), times=[...new Set(all.map(x=>x.start))];
  const section=(label, hours)=>hours.length?`<h3 class="group-title">${label}</h3><div class="times">${hours.map(t=>button('time',clock(t),draft.start===t?'slot active':'slot',`data-value="${t}" aria-pressed="${draft.start===t}"`)).join('')}</div>`:'';
  const candidates=all.filter(x=>x.start===draft.start);
  return heading(draft.edit?'Escolha o novo horário':'Escolha dia e horário','Horário de Paranaguá · '+item().min+' min de atendimento.')+
    `<div class="cardline"><b>${dateLabel(days[week*7],{day:'numeric',month:'short'})} – ${dateLabel(days[Math.min(week*7+6,days.length-1)],{day:'numeric',month:'short'})}</b><div>${button('prevweek','‹','secondary',`aria-label="Semana anterior" ${week===0?'disabled':''}`)} ${button('nextweek','›','secondary',`aria-label="Próxima semana" ${week*7+7>=days.length?'disabled':''}`)}</div></div>
    <div class="grid-days">${days.slice(week*7,week*7+7).map(d=>button('day',`<span>${dateLabel(d,{weekday:'short'})}</span><strong>${d.slice(-2)}</strong>`,draft.day===d?'day active':'day',`data-value="${d}" aria-pressed="${draft.day===d}" aria-label="${dateLabel(d)}"`)).join('')}</div>`+
    (times.length?section('Manhã',times.filter(t=>t<720))+section('Tarde',times.filter(t=>t>=720)):`<p class="note">Sem horários disponíveis neste dia.</p>${button('nextday','Buscar próxima data livre')}`)+
    (candidates.length?`<h3 class="group-title">Atendimento das ${clock(draft.start)} às ${clock(draft.start+item().min)}</h3><div class="times">${candidates.map(c=>button('assign',esc(nameOf(c.barber))+' · '+money(c.value),draft.barber===c.barber?'chip active':'chip',`data-value="${c.barber}" aria-pressed="${draft.barber===c.barber}"`)).join('')}</div>`:'')+
    navButtons(2,draft.start!==null && !!draft.barber,draft.edit?'Revisar alteração':'Continuar');
}
function dataView() {
  if(draft.edit) return heading('Revisar alteração')+`<p class="panel">Seu horário atual continua reservado até você confirmar a mudança para <b>${dateLabel(draft.day)}, às ${clock(draft.start)}</b>, com ${esc(nameOf(draft.barber))}.</p><div class="nextbar">${button('back','Voltar')}${button('confirm','Confirmar remarcação','primary')}</div>`;
  return heading('Seus dados','Use dados fictícios para experimentar.')+`<form id="details"><div class="fields"><label>Nome<input name="name" required maxlength="65" value="${esc(draft.name)}" placeholder="Como podemos chamar você?"></label><label>WhatsApp com DDD<input name="phone" type="tel" required maxlength="20" value="${esc(draft.phone)}" placeholder="(41) 99999-0000"></label><label>E-mail (opcional)<input name="email" type="email" maxlength="120" value="${esc(draft.email)}" placeholder="voce@exemplo.com"></label></div><p class="form-note">O total é ${money(price(item(),draft.barber))}. Nenhuma cobrança ou mensagem será enviada.</p>${button('sample','Usar dados de exemplo','quiet')}<div class="nextbar">${button('back','Voltar')}<button class="primary">Confirmar por ${money(price(item(),draft.barber))}</button></div></form>`;
}
function booked(r) {
  const s=services.find(x=>x.id===r.service), canceled=r.status==='cancelado';
  return `<div class="layout"><section>${heading(canceled?'Horário cancelado':'Seu horário está marcado',canceled?'A vaga foi liberada nesta demonstração.':'Confirmação da reserva demonstrativa.')}<div class="panel"><span class="kicker">Reserva ${esc(r.id.slice(0,8).toUpperCase())}</span><h3 class="confirm-title">${esc(s.nome)} com ${esc(nameOf(r.barber))}</h3><p>${dateLabel(r.day)} · ${clock(r.start)} às ${clock(r.start+r.duration)}</p><p class="form-note">Av. Gov. Bento Munhoz da Rocha Neto, 43<br>Vila Itiberê · Paranaguá, PR</p><div class="ticket-actions">${canceled?'':button('reschedule','Remarcar','primary')+button('cancel','Cancelar horário')+button('ics','Adicionar à minha agenda')+button('copy','Copiar link do bilhete')}</div></div><div class="nextbar">${button('restart','Novo agendamento','quiet')}${button('desk','Ver na recepção','quiet')}</div></section>${summary(s,r,true)}</div>`;
}
function reception() {
  const entries=appointments(deskDay,records).filter(r=>!deskBarber || r.barber===deskBarber);
  return `<section class="desk">${heading('Agenda da recepção','Visão da Kelly · atendimentos e bloqueios de exemplo.')}<div class="filters"><label>Dia<select id="desk-day">${days.map(d=>opt(d,dateLabel(d,{weekday:'short',day:'numeric',month:'short'}),deskDay)).join('')}</select></label><label>Barbeiro<select id="desk-barber">${opt('','Toda a equipe',deskBarber)}${PROFISSIONAIS.map(p=>opt(p.id,p.nome,deskBarber)).join('')}</select></label>${button('manual','Marcar para cliente','primary')}${button('block','Bloquear horário')}</div><div class="panel">${entries.map(r=>`<div class="agenda-row"><strong>${clock(r.start)}<small>até ${clock(r.start+r.duration)}</small></strong><div><b>${esc(r.label)}</b><small>${esc(nameOf(r.barber))}${r.name?' · '+esc(r.name):''}</small></div>${r.kind==='bloqueio'?button('unblock','Liberar','secondary',`data-value="${esc(r.id)}"`):r.id?`<div>${button('open','Ver bilhete','secondary',`data-value="${esc(r.id)}"`)} ${button('reminder',r.reminded?'Lembrete visto':'Ver lembrete','quiet',`data-value="${esc(r.id)}"`)}</div>`:'<small>Exemplo</small>'}</div>`).join('') || '<p class="empty">Nenhum atendimento neste dia.</p>'}</div></section>`;
}
function initQuery() {
  const q=new URLSearchParams(location.search), s=services.find(x=>x.id===q.get('servico')), b=provider(q.get('barbeiro'));
  if(b) draft.pref=b.id;
  if(s) {draft.service=s.id;category=s.category;}
  if(!location.hash && s && !s.unico && (!b || eligible(s,b.id))) {
    if(b) selectFirstDay();
    history.replaceState(null,'','#'+(b?'horario':'barbeiro'));
  } else if(s?.unico || (s && b && !eligible(s,b.id))) notice='Este atendimento precisa ser combinado com a Kelly.';
}
function render(focus=false) {
  const route=location.hash.slice(1)||'inicio';
  const r=records.find(x=>'bilhete/'+x.id===route);
  document.querySelectorAll('.mast nav a').forEach((a,i)=>a.toggleAttribute('aria-current',i===Number(route==='recepcao')));
  if(route==='recepcao') app.innerHTML=reception();
  else if(route.startsWith('bilhete/')) app.innerHTML=r?booked(r):`<section class="desk">${heading('Bilhete indisponível','Os bilhetes de demonstração ficam neste navegador.')}${button('restart','Novo agendamento','primary')}</section>`;
  else {
    let n=Math.max(0,['inicio','barbeiro','horario','dados'].indexOf(route));
    if(!item() || item().unico) n=0;
    if(n>=2 && !draft.pref) n=1;
    if(n===3 && (!draft.barber || draft.start===null)) n=2;
    currentStep=n;
    app.innerHTML=`<ol class="progress" aria-label="Etapas">${titles.map((t,i)=>`<li class="step ${i===n?'on':i<n?'done':''}" ${i===n?'aria-current="step"':''}><small>${i<n?'✓':i+1}</small><b>${t}</b></li>`).join('')}</ol><div class="layout"><section>${msg()}${[serviceView,barberView,scheduleView,dataView][n]()}</section>${summary()}</div>`;
  }
  if(focus) {const heading=app.querySelector('h2');heading?.focus({preventScroll:true});if(app.getBoundingClientRect().top<0) app.scrollIntoView({block:'start'});}
}
function confirm() {
  const s=item(), availableNow=available(draft.day);
  if(!availableNow.some(x=>x.start===draft.start && x.barber===draft.barber)) {
    notice='Esse horário ficou indisponível. Escolha outra opção.';draft.start=null;draft.barber='';go('horario');return;
  }
  let r=records.find(x=>x.id===draft.edit);
  if(!r){r={id:id(),kind:'reserva',status:'confirmado'};records.push(r);}
  Object.assign(r,{day:draft.day,start:draft.start,barber:draft.barber,duration:s.min,service:s.id,label:s.nome,value:price(s,draft.barber),name:draft.name,origin:draft.origin,reminded:false});
  save();deskDay=r.day;notice='';draft=blank();go('bilhete/'+r.id);
}
function blockDialog() {
  modal('Bloquear horário',`<p>${dateLabel(deskDay)}</p><form id="block-form" class="fields"><label>Profissional<select name="barber">${PROFISSIONAIS.map(p=>opt(p.id,p.nome,deskBarber)).join('')}</select></label><label>Início<input type="time" name="start" value="14:00" required></label><label>Fim<input type="time" name="end" value="15:00" required></label><label>Motivo<input name="reason" value="Bloqueado" maxlength="40" required></label><button class="primary">Salvar bloqueio</button><p role="status" id="block-msg"></p></form>`);
}
function exportCalendar(r) {
  const stamp=m=>r.day.replaceAll('-','')+'T'+clock(m).replace(':','')+'00';
  const now=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tazz//Demo//PT-BR','BEGIN:VEVENT','UID:'+r.id+'@demo.tazz','DTSTAMP:'+now,'DTSTART;TZID=America/Sao_Paulo:'+stamp(r.start),'DTEND;TZID=America/Sao_Paulo:'+stamp(r.start+r.duration),'SUMMARY:Demonstração Tazz - '+r.label,'LOCATION:Tazz Social Club - Paranaguá','END:VEVENT','END:VCALENDAR'];
  const url=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='tazz-demonstracao.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function restart(origin='site') {draft=blank();draft.origin=origin;category='cabelo';notice='';go('inicio');}
document.addEventListener('input',e=>{if(e.target.closest('#details'))draft[e.target.name]=e.target.value;});
document.addEventListener('change',e=>{
  if(e.target.id==='desk-day') {deskDay=e.target.value;render();}
  if(e.target.id==='desk-barber') {deskBarber=e.target.value;render();}
});
document.addEventListener('submit',e=>{
  if(e.target.id==='details') {
    e.preventDefault();const form=e.target;
    if(!draft.name.trim()){form.elements.name.setCustomValidity('Informe seu nome.');form.elements.name.reportValidity();form.elements.name.setCustomValidity('');return;}
    if(!/^\d{10,13}$/.test(draft.phone.replace(/\D/g,''))){form.elements.phone.setCustomValidity('Informe o número com DDD.');form.elements.phone.reportValidity();form.elements.phone.setCustomValidity('');return;}
    confirm();
  }
  if(e.target.id==='block-form') {
    e.preventDefault();const data=new FormData(e.target), toMinute=x=>Number(x.slice(0,2))*60+Number(x.slice(3));
    const start=toMinute(data.get('start')),end=toMinute(data.get('end')),barber=data.get('barber');
    if(end<=start || appointments(deskDay,records).some(r=>r.barber===barber && r.start<end && start<r.start+r.duration)) {$('#block-msg').textContent='Escolha um intervalo livre com fim após o início.';return;}
    records.push({id:id(),kind:'bloqueio',day:deskDay,start,duration:end-start,barber,label:data.get('reason')});save();dialog.close();render();
  }
});
document.addEventListener('click',async e=>{
  const newLink=e.target.closest('[data-new]');
  if(newLink){e.preventDefault();restart();return;}
  const el=e.target.closest('[data-act]');if(!el)return;
  const {act,value:v}=el.dataset,r=records.find(x=>'#bilhete/'+x.id===location.hash);
  if(act==='help'){help();return;}
  if(act==='close'){dialog.close();return;}
  notice='';
  switch(act) {
    case 'allbarbers': draft.pref='';draft.start=null;draft.barber='';break;
    case 'category': category=v;break;
    case 'service': {
      const s=services.find(x=>x.id===v);
      if(s.unico || (provider(draft.pref) && price(s,draft.pref)==='consultar')) {modal('Consultar atendimento',`<p>${esc(s.nome)} · ${s.min} min. A Kelly confirma o profissional e o valor com você.</p>${button('help','Ver conversa de exemplo','primary')}`);return;}
      if(draft.service!==v){draft.service=v;draft.start=null;draft.barber='';}break;
    }
    case 'pref':
      if(v!=='qualquer' && !eligible(item(),v)){help();return;}
      if(draft.pref!==v){draft.pref=v;draft.start=null;draft.barber='';}break;
    case 'next':
      if(currentStep===0 && item()?.unico){help();return;}
      if(currentStep===0 && provider(draft.pref) && !eligible(item(),draft.pref)){help();return;}
      if(currentStep===1 || (currentStep===0 && provider(draft.pref))){if(draft.start===null)selectFirstDay();go('horario');return;}
      go(stepRoute(currentStep+1));return;
    case 'back': if(draft.edit && currentStep===2){go('bilhete/'+draft.edit);return;}go(stepRoute(Math.max(0,currentStep-1)));return;
    case 'jump': go(stepRoute(Number(v)));return;
    case 'prevweek': case 'nextweek': week+=act==='prevweek'?-1:1;draft.day=days[week*7];draft.start=null;draft.barber='';break;
    case 'day': draft.day=v;draft.start=null;draft.barber='';break;
    case 'nextday': {const next=days.find(d=>d>draft.day && available(d).length);if(next){draft.day=next;week=Math.floor(days.indexOf(next)/7);}else notice='Nenhuma vaga nas próximas datas desta demonstração.';break;}
    case 'time': draft.start=Number(v);draft.barber=available(draft.day).find(x=>x.start===draft.start)?.barber || '';break;
    case 'assign': draft.barber=v;break;
    case 'sample': Object.assign(draft,{name:'Alex Silva',phone:'(41) 99999-0000',email:'alex@example.com'});break;
    case 'confirm': confirm();return;
    case 'restart': restart();return;
    case 'desk': if(r)deskDay=r.day;go('recepcao');return;
    case 'manual': restart('recepcao');draft.pref=deskBarber;render();return;
    case 'block': blockDialog();return;
    case 'unblock': records=records.filter(x=>x.id!==v);save();break;
    case 'open': go('bilhete/'+v);return;
    case 'reminder': {const b=records.find(x=>x.id===v);modal('Prévia do lembrete',`<p>Oi, ${esc(b.name)}! Seu horário na Tazz é ${dateLabel(b.day)}, às ${clock(b.start)}, com ${esc(nameOf(b.barber))}.</p><p class="form-note">Exemplo da mensagem que a Kelly enviaria pelo WhatsApp.</p>${button('close','Fechar','primary')}`);b.reminded=true;save();render();return;}
    case 'reschedule': draft={...blank(),...r,edit:r.id,pref:r.barber,start:null,barber:''};week=Math.max(0,Math.floor(days.indexOf(draft.day)/7));go('horario');return;
    case 'cancel': modal('Cancelar este horário?',`<p>${esc(r.label)} com ${esc(nameOf(r.barber))} · ${dateLabel(r.day)}, às ${clock(r.start)}.</p><div class="ticket-actions">${button('close','Manter horário')}${button('cancelYes','Sim, cancelar','primary')}</div>`);return;
    case 'cancelYes': r.status='cancelado';save();dialog.close();break;
    case 'ics': exportCalendar(r);return;
    case 'copy': {
      const field='<input aria-label="Link do bilhete" readonly value="'+esc(location.href)+'">';
      try{await navigator.clipboard.writeText(location.href);modal('Link copiado','<p>O bilhete de demonstração abre neste navegador.</p>');}
      catch{modal('Copiar link do bilhete','<p>Selecione e copie o endereço. O bilhete abre neste navegador.</p>'+field);}
      return;
    }
  }
  render();
  const control=[...app.querySelectorAll('[data-act]')].find(node=>node.dataset.act===act && node.dataset.value===v);
  control?.focus({preventScroll:true});
});
window.addEventListener('hashchange',()=>render(true));
window.addEventListener('storage',e=>{if(e.key===key){try{records=JSON.parse(e.newValue||'[]');render();}catch{}}});
initQuery();render();
if(notice && item() && !location.hash.startsWith('#bilhete/')) help();
