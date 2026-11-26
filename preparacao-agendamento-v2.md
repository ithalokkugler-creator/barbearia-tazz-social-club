# Agendamento próprio da Tazz — Preparação (versão 2)

*25/11/2026 · documento de preparação + demonstração só de front-end (sem conexão com o Google)*

Este documento explica **o que será construído, como funciona para o cliente e para os barbeiros, e o caminho para, no futuro, ligar tudo ao Google Agenda de verdade**. A demonstração mora em `Claude/agendar-v2/` e não mexe na versão 1 (`Claude/agendar/` e `planejamento-agendamento-tazz.md`), para as duas poderem ser comparadas.

---

## 1. A ideia em uma frase

> O site da Tazz mostra os horários livres de cada barbeiro e reserva na hora. Os horários ficam guardados no **Google Agenda da Tazz**, que funciona como o "banco de dados" e, ao mesmo tempo, como o **painel** que barbeiros e Kelly já sabem usar.

Não há banco de dados próprio, servidor pago nem sistema novo para a equipe aprender. Só existem três peças:

| Peça | O que faz | Onde fica |
|---|---|---|
| **Site (front-end)** | Telas do cliente e do barbeiro | Hospedagem estática atual |
| **Ponte (Apps Script)** | Calcula horários livres, reserva sem duplicar, cancela | Conta Google da Tazz (grátis) |
| **Google Agenda** | Guarda cada horário como um evento, um calendário por barbeiro | Conta Google da Tazz (grátis) |

**Nesta etapa (demonstração)**, a ponte e o Google Agenda são **simulados dentro do navegador**: o que se marca fica salvo só naquele aparelho. O resto já se comporta como no sistema real, inclusive a recusa quando o horário já foi tomado.

---

## 2. Decisões antes de começar

1. **Uma só agenda manda.** O AppBarber não conversa com o site. Se os dois aceitarem reservas, a mesma cadeira será vendida duas vezes. Quando o sistema próprio entrar no ar, o agendamento online do AppBarber precisa ser **desligado**. Fidelidade, assinaturas e caixa podem continuar lá enquanto a Tazz decide.
2. **A Kelly marca pelo mesmo sistema.** Quem chama no WhatsApp é marcado pela Kelly na tela de recepção, que usa a mesma trava do site. Se ela criar o evento direto no Google Agenda, ainda funciona (o site passa a ver aquele horário como ocupado), mas sem a proteção contra dois cliques no mesmo segundo.
3. **Pagamento na barbearia.** O site não cobra. Isso evita contrato com gateway e a parte mais pesada da LGPD.
4. **O cliente não cria conta.** Nome e WhatsApp bastam. Cancelar ou remarcar se faz pelo link pessoal do bilhete.

---

## 3. A experiência do cliente

Endereço da demo: **`/agendar-v2/`**

### Fluxo em 4 passos, numa página só

As etapas ficam empilhadas como uma ficha. Cada escolha feita vira uma linha de resumo ("Barbeiro: Ian · trocar") e a próxima etapa se abre logo abaixo. No celular, o cliente só rola para baixo, sem trocar de tela. No computador, um **bilhete** fixo à direita vai se preenchendo.

| Passo | Pergunta | Detalhes |
|---|---|---|
| **1. Com quem?** | Cartões dos 4 barbeiros + **"Tanto faz"** | Cada cartão mostra a especialidade e "a partir de R$ 60". "Tanto faz" procura o primeiro horário livre entre todos. Começamos pelo barbeiro porque cliente de barbearia costuma ser fiel ao seu. |
| **2. O que vamos fazer?** | Serviços por categoria (Cabelo, Barba, Combos…) | Só aparecem os serviços que aquele barbeiro faz, com o preço **dele** e a duração. "Barba com Emerson" (sob consulta) vira um botão para falar com a Kelly. |
| **3. Quando?** | Faixa de 14 dias + horários | Cada dia mostra um indicador de lotação (bastante, pouco ou nenhum horário). Domingo aparece como "Fechado". Os horários são agrupados em Manhã, Tarde e Fim de tarde, e **só aparecem os que comportam o serviço inteiro**: um combo de 75 min não aparece às 11h30 se o barbeiro almoça ao meio-dia. Num dia sem vaga, o site oferece "próximo dia com horário". |
| **4. Seus dados** | Nome, WhatsApp, observação (opcional) | Uma caixa de consentimento curta (LGPD). Botão "Confirmar · R$ 120". |

