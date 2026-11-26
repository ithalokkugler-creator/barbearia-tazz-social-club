# Agendamento pelo site da Tazz sem banco de dados — estudo

*24/11/2026 · nada foi implementado ainda*

## O ponto de partida

- O site (`Claude/`) é estático: não guarda nada e não tem servidor.
- A agenda de verdade da Tazz **já existe e mora no AppBarber**: horários de cada barbeiro, serviços, durações, preços, fidelidade, assinaturas. A Kelly atende no WhatsApp e lança tudo lá.
- Verifiquei a página pública do AppBarber (https://sites.appbarber.com.br/tazzsocialclubl-ri8p):
  - cada serviço já vem com o barbeiro no nome ("Corte com Ian", "Corte + barba Lucas"…);
  - ao clicar em **Agendar**, ele abre uma janela pedindo **login** (Google, Facebook, Apple ou e-mail e senha) antes de mostrar os horários;
  - o endereço **não muda** por serviço nem por barbeiro, e não há código para incorporar a agenda no site. Não dá para mandar o cliente direto para "Corte com Ian": ele sempre cai na lista geral.

**A regra que decide tudo:** horários vagos só podem vir de **uma** agenda. Se o site usar outra (Google Agenda, Cal.com, planilha), ela não sabe o que a Kelly marcou no AppBarber pelo WhatsApp, e o cliente acaba marcando um horário que já está ocupado. Toda opção abaixo é avaliada por esse filtro.

## Comparação

| Opção | Custo | Dois clientes no mesmo horário? | Lembretes | Celular | Visual do site | LGPD | Trabalho p/ dono e Kelly |
|---|---|---|---|---|---|---|---|
| **1. Continuar no AppBarber** (como hoje) | Já paga | ✅ Bloqueia sozinho | ✅ Do próprio app | Bom, mas exige login/cadastro | ❌ Sai do site, visual do AppBarber | Fica a cargo do AppBarber (já tem aviso de LGPD) | Nenhum a mais |
| **2. Formulário no site → WhatsApp** com mensagem pronta (serviço, barbeiro, dia, período) | R$ 0 | ⚠️ Não reserva nada: a Kelly confirma o horário vendo o AppBarber | Os que a Kelly já faz | Ótimo: abre o WhatsApp direto | ✅ Feito no estilo do site | ✅ O site não guarda nem envia dados: a mensagem sai do celular do cliente direto para a Tazz | Kelly recebe mensagens já completas, conversa mais curta |
| **3. Google Agenda** (página de agendamento) | Grátis: 1 página por conta; lembrete por e-mail e várias páginas só no plano pago | ✅ Dentro do Google, ❌ não enxerga o AppBarber | Só no plano pago (e-mail) | Bom | ⚠️ Cores ajustáveis, sem logo; foto da conta Google | Dados no Google | Alto: 4 barbeiros = 4 contas ou plano pago, e manter duas agendas iguais à mão |
| **4. Cal.com / Calendly** incorporados | Cal.com grátis para 1 pessoa; equipe ~US$ 12/barbeiro/mês. Calendly grátis = 1 tipo de evento; pago ~US$ 10–12/barbeiro/mês | ✅ Dentro dele, ❌ não enxerga o AppBarber | ✅ E-mail (SMS/WhatsApp só em planos maiores) | Bom | ⚠️ Dá para incorporar e ajustar cor; textos em inglês em partes | Dados nos EUA, precisa citar na política | Alto: duas agendas em paralelo, preços e serviços cadastrados de novo |
| **5. Google Forms / Sheets + Apps Script** | R$ 0 | ⚠️ Só com programação cuidadosa, e mesmo assim não enxerga o AppBarber | ❌ Teria que programar | Forms: médio | Forms: ❌; formulário próprio: ✅ | Dados numa planilha da Tazz: precisa de política e cuidado com o acesso | Alto e frágil: na prática é montar um mini banco de dados |
| **6. Formulário por e-mail** (Formspree, Web3Forms) | Grátis até ~50–250 envios/mês | ❌ Não verifica nada | ❌ | Bom | ✅ | Dados passam por um terceiro e caem num e-mail | Kelly teria que olhar e-mail **e** WhatsApp, e responder cada pedido |

Fontes: [Google Agenda: páginas de agendamento](https://support.google.com/calendar/answer/10729749), [Google: recursos premium](https://support.google.com/calendar/answer/16287038), [Cal.com: preços](https://cal.com/pricing), [Calendly: planos](https://calendly.com/help/choose-the-right-calendly-plan-for-your-team), [AppBarber](https://appbarber.com.br/). Os preços em dólar mudam com frequência: confira antes de contratar.

## Recomendação

**Manter o AppBarber como a única agenda e colocar no site um "montador de agendamento" que gera a mensagem para o WhatsApp (opção 1 + opção 2).**

Por quê:
- **Não cria uma segunda agenda.** As opções 3 a 6 obrigariam a Kelly e os barbeiros a manter duas agendas iguais, o que gera horário marcado duas vezes. Só valem se a Tazz um dia **largar** o AppBarber; nesse caso, o Cal.com seria o substituto mais completo.
- **Custa zero e não guarda nenhum dado.** O site só monta um texto. Quem envia é o próprio cliente, pelo WhatsApp dele. Para a LGPD, basta uma linha no rodapé avisando que o atendimento continua pelo WhatsApp da Tazz.
- **Resolve o atrito real.** Hoje, quem clica em "Agendar" cai numa tela de login do AppBarber, e muita gente desiste ali. O montador oferece um caminho sem cadastro, com a cara do site.
- **A Kelly ganha tempo.** A mensagem chega pronta, por exemplo: *"Olá, Tazz! Quero agendar: Corte + barba com o Ian (R$ 120, 75 min). Dia: sábado 29/11, de manhã. Nome: João."* Ela só confere no AppBarber e responde com o horário.

Como ficaria no site:
1. O botão **"Agendar horário"** abre um painel com as escolhas: **serviço**, depois **barbeiro** (só aparecem os que fazem aquele serviço, com o preço de cada um), depois **dia** (os próximos 14 dias, sem domingo) e **período** (manhã ou tarde, de acordo com o horário de funcionamento) e, por fim, **nome**.
2. No fim, dois botões: **"Enviar pelo WhatsApp"** (principal) e **"Prefiro escolher o horário no app"** (vai para o AppBarber, para quem já tem conta).
3. Os links "Agendar com o Ian" das fichas dos barbeiros e as linhas da tabela de preços abrem esse mesmo painel com o barbeiro e o serviço já escolhidos.
4. Tudo sai dos dados que o site já tem (`services.js`, `site.js`): quando um preço mudar, o painel acompanha.

Escolhi **período** em vez de hora exata de propósito: o site não sabe quais horários estão livres, e oferecer "14h30" que já está ocupado frustra mais o cliente do que um "à tarde" que a Kelly confirma.

## Antes de construir, falta decidir

- **Horário de funcionamento:** o Google e o AppBarber mostram horários diferentes (19h ou 20h; sábado até 14h ou 15h). O painel usa o horário que estiver em `site.js`.
- **Qual caminho é o principal:** o WhatsApp (recomendado) ou o AppBarber.
- **O que pedir ao cliente:** só o nome, ou também uma observação ("primeira vez", "corte infantil para 2 crianças").
