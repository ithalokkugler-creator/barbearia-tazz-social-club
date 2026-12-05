// Serviços e valores — capturados do AppBarber em 23/11/2026.
// Preço em reais por profissional. Ausente = o profissional não oferece pelo app.
// "consultar" = valor sob consulta.
// "unico" = mesmo valor com qualquer profissional (a agenda oferece com os quatro).
// ⚠ A CONFIRMAR COM A TAZZ: se algum desses serviços for só com um profissional, troque
// "unico" por "precos" com quem faz.
export const PROFISSIONAIS = [
  { id: 'ian', nome: 'Ian', papel: 'Barbeiro' },
  { id: 'lucas', nome: 'Lucas', papel: 'Barbeiro' },
  { id: 'emerson', nome: 'Emerson', papel: 'Barbeiro' },
  { id: 'herivelto', nome: 'Herivelto Tazz', papel: 'Fundador' },
];

export const CATEGORIAS = [
  {
    id: 'cabelo',
    label: 'Cabelo',
    itens: [
      { nome: 'Corte', desc: 'Clássicos, degradês e cabelos longos.', min: 45, precos: { ian: 60, lucas: 60, emerson: 80, herivelto: 120 } },
      { nome: 'Corte infantil', desc: 'Com técnicas de entretenimento e interação.', min: 45, precos: { ian: 60, lucas: 60, emerson: 80 } },
      { nome: 'Pezinho', desc: 'Acabamento nas laterais, caimento e encaixe.', min: 15, precos: { ian: 30, lucas: 30, emerson: 50, herivelto: 80 } },
      { nome: 'Desenho simples', min: 30, precos: { ian: 20, lucas: 20 } },
      { nome: 'Cabelo maluco', desc: 'Penteado e/ou coloração spray.', min: 30, precos: { ian: 30, lucas: 30 } },
    ],
  },
  {
    id: 'barba',
    label: 'Barba',
    itens: [
      { nome: 'Barba', desc: 'Alinhamento na máquina e gel shaver.', min: 45, precos: { ian: 60, lucas: 60, emerson: 'consultar', herivelto: 100 } },
      { nome: 'Barba tradicional Tazz + pezinho', desc: 'O ritual completo com navalha.', min: 45, precos: { herivelto: 180 } },
      { nome: 'Limpeza de barba', desc: 'Navalha e gel shaver, sem máquina nem tesoura.', min: 30, precos: { herivelto: 60 } },
      { nome: 'Bigode', desc: 'Alinhamento e desenho.', min: 15, precos: { ian: 25, lucas: 25 } },
      { nome: 'Camuflagem de barba', min: 30, precos: { ian: 30, lucas: 30 } },
    ],
  },
  {
    id: 'combos',
    label: 'Combos',
    itens: [
      { nome: 'Corte + barba', desc: 'Barba tradicional com toalha quente.', min: 75, precos: { ian: 120, lucas: 120, emerson: 160, herivelto: 220 } },
      { nome: 'Combo express', desc: 'Corte + barba express com gel shaver.', min: 45, precos: { ian: 100, lucas: 100, emerson: 150 } },
    ],
  },
  {
    id: 'tratamentos',
    label: 'Tratamentos',
    itens: [
      { nome: 'Abordagem visagista', desc: 'Estudo completo do rosto e do estilo.', min: 105, unico: 300 },
      { nome: 'Escova marroquina', desc: 'Progressiva marroquina.', min: 60, precos: { ian: 80, lucas: 80, herivelto: 120 } },
      { nome: 'Selagem', min: 45, unico: 80 },
      { nome: 'Limpeza de pele', desc: 'Máscara e cuidados.', min: 45, unico: 60 },
      { nome: 'Hidratação', min: 15, unico: 30 },
    ],
  },
  {
    id: 'detalhes',
    label: 'Detalhes',
    itens: [
      { nome: 'Sobrancelha', min: 15, unico: 20 },
      { nome: 'Depilação de nariz', min: 15, unico: 30 },
      { nome: 'Depilação de orelha', min: 15, unico: 30 },
    ],
  },
];