### Depois de confirmar: o bilhete

- Um bilhete com as listras da Tazz traz o código (ex.: `TAZZ-7K2F`), o dia, o início e o fim, o serviço, o barbeiro, o valor e o endereço.
- **Adicionar à minha agenda**: baixa um arquivo `.ics`, e o próprio celular do cliente lembra do horário. Funciona sem servidor.
- **Avisar a Tazz no WhatsApp** (opcional): abre uma mensagem pronta para a Kelly.
- **Cancelar horário**: pede confirmação e libera a vaga na hora.
- Na demo, os "Seus próximos horários" ficam guardados no aparelho e aparecem no topo da página.

### Se o horário for tomado enquanto o cliente preenche

A reserva é conferida de novo no momento do "Confirmar". Se outra pessoa (ou a Kelly) pegou o horário, aparece a mensagem *"Esse horário acabou de ser reservado"*. Os dados digitados ficam preservados e o site mostra os horários mais próximos que ainda estão livres. O barbeiro e o preço nunca são trocados sem o cliente escolher de novo.

### Atalhos vindos da página principal

A página aceita os mesmos parâmetros que os links atuais do site já usam:
- `/agendar-v2/?barbeiro=ian` abre com o Ian escolhido;
- `/agendar-v2/?servico=corte-barba&barbeiro=lucas` abre direto no passo 3.

Para apontar o site inteiro para a v2, basta trocar uma linha em `src/data/site.js` (`agendar: '/agendar-v2/'`). **Isso não foi feito**: a decisão entre v1 e v2 é sua.

---

## 4. A experiência do barbeiro e da Kelly

Endereço da demo: **`/agendar-v2/barbeiro.html`**

No sistema real, há dois jeitos de o barbeiro ver a agenda, e os dois leem o mesmo Google Agenda:
- **(a) App do Google Agenda no celular**, sem nada para instalar além do que ele já tem. O aviso de "novo evento" é a notificação do próprio Google.
- **(b) Esta página da Tazz**, protegida por senha, que mostra o dia de um jeito mais "barbearia": cliente, serviço, valor e botão de WhatsApp.

A demo mostra a opção (b):

| Recurso | Como funciona |
|---|---|
| **Escolher quem** | Ian, Lucas, Emerson, Herivelto ou **Recepção**, que mostra as 4 cadeiras lado a lado para a Kelly |
| **Dia** | Faixa de dias, com um resumo de três números: os clientes do dia ("6 clientes · 2 atendidos"), o **realizado** em relação ao previsto ("R$ 280 realizado · de R$ 480") e, no terceiro, o que pede ação: "**2 a fechar · toque**" (leva ao primeiro pendente) ou, sem pendência, o próximo cliente |
| **Abas** | **Agenda**, **Estatísticas** e **Ferramentas** (pendências a fechar, estoque, clientes sumidos e resumo do mês) |
| **Linha do tempo** | Das 9h ao fechamento. Cada atendimento é um bloco do tamanho da sua duração. Almoço e bloqueios aparecem hachurados |
| **Aviso de novo horário** | Quando alguém marca pelo site, chega um aviso no topo ("Novo horário pelo site · João · Corte + barba · sex 10h") e o bloco aparece destacado |
| **Tocar num atendimento** | Mostra os detalhes e oferece **Lembrar pelo WhatsApp** (mensagem pronta), **Cancelar** e a origem (site, recepção) |
| **Bloquear horário** | Almoço, folga, compromisso ou Tazz Experience: some do site na hora |
| **Marcar cliente** (Recepção) | A Kelly abre o mesmo fluxo do cliente, já como recepção |

### O palco da demonstração

Endereço: **`/agendar-v2/demo.html`**

Para mostrar a ideia ao barbeiro, essa página põe **dois celulares lado a lado**: à esquerda o do cliente, à direita o do barbeiro. Roteiro sugerido (o mesmo que aparece na tela do palco):

