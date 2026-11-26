// =====================================================================
//  FOTOS DO SITE — troque aqui quando chegarem as fotos oficiais.
//  1. Coloque o arquivo em  public/fotos/  (ex.: public/fotos/herivelto.jpg)
//  2. Aponte o slot para ele (ex.: equipeHerivelto: '/fotos/herivelto.jpg')
//  null = o site mostra um espaço reservado elegante (monograma/ícone).
//  Hoje quase tudo vem de recortes da foto do salão enviada pelo cliente.
// =====================================================================
export const FOTOS = {
  // S2 — História (ideal: retrato do Herivelto trabalhando, 3:4)
  historiaRetrato: '/fotos/indice-equipe.webp',

  // S3 — Índice (imagens que aparecem no espelho ao passar o mouse, 3:4)
  // Versões melhoradas no Gemini a partir da foto do salão (mesma composição, mais nitidez)
  indiceServicos: '/fotos/indice-servicos.webp',
  indiceEquipe: '/fotos/indice-equipe.webp',
  indiceRitual: '/fotos/indice-ritual.webp',
  indiceParede: '/fotos/indice-parede.webp',
  indiceExperience: '/fotos/indice-experience.webp',

  // S6 — Equipe (retratos 3:4 de cada um na sua estação)
  equipeHerivelto: null,
  equipeEmerson: null,
  equipeIan: null,
  equipeLucas: null,

  // S12 — Visite ("Senta que [cadeiras] a casa é sua")
  visiteCadeira1: '/fotos/indice-servicos.webp',
  visiteCadeira2: '/fotos/cadeira-centro.webp',
  visiteCadeira3: '/fotos/indice-ritual.webp',
};

// S8 — A Parede: quadros da galeria (posições em uma parede de 2400×1300 px no desktop).
// moldura: 'preta' | 'salvia' | 'madeira' | 'ouro'
export const PAREDE = [
  { src: '/fotos/luminarias.webp', legenda: 'Pendentes de esmalte verde sobre o tijolo', w: 330, h: 300, x: 180, y: 150, moldura: 'salvia', rot: -1.5 },
  { src: '/fotos/indice-equipe.webp', legenda: 'O espelho e a plaquinha de cada barbeiro', w: 260, h: 346, x: 580, y: 90, moldura: 'preta', rot: 1 },
  { src: '/fotos/indice-parede.webp', legenda: 'A parede de quadros da casa', w: 300, h: 400, x: 940, y: 110, moldura: 'ouro', rot: -0.8 },
  { src: '/fotos/indice-ritual.webp', legenda: 'Couro conhaque e cromado', w: 270, h: 358, x: 1380, y: 110, moldura: 'madeira', rot: 1.6 },
  { src: '/fotos/teto-spots.webp', legenda: 'Os spots que acendem a casa', w: 460, h: 140, x: 1730, y: 160, moldura: 'preta', rot: 0.6 },
  { src: '/fotos/tijolo-toalhas.webp', legenda: 'Toalhas prontas para o ritual', w: 260, h: 238, x: 1800, y: 400, moldura: 'salvia', rot: -2 },
  { src: '/fotos/indice-experience.webp', legenda: 'Estação central', w: 280, h: 354, x: 100, y: 560, moldura: 'madeira', rot: 1.2 },
  { src: '/fotos/indice-servicos.webp', legenda: 'A cadeira espera por você', w: 270, h: 360, x: 470, y: 560, moldura: 'ouro', rot: -1.2 },
  { src: '/fotos/espelho-social.webp', legenda: 'O letreiro refletido no espelho', w: 240, h: 360, x: 830, y: 600, moldura: 'salvia', rot: 0.8 },
  { src: '/fotos/piso.webp', legenda: 'Piso de madeira escura', w: 420, h: 192, x: 1160, y: 620, moldura: 'preta', rot: -0.6 },
  { src: '/fotos/lavatorio.webp', legenda: 'Lavatório', w: 280, h: 177, x: 1170, y: 880, moldura: 'madeira', rot: 1.4 },
  { src: '/fotos/cadeira-centro.webp', legenda: 'Cadeira do meio', w: 220, h: 293, x: 1640, y: 720, moldura: 'preta', rot: -1.6 },
  { src: '/fotos/bancada.webp', legenda: 'Bancada e produtos', w: 230, h: 197, x: 1960, y: 760, moldura: 'ouro', rot: 2 },
];
