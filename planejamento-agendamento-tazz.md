# Agendamento da Tazz Social Club

**Planejamento de produto, design e operação · 24 de novembro de 2026**

A proposta é manter o cliente no site da Tazz até sair com o horário confirmado. Ele escolhe o serviço, vê quem atende e quanto cobra, escolhe um horário que comporta o atendimento inteiro e informa nome e WhatsApp. A equipe continua trabalhando com uma agenda por barbeiro. Para quem liga ou chama no WhatsApp, Kelly faz a reserva pelo mesmo mecanismo usado no site.

**Decisão que sustenta o projeto:** o Google Agenda aceita dois eventos sobrepostos. A trava do Apps Script coordena apenas as operações que passam pelo mesmo script. A Tazz pode usar o Agenda para visualizar tudo e lançar bloqueios, mas, para proteger também as reservas que chegam à recepção, Kelly precisa de um atalho interno “Marcar para cliente”. É um formulário curto, com as quatro agendas à vista no Google como hoje se espera de um painel. Se a equipe preferir criar os atendimentos diretamente no Agenda, haverá risco residual de conflito simultâneo. [Travas do Apps Script](https://developers.google.com/apps-script/reference/lock/lock-service)

## 1. O ponto de partida

A leitura da versão em `Barbearia/Claude` incluiu o HTML, o catálogo, a renderização dos botões, os estilos e a foto do salão. A foto mostra as cadeiras de couro, os espelhos emoldurados e os pendentes que inspiram o visual. A prévia local não abriu no navegador desta sessão. As decisões de layout abaixo são propostas a validar em tela.

| O que existe hoje | O que aproveitar no agendamento |
|---|---|
| Página principal em Vite, com abertura animada, GSAP, Lenis e iluminação do salão em Three.js | Criar uma página estática própria em `/agendar/`, acessível por link direto e recarga. Carregar apenas as fontes, estilos e interações necessários à reserva. |
| Botões no cabeçalho, na abertura, na barra móvel, no botão flutuante, no cardápio e em “Visite” | Abrir o fluxo geral na mesma aba. Atualizar também os destinos escritos no HTML, para que combinem com os definidos pelo JavaScript. |
| “Agendar com o Herivelto” na história, links nos cartões e na biografia de cada barbeiro | Levar o profissional escolhido. Exibir “Com Ian Lopes · Alterar”, por exemplo, e oferecer apenas serviços compatíveis. |
| Cardápio construído por `src/js/render.js`. A linha tem um único link genérico e as células mostram preços | O botão da linha abre o serviço. O preço de um profissional ganha um link identificado, como “Agendar corte com Emerson por R$ 80”. |
| “Agendar o corte do pequeno” e Tazz Experience já abrem conversas diferentes no WhatsApp | No corte infantil, oferecer agendamento direto e manter “Conversar com a Kelly” para famílias. A contratação de eventos continua por conversa. |
| Quatro barbeiros, com biografias e espaços de retrato em `src/data/team.js` e `fotos.js` | Usar as iniciais enquanto os retratos oficiais estiverem vazios. Kelly aparece como contato e Lorraine como gestão, fora da lista de profissionais reserváveis. |

**Onde o catálogo exige cuidado.** Há 20 serviços em cinco categorias, de 15 a 105 minutos. Para corte de 45 minutos, Ian e Lucas cobram R$ 60, Emerson R$ 80 e Herivelto R$ 120 no arquivo atual. O combo de 75 minutos custa, respectivamente, R$ 120, R$ 120, R$ 160 e R$ 220. Uma combinação ausente fica fora da oferta. “Barba com Emerson” aparece sob consulta e encaminha para Kelly com a pergunta já preenchida. Os sete serviços com preço único, entre eles a abordagem visagista de 105 minutos, exigem confirmação dos profissionais habilitados. Até lá, continuam no cardápio com opção de consulta.

**Arquivos de referência.** `src/data/services.js` concentra os valores e durações. `src/data/site.js` contém AppBarber, WhatsApp e horários. `index.html` e `src/js/render.js` têm destinos de links em mais de um lugar. `src/styles/tokens.css` define as cores e fontes. Ao implementar, dar a cada serviço um identificador permanente e gerar a versão pública e a versão do script a partir do mesmo catálogo aprovado. Guardar em cada reserva os dados financeiros e a duração vigentes no ato.

## 2. O que o cliente vê

| Etapa | Conteúdo e ação principal | Comportamento |
|---|---|---|
| **1 · Serviço** | “O que vamos fazer hoje?” Mostrar categorias do cardápio, nome, duração e preço ou faixa. Exemplo: “Corte + barba · 1h15 · R$ 120 a R$ 220”. | Tocar leva aos profissionais. Se a pessoa veio da tabela, a escolha já aparece no resumo. |
| **2 · Barbeiro** | Cartões com nome, retrato ou iniciais, preço exato e “Qualquer barbeiro”. Exemplo: “Ian Lopes · R$ 120”. | Filtrar pela habilitação. “Qualquer” procura o primeiro horário entre os aptos. Mostrar nome e valor em cada opção e permitir ver outros profissionais no mesmo horário. |
| **3 · Dia e horário** | “Quando você quer vir?” Exibir o primeiro dia com vagas, dias seguintes e grupos manhã/tarde. Cada escolha mostra início e fim. | Informar “Horário de Paranaguá”. Se não houver vaga no dia, oferecer a próxima data disponível e a troca de profissional. Se a consulta falhar, oferecer tentar de novo ou falar com Kelly. |
| **4 · Dados e confirmação** | Nome, WhatsApp com DDD e e-mail opcional para quem deseja receber o bilhete ou lembrete. Resumo editável com serviço, profissional, data, início, fim e total. Botão “Confirmar por R$ 120”. | Explicar que o pagamento ocorre na barbearia, se a Tazz aprovar essa política. Desabilitar o botão durante o envio. Só mostrar confirmação após a gravação. |

**Exemplo de ponta a ponta.** Alguém toca em R$ 120 na coluna do Ian para “Corte + barba”. A página abre em “Dia e horário”, com serviço e profissional visíveis. Escolhe sexta, 10h às 11h15, informa os dados e confirma. Se Ian acabou de ser reservado, a mensagem é “Esse horário acabou de ser reservado. Seu nome e WhatsApp já estão preenchidos. Escolha outro horário.” O sistema pode oferecer Lucas às 10h pelo mesmo preço ou Ian mais tarde. Só troca de barbeiro ou preço depois de uma nova escolha explícita.

**Atalhos e retorno.** Os links podem levar apenas IDs públicos de serviço e barbeiro. Validar combinações antigas, inclusive favoritos salvos quando o catálogo era outro. O botão Voltar e o gesto do navegador retornam à etapa anterior com as escolhas preservadas. Alterar o serviço mantém o profissional se ele for elegível e recalcula duração e preço. Trocar data ou profissional invalida o horário anterior. Digitar os dados não segura a cadeira. Se o preço mudar durante o processo, mostrar o novo total e pedir confirmação explícita.

### Direção visual e acessibilidade

- **Celular.** Uma coluna, título curto e indicação “Etapa 3 de 4”. Resumo compacto acima da ação principal. No rodapé, usar uma única ação e respeitar a área segura do aparelho. A barra “Agendar + WhatsApp” da home daria dois caminhos concorrentes dentro do próprio formulário. Manter ajuda em um link secundário.
- **Desktop.** À esquerda, escolhas. À direita, um bilhete que acompanha a pessoa e atualiza serviço, barbeiro, horário e total. Permitir editar cada item diretamente. No celular o mesmo resumo se expande sob demanda.
- **Identidade da casa.** Papel `#efe9df` e texto `#121212` para horários, preços e campos. Verde-pendente `#2e4b3c` para a ação principal. Listras vermelha e azul na borda do bilhete. Anybody nos títulos, Manrope nos dados e Montserrat nos rótulos. Reservar a foto do salão a um recorte de apoio, para os horários ficarem legíveis e carregarem rapidamente.
- **Interação.** Ao avançar, uma transição curta e foco no título da nova etapa. Navegação normal pela página, inclusive com teclado virtual aberto. Respeitar a preferência de movimento reduzido. Dar aos horários áreas de toque de pelo menos 44 × 44 px como meta de design. Estado selecionado tem contorno, texto e marca de seleção.
- **Leitura e recuperação.** Rótulos sempre visíveis, preço lido junto com o nome do profissional, erros junto ao campo e anúncio acessível de resultados. No conflito, focar a mensagem e manter os contatos em memória. Na falha de rede depois de tocar em confirmar, mostrar “Estamos verificando se seu horário foi marcado” e recuperar o resultado do pedido antes de sugerir novo envio.

### Bilhete e link pessoal

O bilhete começa com **“Seu horário está marcado”**. O bloco principal traz, nesta ordem, dia, início e fim, serviço, barbeiro e valor combinado. Em seguida vêm a referência curta para atendimento, o endereço usado pela página “Visite” — Av. Gov. Bento Munhoz da Rocha Neto, 43, Vila Itiberê, Paranaguá — e “Como chegar”. A referência curta serve para conversar com a recepção. O link pessoal é que autoriza alterações.

| Ação | Resultado esperado |
|---|---|
| **Adicionar à minha agenda** | Oferecer arquivo .ics e opção Google Agenda com horário, fuso e endereço. Explicar que o alerta depende do aparelho e que um evento importado pode precisar de atualização após remarcar. Manter telefone e link de gestão fora da exportação. |
| **Guardar meu bilhete** | Oferecer “Copiar link pessoal” e, para quem informou e-mail, envio do bilhete. Sem e-mail, mostrar o botão para guardar o link ainda na confirmação. Se o perder, Kelly confere a reserva e verifica o contato antes de reemitir. |
| **Remarcar** | Mostrar a reserva atual e as vagas do mesmo profissional. Conservar o horário antigo até confirmar o novo. Para trocar de barbeiro na primeira versão, encaminhar a Kelly. |
| **Cancelar** | Abrir uma revisão com data e nome do barbeiro, seguida de “Sim, cancelar”. O simples acesso ao link não altera a agenda. Depois do cancelamento confirmado, mostrar o comprovante e liberar a vaga. |
| **Falar com a Kelly** | Abrir a conversa com texto editável, por exemplo “Oi, Kelly! Preciso de ajuda com a reserva TAZZ-…”. A pessoa decide se envia. |

## 3. Como os horários são calculados

Usar o fuso `America/Sao_Paulo` no site, no script e nas quatro agendas. A configuração atual prevê segunda a sexta das 9h às 19h e sábado das 9h às 15h. Domingo fechado. O próprio projeto registra divergência com o horário exibido no Google. Kelly e Herivelto precisam confirmar expediente, escala individual, almoço, feriados e possíveis intervalos para limpeza.

1. Identificar o serviço e os profissionais aptos pelo catálogo. Começar pela interseção do expediente da casa com o turno do barbeiro e aplicar exceções da data.
2. Consultar os intervalos ocupados das agendas elegíveis em uma chamada `freeBusy` para o período exibido. Remover atendimentos, almoço, folgas e bloqueios, inclusive recorrentes ou de dia inteiro. Um evento marcado “Disponível” não é um bloqueio. Se a consulta falhar para um barbeiro, retirar as vagas dele até a leitura se recuperar. [Consulta de disponibilidade](https://developers.google.com/workspace/calendar/api/v3/reference/freebusy/query)
3. Ofertar inícios em grade de 15 minutos, proposta compatível com as durações do catálogo. A duração inteira e eventual intervalo técnico precisam caber na mesma janela. Considerar o início ocupado e o fim livre para o próximo atendimento, mesmo quando um compromisso manual começa fora da grade.
4. Para “Qualquer barbeiro”, ordenar por início. No empate, sugerir o menor preço confirmado e exibir as alternativas. Em igualdade de horário e preço, usar uma ordem estável no piloto e avaliar a distribuição com os barbeiros. Gravar a escolha apresentada no bilhete de revisão.
5. **Hipóteses para o piloto:** abrir 30 dias à frente, exigir antecedência mínima de 60 minutos e permitir autoatendimento até duas horas antes. Abaixo do prazo, oferecer Kelly. Confirmar esses números com a casa. Bloqueios operacionais e alterações autorizadas pela recepção seguem regras próprias.

**Exemplo de encaixe.** Se Ian tem almoço das 12h às 13h e um atendimento das 14h às 14h45, um combo de 75 minutos cabe às 10h45 e termina às 12h. Às 11h ele atravessaria o almoço. Das 13h às 14h há espaço para um corte de 45 minutos, mas o combo não cabe. Com fechamento às 19h e sem intervalo adicional, o último combo começa às 17h45.

## 4. Arquitetura e integridade da reserva

| Componente | Responsabilidade |
|---|---|
| Site estático da Tazz | Apresentar catálogo, solicitar disponibilidade e exibir o estado devolvido. O visitante pode concluir sem conta Google. |
| Função leve no mesmo domínio, em `/api/agenda` | Opção recomendada para a hospedagem: encaminhar os pedidos ao Apps Script, seguir os redirecionamentos do Google, controlar volume e devolver respostas previsíveis ao navegador. Validar Turnstile nas criações públicas. Assinar as chamadas internas com segredo, prazo curto e proteção contra repetição. O Apps Script deve rejeitar chamadas diretas sem assinatura. |
| Apps Script da conta Tazz | Autoridade sobre regras, preço e duração. Concentrar operações públicas e da recepção no mesmo projeto e usar a mesma trava nas gravações. A conta precisa ter acesso às quatro agendas. Validar o modelo de implantação com a conta real e guardar credenciais somente no servidor. |
| Google Agenda | Persistir cada reserva como evento ocupado na agenda privada de Ian, Lucas, Emerson ou Herivelto. A equipe visualiza a agenda pelo aplicativo que já conhece. Não publicar as agendas. |

O intermediário acrescenta uma função de hospedagem, sem exigir banco adicional. Esse desenho evita depender do comportamento de requisições entre domínios no navegador. O Content Service do Google redireciona respostas. Antes de escolher a hospedagem, provar consulta, criação, conflito, retorno após timeout e acesso anônimo em Safari e Chrome. Se a hospedagem oferecer apenas arquivos estáticos, uma alternativa é hospedar o formulário no próprio Apps Script e abri-lo a partir da home. Isso altera a experiência de permanecer no domínio da Tazz. [Content Service do Google](https://developers.google.com/apps-script/guides/content)

**O que cada operação devolve.** Consulta pública recebe serviço, profissional opcional e intervalo limitado de datas. Retorna apenas horários, profissionais e preços disponíveis. A criação recebe serviço, profissional escolhido, início, versão do preço, contatos e um identificador aleatório da tentativa. Consulta do bilhete, cancelamento e remarcação exigem o link pessoal. Um resultado distingue “confirmado”, “horário ocupado”, “valor mudou”, “fora da política”, “temporariamente indisponível” e “pedido em verificação”. Erros públicos não revelam nomes ou compromissos de terceiros.

**O que guardar.** No evento, usar início, fim e um título discreto, como “Corte · João”. Em propriedades privadas, registrar identificador e versão da reserva, serviço, barbeiro, preço e duração acordados, origem, contato necessário, e-mail opcional, estado do lembrete e referência da tentativa. Definir quem consegue ler esses dados com as permissões concedidas. Em tela bloqueada, preferir ocultar a prévia de notificações. Não pedir CPF, nascimento ou dados de saúde. Para corte infantil, usar o contato do responsável. Na publicação, explicar a finalidade dos contatos, quem os utiliza, prazo de retenção aprovado pela Tazz e como solicitar exclusão.

### Confirmar sem duplicar

1. Verificar o pedido no servidor e o desafio da criação pública. Fixar a mesma chave de tentativa para duplo toque, reconexão e consulta de resultado. A recuperação de um pedido já aceito não deve depender de reutilizar um token Turnstile consumido.
2. Adquirir a trava global por prazo curto. Procurar primeiro um resultado anterior daquela tentativa, vinculado ao mesmo pedido. Usar um ID de evento determinístico e compatível com o formato do Google. Se a resposta anterior se perdeu, recuperar o mesmo evento e bilhete. [IDs de evento definidos pela aplicação](https://developers.google.com/workspace/calendar/api/guides/create-events)
3. Dentro da trava, reler agenda, catálogo e políticas. Consultar ocupação real, inclusive sobreposições parciais. Revalidar limite por telefone. Gravar o evento e confirmar seu identificador antes de liberar a trava. Evitar e-mail ou notificações dentro dessa seção. Se a gravação ficar incerta, conservar a mesma tentativa e reconciliá-la antes de aceitar repetição. No piloto, testar a visibilidade imediata da escrita. Se houver atraso de leitura, complementar a consulta com um registro curto das gravações recentes no próprio script e testar sua recuperação.
4. Devolver o bilhete. Em disputa confirmada, preservar os dados digitados e atualizar as opções. Se a trava expirar, informar indisponibilidade temporária e permitir repetir com a mesma chave. Um erro de leitura do Google nunca autoriza oferecer uma vaga como livre.

**Cancelar e remarcar.** Usar um token imprevisível ou assinado, específico da reserva, revogável por versão e válido por prazo definido. Evitar colocá-lo em estatísticas ou logs. Usar o fragmento do link e trocá-lo por uma sessão curta, sem recursos de rastreamento nessa tela. Mostrar detalhes mínimos ao abrir. Só uma ação explícita de confirmação altera o evento. Repetir um cancelamento produz o mesmo resultado, inclusive quando a resposta se perdeu. Conservar um registro privado mínimo da operação pelo prazo de repetição, desvinculado dos contatos quando possível.

Na remarcação com o mesmo barbeiro, verificar a nova janela sob a trava, descontando apenas o evento original. Para uma mudança parcialmente sobreposta, consultar os eventos relevantes com seus IDs, pois a resposta de livre/ocupado não identifica qual evento gerou a faixa. Atualizar o próprio evento com verificação de versão. Se Kelly já tiver alterado a reserva, reler e mostrar o estado vigente. Usar a mesma estratégia de repetição segura no cancelamento e na remarcação. Para troca entre profissionais, Kelly confirma a disponibilidade sob a trava, registra a transferência e verifica as duas agendas antes de liberar o pedido. Uma falha intermediária requer reconciliação, com o horário original protegido até a transferência ser confirmada. [Atualizações condicionais do Google Calendar](https://developers.google.com/workspace/calendar/api/guides/version-resources)

## 5. Operação na barbearia

| Situação | Rotina proposta |
|---|---|
| Cliente chama pelo WhatsApp ou está no balcão | Kelly abre “Marcar para cliente”, restrito à equipe, escolhe serviço e profissional, salva pela mesma trava e recebe o bilhete para encaminhar. Disponibilizar esse atalho como favorito no celular e no computador. |
| Almoço, folga ou Tazz Experience | Um evento “Ocupado” na agenda de cada profissional afetado bloqueia a duração correspondente. Para fechamento da casa, aplicar a todos. Para bloqueios de última hora durante vendas abertas, usar o atalho interno com verificação de reservas existentes. |
| Edição direta pelo Google Agenda | A próxima consulta lê a alteração. Se Kelly arrastar um evento, o bilhete precisa refletir o horário vigente e alguém precisa avisar o cliente. Recomenda-se usar o atalho para alterações que exigem comunicação, para registrar o que já foi enviado. |
| Começo do dia | Kelly consulta a lista privada por profissional, verifica alterações e abre o WhatsApp de cada cliente que aceitou esse contato. A mensagem vem preenchida e o envio é manual. Marcar o lembrete como enviado para evitar repetição. |
| Serviço do Google indisponível | Receber pedidos de contato pelo WhatsApp e informar que aguardam confirmação. Quando voltar, Kelly reconcilia tentativas pendentes, consulta as agendas e confirma em ordem de recebimento. |
| Permissões | Conta proprietária da Tazz, recuperação e segundo fator sob controle da empresa. Cada barbeiro vê a própria agenda. Kelly recebe acesso necessário às quatro e ao atalho interno. Lorraine acompanha exceções e cotas. Rever permissões quando alguém sair. |

### Notificações e prevenção de trotes

- **Barbeiros.** Configurar cada agenda no celular do profissional e testar separadamente a chegada de um novo agendamento, sua alteração e o aviso antes de começar. Compartilhar uma agenda por si só não garante um alerta imediato. Se o aviso de criação for indispensável e não chegar no piloto, prever e-mail operacional ao profissional. [Configurações de notificações do Google Agenda](https://support.google.com/calendar/answer/37242)
- **Clientes.** O bilhete e o calendário pessoal funcionam desde a primeira versão. Para o e-mail opcional na véspera, um processo periódico consulta reservas válidas no fuso local, ignora canceladas e marca o envio por reserva e versão. Se a entrega ficar incerta, registrar para Kelly conferir antes de reenviar. Reservas feitas no próprio dia recebem o bilhete, sem lembrete retroativo.
- **WhatsApp.** Começar com envio manual da Kelly. Se a casa testar “Responda SIM”, explicar o prazo e quem acompanhará a resposta. No piloto, ausência de resposta gera revisão manual, preservando o horário confirmado. Uma automação futura precisaria de avaliação separada da plataforma oficial, dos modelos de mensagem e dos custos.
- **Abuso.** Validar Turnstile no servidor, incluindo domínio e ação esperados. O token é de uso único e dura cinco minutos. Aplicar limites também às consultas públicas. Como hipótese inicial, aceitar até duas reservas futuras por WhatsApp normalizado, com exceção assistida para famílias. Aplicar no servidor, sob a trava, cruzando as quatro agendas. Evitar expor ao visitante quantas reservas um telefone tem. Turnstile ajuda contra automação, mas não verifica posse do número. [Validação oficial do Turnstile](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)

### Custos e capacidade

O piloto pode caber nas faixas gratuitas. O custo depende da conta Google, da hospedagem da função e do volume. A documentação consultada lista 100 destinatários de e-mail por dia em conta pessoal e 1.500 no Workspace, sujeitos às condições da conta e a alterações. Com 40 reservas que recebem confirmação e lembrete, são 80 envios em regime estável antes de incluir mensagens aos profissionais. Verificar também limites da Calendar API por minuto, execuções simultâneas e tempo de gatilhos. Medir pedidos, falhas, espera pela trava, vagas em conflito e cota restante de e-mail. Se faltar cota de mensagens, manter o bilhete na tela e sinalizar os lembretes pendentes para Kelly. [Cotas do Apps Script](https://developers.google.com/apps-script/guides/services/quotas) · [Limites da Calendar API](https://developers.google.com/workspace/calendar/api/guides/quota)

## 6. Transição e critérios para abrir ao público

| Fase | Atividade | Critério de saída |
|---|---|---|
| **1 · Acordar as regras** | Kelly, Lorraine e Herivelto validam turnos, feriados, preços sob consulta, profissionais dos sete serviços, antecedência, cancelamento, limite por número e retenção de contatos. | Uma matriz aprovada define o que pode ser vendido e a quem encaminhar exceções. |
| **2 · Provar a integração** | Usar quatro agendas de teste. Simular dois celulares, balcão, edição manual, internet interrompida e indisponibilidade do Google. Conferir custo e alertas nos aparelhos da equipe. | Nenhuma duplicidade nos testes de gravação coordenada. Um reenvio recupera a reserva. Falhas exibem uma saída compreensível. |
| **3 · Testar o atendimento** | Protótipo com o visual da Tazz. Observar clientes no próprio celular ao marcar, salvar o bilhete, remarcar e cancelar. Kelly simula um atendimento pelo WhatsApp. | O cliente identifica preço e barbeiro antes de confirmar e encontra o bilhete depois. Kelly conclui uma reserva sem abrir o AppBarber. |
| **4 · Migrar os horários** | Inventariar reservas futuras e bloqueios do AppBarber. Definir uma virada por profissional e período. Suspender a venda antiga para aquelas vagas, copiar ou lançar os compromissos, conferir quantidades e horários e só então habilitar o site. Atualizar links externos que ainda levem à agenda antiga. | Kelly confere cada dia por barbeiro. Uma mesma cadeira e período têm um único canal de gravação coordenada. |
| **5 · Ampliar e acompanhar** | Começar com um profissional ou faixa de dias já isolada. Verificar o fechamento diariamente com Kelly e ampliar para os quatro. | Registros do site, do balcão e da agenda coincidem. A equipe consegue cuidar de alterações e incidentes. |

**Plano de retorno.** Se o piloto falhar, pausar a confirmação online e encaminhar solicitações à Kelly. Conferir as reservas já aceitas e bloquear os mesmos horários no canal que vai reassumir antes de reativá-lo. O bilhete de quem já marcou continua sendo referência. Avisar individualmente se for necessária alguma alteração.

### Roteiro mínimo de aceite

| Cenário de teste | Resultado exigido |
|---|---|
| Dois clientes escolhem o mesmo Ian; um terceiro tenta uma reserva parcialmente sobreposta pelo balcão | Apenas os intervalos compatíveis são confirmados. Os demais recebem alternativas sem perder o formulário. |
| Combo de 75 minutos, visagismo de 105 minutos, sábado e bloqueio de dia inteiro | Nenhuma oferta atravessa almoço, compromisso, fechamento ou folga. O serviço de preço único só aparece para profissionais aprovados. |
| Barba com Emerson, corte infantil com Herivelto e link antigo de catálogo | Encaminhamento para consulta ou nova escolha. Nenhuma reserva automática com preço inventado ou profissional inelegível. |
| “Qualquer barbeiro”, empate de horário com preços diferentes | A pessoa vê profissional e preço antes de avançar. Uma disputa não troca automaticamente o valor ou o barbeiro. |
| Duplo toque, perda da resposta e retorno do navegador | Um evento e um bilhete para o mesmo pedido. A recuperação distingue falha de rede de horário ocupado. |
| Remarcar para uma faixa que cruza o horário atual, ou para uma vaga que acabou de ser tomada | A primeira troca funciona se só houver o próprio evento. Na segunda, a reserva antiga permanece válida. |
| Abrir o link em uma prévia de mensageiro, cancelar duas vezes e abrir um link revogado | A prévia não cancela. A repetição não causa efeito adicional. O link revogado oferece ajuda sem revelar dados. |
| iPhone/Safari, Android/Chrome, desktop por teclado, leitor de tela e movimento reduzido | A pessoa completa e edita as quatro etapas. O teclado virtual não cobre a ação. A confirmação é anunciada e o bilhete pode ser salvo. |
| Virada do AppBarber e retorno após pane | Toda reserva futura segue protegida. Operação valida por profissional antes de reabrir as vendas. |

**Primeira entrega sugerida.** Fluxo completo com as quatro etapas, atalhos contextuais, opção “Qualquer barbeiro”, bilhete e arquivo .ics, cancelamento e remarcação no mesmo profissional, atalho da Kelly, bloqueios e proteção contra abuso. A etapa seguinte acrescenta e-mail na véspera e lista assistida de WhatsApp depois que a equipe validar contatos, cotas e rotina. O primeiro sinal de sucesso é simples de observar no balcão: o cliente chega com um bilhete cujo profissional, horário e preço coincidem com a agenda que o barbeiro abre no celular.
