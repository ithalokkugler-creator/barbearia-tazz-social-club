// Links e dados gerais da Tazz. Altere aqui e o site inteiro acompanha.
const WHATS = '5541998037006';
export const whatsTexto = (texto) => `https://wa.me/${WHATS}?text=${encodeURIComponent(texto)}`;

export const LINKS = {
  agendar: '/agendar-v2/',
  // Mensagem neutra: serve para dúvida, valor sob consulta, estacionamento etc.
  whatsapp: whatsTexto('Olá, Tazz! Vim pelo site.'),
  // Mesmo ponto usado no bilhete do agendamento (coordenada exata da porta).
  mapa: 'https://www.google.com/maps/search/?api=1&query=-25.55922699%2C-48.55940628',
  instagram: 'https://www.instagram.com/tazzsocialclub/',
  facebook: 'https://www.facebook.com/tazzsocialclub/',
};

// Horário de atendimento — FONTE ÚNICA (status "Aberto agora", lista de horários).
// ⚠ A CONFIRMAR COM O CLIENTE: o Google mostra seg–sex 9h–20h e sáb 9h–14h;
// o AppBarber (usado aqui) mostra seg–sex 9h–19h e sáb 9h–15h.
// Chave = dia da semana (0 = domingo). null = fechado.
export const HORARIO = {
  timezone: 'America/Sao_Paulo',
  semana: {
    0: null,
    1: ['09:00', '19:00'],
    2: ['09:00', '19:00'],
    3: ['09:00', '19:00'],
    4: ['09:00', '19:00'],
    5: ['09:00', '19:00'],
    6: ['09:00', '15:00'],
  },
};

// Ano de fundação. null = a História não mostra o "Desde ...", até o dono confirmar.
export const FUNDACAO = null;

export const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

// Eventos onde a Tazz Experience já esteve (a confirmar com o cliente).
export const EVENTOS = [
  'Show Henrique & Juliano',
  'Lidera · Paranaguá',
  'Eventos corporativos',
  'Festas particulares',
  'Ações de marca',
];