> **Faça em dia útil, depois das 10h.** O selo **fechar** só aparece depois que o atendimento começa (aos domingos a casa fecha), e o "em cima da hora" precisa de um horário livre entre 1 h e 2 h à frente.

1. No celular do cliente, marque um **Corte + barba com o Ian**.
2. O aviso chega no celular do Ian e o horário entra na agenda dele.
3. No celular do Ian, toque em **+ Novo** e depois em **Bloquear horário**.
4. Volte ao cliente: esses horários **sumiram**.
5. Cancele pelo **bilhete**: a vaga volta para o Ian.
6. Troque o celular da direita para **Recepção** e veja a visão da Kelly.
7. Toque num atendimento de hoje marcado **fechar** → **Atendido**, adicione um **extra** (ex.: sobrancelha) e o pagamento.
8. Abra a aba **Estatísticas**: faturamento do mês, por barbeiro, serviços, extras e horários de pico.
9. No primeiro atendimento do dia de um barbeiro (ex.: **Igor N.** com o Ian, na visita da cortesia), toque em **Atendido**, depois em **Aplicar cortesia**, deixe uma **gorjeta** e **divida o pagamento**. Depois toque em **Pedir avaliação**.
10. Na Recepção, abra **Ferramentas**: **clientes sumidos** com a mensagem pronta, **estoque** e o **resumo do mês**. Em **Estatísticas**, veja a **meta do mês** e a **comissão**.

O botão **"Reiniciar demonstração"** apaga tudo o que foi marcado e volta aos horários de exemplo.

---

## 5. Regras de horário (iguais na demo e no sistema real)

- **Fuso:** `America/Sao_Paulo` em tudo.
- **Expediente:** vem de `src/data/site.js` (hoje seg–sex 9h–19h, sáb 9h–15h, domingo fechado). ⚠ O horário ainda precisa ser confirmado com a Tazz, porque o Google mostra outro.
- **Grade:** os horários começam a cada **15 minutos**.
- **Encaixe:** o serviço inteiro precisa caber antes do próximo compromisso e antes do fechamento.
- **Antecedência mínima:** 60 minutos. **Janela:** 14 dias à frente. As duas são hipóteses a confirmar.
- **"Tanto faz":** mostra o horário mais cedo. No empate, sugere o menor preço e sempre exibe com quem será.
- **Serviços de preço único** (sobrancelha, visagismo…): na demo, todos os barbeiros fazem. ⚠ Falta confirmar quem faz cada um.
- **Almoço:** na demo, 12h–13h em dias de semana. No sistema real, o almoço é apenas um evento recorrente "Almoço" na agenda de cada barbeiro, e cada um ajusta o seu.

---

## 6. Como o front-end está organizado

```
Claude/
├─ agendar-v2/
│  ├─ index.html        ← cliente
│  ├─ barbeiro.html     ← barbeiro / recepção
│  └─ demo.html         ← palco com os dois celulares
└─ src/agenda-v2/
   ├─ catalogo.js       ← serviços, barbeiros e preços (lidos de src/data/)
   ├─ regras.js         ← expediente, cálculo de horários livres (a mesma lógica irá para o Apps Script)
   ├─ api-demo.js       ← "Google Agenda de mentira" (localStorage + aviso entre abas)
   ├─ util.js           ← datas, dinheiro, WhatsApp, arquivo .ics
   ├─ cliente.js        ← tela do cliente
   ├─ barbeiro.js       ← tela do barbeiro (3 abas: Agenda, Estatísticas e Ferramentas; botão "+ Novo")
   ├─ fechamento.js     ← fechar atendimento (atendido/faltou, extras, produtos, pagamento)
   ├─ clientes.js       ← regras puras: fidelidade, clientes sumidos e mensagens de WhatsApp
   ├─ rotinas.js        ← textos das rotinas (lista das 20h para a Kelly, resumo do mês para o dono)
   ├─ estatisticas.js   ← cálculos das estatísticas (sem navegador)
   ├─ estatisticas-ui.js← aba Estatísticas (gráficos, ranking, mapa de calor, exportar CSV)
   ├─ ferramentas-ui.js ← aba Ferramentas (pendências, estoque, clientes sumidos, resumo do mês)
   ├─ demo.js           ← palco
   ├─ estilo.js         ← fontes + estilos compartilhados
   ├─ agenda.css        ← visual do cliente (usa as cores e fontes do site)
   ├─ agenda-equipe.css ← visual da agenda da equipe e do palco
   └─ agenda-stats.css  ← visual do fechamento e das estatísticas
```

