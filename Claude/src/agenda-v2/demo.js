// Palco da demonstração: celular do cliente + celular do barbeiro, lado a lado.
import './estilo.js';
import { api } from './api-demo.js';

const $ = (s) => document.querySelector(s);
const celulares = $('#celulares');
const ifCliente = $('#if-cliente');
const ifEquipe = $('#if-equipe');
const sel = $('#sel-equipe');

// Cabe na altura da tela
function ajustar() {
  const disponivel = window.innerHeight - 140;
  // clientWidth não conta a barra de rolagem: assim o celular não estoura a tela
  const largura = document.documentElement.clientWidth;
  const s = Math.max(0.55, Math.min(1, disponivel / 822, (largura - 40) / 412));
  celulares.style.setProperty('--s', s.toFixed(3));
}
ajustar();
window.addEventListener('resize', ajustar);

sel.addEventListener('change', () => {
  ifEquipe.src = `/agendar-v2/barbeiro.html?quem=${sel.value}&embed=1`;
});

$('#reiniciar').addEventListener('click', () => {
  if (!confirm('Apagar tudo o que foi marcado nesta demonstração?')) return;
  api.reiniciar();
  ifCliente.src = '/agendar-v2/?embed=1';
  ifEquipe.src = `/agendar-v2/barbeiro.html?quem=${sel.value}&embed=1`;
});

// No celular de verdade (tela estreita): abas, com bolinha quando chega horário novo
const badge = document.querySelector('[data-ver="equipe"] b');
document.querySelectorAll('.abas-palco [data-ver]').forEach((b) =>
  b.addEventListener('click', () => {
    celulares.dataset.ver = b.dataset.ver;
    document.querySelectorAll('.abas-palco [data-ver]').forEach((x) => x.setAttribute('aria-selected', x === b));
    if (b.dataset.ver === 'equipe') badge.hidden = true;
  }),
);
api.aoMudar((m) => {
  if (m?.tipo === 'nova' && celulares.dataset.ver === 'cliente') badge.hidden = false;
});
