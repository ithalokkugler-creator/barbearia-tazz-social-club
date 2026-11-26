// Fontes e estilos compartilhados pelas telas do agendamento v2.
import '@fontsource-variable/anybody/standard.css';
import '@fontsource-variable/manrope/index.css';
import '@fontsource/montserrat/600.css';
import '@fontsource/montserrat/700.css';
import '@fontsource/instrument-serif/400-italic.css';
import '../styles/tokens.css';
import './agenda.css';
import './agenda-equipe.css';
import './agenda-stats.css';

const p = new URLSearchParams(location.search);
if (p.has('embed')) document.documentElement.classList.add('embed');