**O ponto-chave para o futuro:** as telas nunca falam com o armazenamento diretamente. Elas chamam funções como `api.horarios()`, `api.reservar()`, `api.cancelar()`, `api.eventos()` e `api.bloquear()`. Hoje elas estão em `api-demo.js`. Para ligar ao Google, cria-se um `api-google.js` **com as mesmas funções**, que chama a ponte pela internet, e as telas continuam iguais.

**Visual:** fundo escuro da casa (`--preto-parede`), texto em papel (`--papel`), seleção em âmbar (`--luz-ambar`), listras vermelha e azul no bilhete, Anybody nos títulos, Manrope nos textos e Montserrat nos rótulos. A v2 é escura, como a página principal. A v1 é clara.

---

## 7. LGPD

- **O que se coleta:** nome, WhatsApp e uma observação opcional. Nada de CPF, data de nascimento ou e-mail obrigatório.
- **Para quê:** identificar o cliente no horário e avisá-lo de mudanças. Isso está escrito ao lado da caixa de consentimento.
- **Onde fica:** na descrição privada do evento, no Google Agenda da Tazz. Só a conta da Tazz e quem ela autorizar enxergam.
- **Por quanto tempo:** sugestão de que a ponte apague nome e telefone dos eventos com mais de 90 dias (rotina automática), mantendo só serviço e valor para estatística.
- **Pedido de exclusão:** pelo WhatsApp da Kelly.
- **Na demo:** nada sai do navegador. Os dados ficam no `localStorage` daquele aparelho, e "Reiniciar" apaga tudo.
- **Pendente:** um parágrafo de política de privacidade no rodapé do site.

---

## 8. Como seria implementado de verdade com o Google Agenda

### 8.1 Preparar a conta Google (dono da Tazz, cerca de 1 hora)

1. Criar (ou usar) uma conta Google **da empresa**, como `agenda.tazz@gmail.com`, com verificação em duas etapas e recuperação no celular do Herivelto ou da Lorraine. Nunca usar a conta pessoal de um barbeiro.
2. No Google Agenda dessa conta, criar **4 agendas**: `Tazz · Ian`, `Tazz · Lucas`, `Tazz · Emerson` e `Tazz · Herivelto`. Fuso: São Paulo.
3. Compartilhar cada agenda com o Gmail pessoal do respectivo barbeiro ("Fazer alterações nos eventos") e todas com a Kelly. Cada um ativa as notificações daquela agenda no app do Google Agenda.
4. Lançar os eventos recorrentes de **almoço** e as **folgas** de cada barbeiro.
5. Anotar o **ID de cada agenda** (Configurações da agenda → "Integrar agenda").

### 8.2 Criar a ponte (Apps Script, cerca de 2 a 3 dias de desenvolvimento)

Em script.google.com, logado na conta da Tazz, cria-se um projeto com uma única porta de entrada:

```js
// Código.gs — esboço
const AGENDAS = { ian: 'ID_DA_AGENDA_IAN', lucas: '…', emerson: '…', herivelto: '…' };

function doGet(e)  { return responder(rotear(e.parameter)); }          // consultas
function doPost(e) { return responder(rotear(JSON.parse(e.postData.contents))); } // reservas

function rotear(p) {
  switch (p.acao) {
    case 'horarios': return horariosLivres(p.servico, p.barbeiro, p.dia);
    case 'reservar': return reservar(p);
    case 'reserva':  return lerReserva(p.id, p.token);
    case 'cancelar': return cancelar(p.id, p.token);
  }
}

function reservar(p) {
  const trava = LockService.getScriptLock();
  if (!trava.tryLock(10000)) return { ok: false, motivo: 'ocupado-tente-de-novo' };
  try {
    // 1. Conferir de novo, DENTRO da trava, se o intervalo está livre
    const agenda = CalendarApp.getCalendarById(AGENDAS[p.barbeiro]);
    const inicio = new Date(`${p.dia}T${p.hora}:00-03:00`);
    const fim = new Date(inicio.getTime() + duracao(p.servico) * 60000);
    if (agenda.getEvents(inicio, fim).length > 0)   // qualquer evento no intervalo = ocupado
      return { ok: false, motivo: 'horario-tomado', alternativas: proximos(p) };
    // 2. Criar o evento
    const token = Utilities.getUuid();
    const ev = agenda.createEvent(`${nomeServico(p.servico)} · ${p.nome}`, inicio, fim, {
      description: `WhatsApp: ${p.whatsapp}\nObs.: ${p.obs || '-'}\nOrigem: ${p.origem}\nValor: R$ ${preco(p)}`,
    });
    ev.setTag('token', token); ev.setTag('servico', p.servico);
    return { ok: true, reserva: { id: ev.getId(), token, inicio, fim } };
  } finally { trava.releaseLock(); }
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
```

- **Horários livres:** para o dia pedido, ler os eventos das agendas elegíveis (`getEvents`), ou usar o serviço avançado *Calendar API → freebusy* para várias agendas numa chamada só, e aplicar **a mesma lógica de `src/agenda-v2/regras.js`**. Ela foi escrita sem depender do navegador justamente para poder ser copiada.
- **Sem duplicar:** `LockService` faz as reservas entrarem uma de cada vez, e a conferência de livre/ocupado é refeita dentro da trava. Para o duplo toque do cliente, o site envia um identificador da tentativa, e a ponte devolve a mesma reserva se ele se repetir.
- **Cancelar e remarcar:** só com o `token` aleatório do bilhete (o link pessoal é `/agendar-v2/?reserva=ID&t=TOKEN`). O token fica guardado como *tag* do evento.
- **Publicar:** *Implantar → App da Web → Executar como: eu (Tazz) → Quem pode acessar: qualquer pessoa.* O Google devolve uma URL `https://script.google.com/macros/s/…/exec`.

### 8.3 Ligar o site à ponte (cerca de 1 dia)

1. Criar `src/agenda-v2/api-google.js` com as mesmas funções de `api-demo.js`, usando `fetch` para a URL do App da Web.
   - **Consultas:** `GET …/exec?acao=horarios&servico=corte&barbeiro=ian&dia=2026-11-28`.
   - **Reservas:** `POST` com `Content-Type: text/plain` (com JSON no corpo). Esse truque evita o bloqueio de CORS do navegador, porque o Apps Script não responde ao "preflight".
2. Trocar o import em `cliente.js` e `barbeiro.js` de `api-demo.js` para `api-google.js`. **Nenhuma tela muda.**
3. Mostrar estados de carregamento (o Apps Script leva de 0,5 a 2 s por chamada) e uma mensagem de erro com saída para o WhatsApp.

**Opção mais robusta (recomendada quando sair do piloto):** colocar uma função intermediária na própria hospedagem (por exemplo, Cloudflare Pages Functions ou Netlify Functions, ambos com plano grátis) em `/api/agenda`. Ela:
- guarda o segredo do **Cloudflare Turnstile** (anti-robô gratuito) e valida antes de reservar;
- limita tentativas por IP e por telefone;
- assina as chamadas ao Apps Script, para que ninguém chame a ponte diretamente.

### 8.4 Tela do barbeiro de verdade

- A ponte ganha a ação `eventos` (lista do dia por barbeiro), que só responde com uma **senha da equipe** (guardada nas *Propriedades do script*, nunca no código do site).
- Bloquear e cancelar pela tela também passam pela ponte, sob a mesma trava.
- O "aviso de novo horário" no sistema real é a **notificação do Google Agenda** no celular. A página da Tazz pode, opcionalmente, consultar a ponte a cada 60 s para atualizar a linha do tempo.

### 8.5 Lembretes

| Para quem | Como | Custo |
|---|---|---|
| Barbeiro | Notificação do app Google Agenda (configurável: na criação e 30 min antes) | Grátis |
| Cliente | Arquivo `.ics` do bilhete (o celular dele lembra) | Grátis |
| Cliente (opcional) | Gatilho diário às 18h no Apps Script envia e-mail para quem informou e-mail (limite de 100/dia em conta gratuita) | Grátis |
| Cliente via WhatsApp | Às 18h, a Kelly abre a lista "amanhã" na tela de recepção e toca em "Lembrar" em cada cliente (mensagem pronta, envio manual) | Grátis |
| WhatsApp automático | API oficial do WhatsApp Business (Meta), com modelos aprovados | Pago por mensagem: avaliar depois |

### 8.6 Virada do AppBarber para o sistema próprio

1. **Piloto:** testar com um barbeiro só (o Herivelto, por exemplo) durante 2 semanas, mantendo o AppBarber para os outros e **bloqueando no AppBarber** a agenda desse barbeiro.
2. Copiar para o Google Agenda as reservas futuras já feitas no AppBarber.
3. Ampliar para os 4 barbeiros, desligar o agendamento online do AppBarber e trocar os links do site (`site.js`), do Instagram e do Google Meu Negócio.
4. **Plano de volta:** se algo der errado, o link "Agendar" volta para o AppBarber em 1 minuto (uma linha em `site.js`).

### 8.7 Custos e limites

- **Dinheiro:** R$ 0. Conta Google gratuita, Apps Script gratuito, hospedagem atual. Turnstile e funções intermediárias também têm plano grátis.
- **Limites do Google** (conta gratuita): cerca de 5.000 eventos criados por dia e 20.000 leituras de agenda por dia. Uma barbearia com 40 atendimentos por dia usa menos de 1%.
- **Esforço estimado:** cerca de 4 a 6 dias de desenvolvimento e testes, mais 1 hora de configuração do dono.

### 8.8 Testes que precisam passar antes de abrir ao público

- [ ] Dois celulares confirmam o mesmo horário ao mesmo tempo: só um consegue, e o outro vê alternativas.
- [ ] A Kelly cria um evento direto no Google Agenda: o horário some do site.
- [ ] Combo de 75 min nunca atravessa almoço, bloqueio ou fechamento.
- [ ] Duplo toque em "Confirmar" gera um só evento.
- [ ] Um link de cancelamento aberto na prévia do WhatsApp **não** cancela sozinho, porque o cancelamento exige tocar em "Sim, cancelar".
- [ ] Internet cai depois de "Confirmar": ao voltar, o site descobre se a reserva entrou.
- [ ] Barbeiro recebe notificação no celular ao entrar um horário novo.
- [ ] iPhone (Safari) e Android (Chrome), com teclado virtual aberto.

---

## 8.9 Estatísticas e dia a dia (fechar atendimento, extras, balcão)

O agendamento ganha uma aba **Estatísticas** e uma rotina de **fechar atendimento**: atendido ou faltou, extras pedidos na cadeira, produtos, desconto e forma de pagamento. Tudo continua sem banco de dados, com o Google Agenda para os horários e uma **planilha do Google** como livro-caixa.

O passo a passo completo está em **`preparacao-estatisticas-e-dia-a-dia.md`**: rotina, situações da vida real, métricas, dados, implementação e possibilidades extras.

---

## 9. Perguntas para a Tazz (levar na apresentação)

1. O horário certo é 9h–19h ou 9h–20h? Sábado vai até as 14h ou as 15h?
2. Cada barbeiro tem um horário de almoço fixo? Quem folga em que dia?
3. Quem faz os serviços de preço único (sobrancelha, visagismo, selagem…)?
4. Com quanta antecedência o cliente pode marcar? Até quantas horas antes pode cancelar sozinho?
5. Topam desligar o agendamento online do AppBarber? Usam a fidelidade e as assinaturas de lá?
6. Os barbeiros preferem ver a agenda no app do Google Agenda ou numa página da Tazz?
7. A Kelly quer que os lembretes de WhatsApp sejam automáticos (pago) ou uma lista pronta para ela enviar?
