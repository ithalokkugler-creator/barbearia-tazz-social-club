# Estatísticas e dia a dia da cadeira — Preparação

*25/11/2026 · complemento de `preparacao-agendamento-v2.md` · demo só de front-end, sem conexão com o Google*

Este documento explica como o sistema de agendamento da Tazz ganha uma **aba de estatísticas** (quanto entrou no mês, por barbeiro, por serviço, faltas, horários de pico…) **sem banco de dados**. Também mostra como isso se encaixa na rotina real da barbearia, inclusive quando o cliente pede algo a mais na hora.

---

## 1. A ideia em três camadas

| Camada | O que guarda | Onde |
|---|---|---|
| **Agenda** | O que foi **marcado** (cliente, serviço, horário, valor combinado) | Google Agenda, uma agenda por barbeiro |
| **Fechamento** | O que **aconteceu** (atendido ou faltou, extras, desconto, forma de pagamento) | No próprio evento da agenda + uma linha no livro-caixa |
| **Livro-caixa** | O **histórico** de tudo o que entrou, item por item | Uma planilha do Google, na conta da Tazz |

A **aba Estatísticas** lê o livro-caixa (o realizado) e a agenda (o que ainda vai acontecer) e mostra os números.

> **Por que precisa de "fechamento"?** A agenda só sabe o que foi combinado. Ela não sabe se o cliente faltou, se pediu sobrancelha na cadeira, se ganhou desconto ou se comprou uma pomada. Sem fechar o atendimento, a estatística mostra apenas o **previsto**. Com o fechamento, mostra o **realizado**.

---

## 2. O dia a dia na barbearia

### 2.1 A rotina proposta

| Momento | Quem | O que faz no sistema | Tempo |
|---|---|---|---|
| Abrir a casa | Kelly | Abre a **Recepção** e vê o dia das 4 cadeiras | — |
| Cliente chega na hora | Barbeiro | Nada: o horário já está na agenda | — |
| Cliente chega **sem marcar** | Kelly ou barbeiro | **+ Novo → Encaixe agora**: escolhe barbeiro e serviço e informa o nome. O horário é ocupado na hora | 10 s |
| Terminou o atendimento | **Barbeiro** (ou Kelly) | Toca no bloco do cliente → **Atendido**, confere o total e escolhe a forma de pagamento | 10 a 15 s |
| Cliente pediu algo a mais | Barbeiro | No mesmo fechamento, **+ Extra** (ex.: sobrancelha) | +3 s |
| Cliente comprou produto | Quem vendeu | No fechamento (**+ Produto**) ou em **+ Novo → Venda de balcão** | 10 s |
| Cliente não apareceu | Barbeiro ou Kelly | Toca no bloco → **Faltou** | 3 s |
| Fim do dia | Kelly | O resumo mostra "**2 a fechar**". Ela fecha as pendências | 1 min |
| Fim do mês | Dono | Abre **Estatísticas** e exporta a planilha para o contador | — |

**Regra de ouro:** fechar são **3 toques** quando nada mudou: tocar no bloco do cliente → **Atendido** → **Fechar**. O total já vem preenchido com o valor combinado na reserva e o **Pix já vem marcado**; só se o cliente pagar de outro jeito é preciso escolher cartão ou dinheiro.

### 2.2 Situações da vida real

| Situação | Como o sistema resolve |
|---|---|
| **Cliente pede um extra na cadeira** (sobrancelha, pezinho, hidratação…) | No fechamento, **+ Extra** lista os serviços que aquele barbeiro faz, com o preço dele. O extra entra no total. Se ele **aumentar a duração**, o horário do evento é esticado na agenda, e se isso invadir o próximo cliente, aparece o aviso "*O próximo cliente (João, 11:00) vai esperar uns 15 min*". |
| **Veio para corte e fez corte + barba** | No fechamento, o campo **Serviço realizado** troca o serviço. Preço e duração acompanham. |
| **Desconto ou cortesia** | Campo **Desconto (R$)**. Cortesia é desconto igual ao valor total. As estatísticas mostram o total de descontos do mês. |
| **Produto vendido** (pomada, óleo, bebida do bar) | **+ Produto** no fechamento ou **Venda de balcão** (sem atendimento). Entra no faturamento como "produtos", separado de serviços. |
| **Chegou sem marcar** | **Encaixe agora**: cria o atendimento no horário atual, se a cadeira estiver livre. Se não estiver, avisa quem tem cliente. Nas estatísticas aparece como origem **balcão**. |
| **Faltou** | **Faltou**: o evento fica riscado na agenda e conta na **taxa de faltas**. Não entra no faturamento. |
| **Cancelou em cima da hora** | Cancelar com **menos de 2 h** de antecedência é registrado como cancelamento **"em cima da hora"** (cliente ou equipe). As estatísticas contam os dois tipos separados e o livro-caixa marca `cancelado-tarde`. Quem cancela nessa janela vê o aviso antes de confirmar. |
| **Pai com dois filhos** | Dois atendimentos (um por criança), cada um fechado à parte. |
| **Fechou errado** | Toca no bloco → **Reabrir** → fecha de novo. *(No sistema real, a planilha guarda as duas versões, com quem alterou e quando.)* |
| **Dois aparelhos fecham o mesmo atendimento** | O segundo é **recusado** (`ja-fechado`) e a tela avisa: "Este atendimento já foi fechado em outro aparelho", atualizando a agenda. Só dá para fechar de novo depois de **Reabrir**. Reserva **cancelada** não fecha nem reabre (o cancelamento sempre vale mais). |
| **Número digitado errado** (desconto, valor ou gorjeta negativos ou que não são número) | A tela mostra o erro ("O desconto não pode ser negativo") e a api recusa do mesmo jeito: valor ≥ 0, desconto entre 0 e o total, gorjeta ≥ 0. Os campos de dinheiro opcionais começam vazios (com "0" de dica) e selecionam o conteúdo ao tocar. |
| **Barbeiro esqueceu de fechar** | O atendimento fica com o selo **a fechar**. À noite, um aviso automático manda à Kelly a lista de pendências. Nada é fechado sozinho, para não inventar faturamento. |
| **O preço mudou no mês** | Cada fechamento guarda o **valor do momento**, e mudar o catálogo não altera o passado. |
| **Gorjeta** | Campo **Gorjeta (R$)** no fechamento. Fica **fora do faturamento da casa** e do total do atendimento; as estatísticas mostram o total de gorjetas por barbeiro. *(Falta decidir com a Tazz se a gorjeta no cartão paga taxa; na demo, não paga.)* |
| **Pagou metade no Pix e metade no cartão** | **Dividir o pagamento em duas formas** no fechamento: escolhe as duas formas e o valor da primeira (a segunda é o resto). Cada forma gera a sua linha no livro-caixa, com a sua taxa. |
| **Cliente na 10ª visita** | O fechamento mostra a faixa "é a cortesia de fidelidade" e o botão **Aplicar cortesia** (desconto igual ao valor do serviço, com um toque). Com cortesia total, o total vira **"Sem cobrança"** e a escolha de pagamento some. |
| **Cliente cola o WhatsApp com +55** | O número é limpo (tira o 55 do país quando passa de 11 dígitos), validado (10 ou 11 dígitos, DDD de 11 a 99) e guardado só com DDD + número. A api faz a mesma limpeza. O link do WhatsApp só leva dígitos. |
| **Produto acabou** | A venda de balcão e o fechamento mostram quantos há em estoque e **não deixam vender além disso**. A api soma as linhas repetidas do mesmo produto antes de conferir, só aceita quantidade inteira maior que zero, e **cancelar um atendimento já fechado com produto devolve o item ao estoque**. |

### 2.3 Quem vê o quê

| Pessoa | Agenda | Fechar | Estatísticas |
|---|---|---|---|
| **Barbeiro** | A própria | Os próprios atendimentos | **Só as dele** (o quanto produziu, os serviços dele, os horários de pico dele, **a comissão dele**). Não vê líquido nem taxa da maquininha, nem o botão de exportar |
| **Kelly** | As 4 | Todos | Operacionais (atendimentos, faltas, pendências) |
| **Dono** | As 4 | Todos | **Tudo**, inclusive o faturamento da casa e a exportação |

Na aba **Ferramentas**: a Kelly e o dono veem os **clientes sumidos** (nome e telefone), o **resumo do mês** e podem **repor estoque**; o barbeiro vê só as **pendências dele** e a quantidade em estoque. A **comissão** da casa toda é da recepção/dono; cada barbeiro vê só a dele. A **meta** da casa é da recepção; o barbeiro vê a dele.

Na demo, a tela **Recepção** faz o papel de dono e Kelly. No sistema real, cada perfil entra com a própria senha (seção 7.5).

**Quem filtra é a api, não a tela.** `api.lancamentos({ de, ate, quem })` e `api.sumidos({ minDias, quem })` recebem o perfil: o barbeiro só recebe os eventos e as vendas dele, e a lista de clientes sumidos só vai para a recepção/dono (vazia para o barbeiro). `reporEstoque` e `marcarContato` também recusam quem não é a recepção. Na ponte real, é o Apps Script que faz isso, pela senha.

---

## 3. As estatísticas: o que mostrar e como calcular

**Período:** Hoje · Últimos 7 dias · Este mês · Mês passado. A comparação é sempre contra o **mesmo período anterior**: "este mês até o dia 25" × "mês passado até o dia 25".

| Número | Como é calculado |
|---|---|
| **Faturamento** | Soma dos fechamentos *atendidos* (serviço + extras + produtos − desconto) no período. Aparece sempre como inteiro por extenso ("R$ 35.561"); centavos só na taxa e no líquido |
| **Atendimentos** | Quantidade de fechamentos *atendidos* |
| **Ticket médio** | (serviços + extras − descontos) ÷ atendimentos. Produtos ficam de fora, para não distorcer |
| **Taxa de faltas** | faltou ÷ (atendidos + faltou) |
| **Previsto** | Soma dos horários **ainda confirmados** do hoje até o fim do período (vem da agenda) |
| **Faturamento por dia** | Gráfico de colunas, um dia por coluna |
| **Por barbeiro** | Faturamento, atendimentos e **ocupação** (minutos atendidos ÷ minutos de expediente sem almoço). A venda de balcão feita pela recepção (sem barbeiro) entra na linha **"Recepção/balcão"**, para a soma das linhas bater com o faturamento |
| **Serviços mais vendidos** | Quantidade e valor, contando os extras feitos na cadeira |
| **Extras na cadeira** | Quantas vezes o cliente pediu algo a mais, quanto isso rendeu e o que mais se pede |
| **Produtos do balcão** | Itens e valor |
| **Horários de pico** | Mapa de calor de dia da semana × hora com a quantidade de atendimentos. Mostra quando abrir agenda extra ou fazer promoção |
| **De onde vêm os clientes** | Site × recepção (WhatsApp) × balcão (encaixe) |
| **Formas de pagamento** | Pix × cartão × dinheiro |
| **Cancelamentos e descontos** | Totais do período |
| **Faturamento líquido** | Faturamento − taxa da maquininha. A taxa é **gravada em cada pagamento no fechamento** (`pagamentos[i].taxa`): mudar o percentual depois não altera o passado (só o histórico de exemplo, sem taxa gravada, usa o percentual atual). Só a recepção/dono vê |
| **Comissão** | Por barbeiro: % dos serviços e extras (depois do desconto) + % dos produtos que ele vendeu. A gorjeta não entra |
| **Gorjetas** | Soma separada, por barbeiro. Nunca entra no faturamento |
| **Meta do mês** | Em *Hoje*, *7 dias* e *Este mês*: realizado (cheio) + agendado (claro) contra a meta do mês atual; quanto falta e quanto precisa entrar por dia aberto. Em *Mês passado*: o resultado final daquele mês contra a meta ("bateu 92% da meta") |
| **Previsão de movimento** | Média das últimas 6 semanas no mesmo dia da semana (e por hora): os próximos 7 dias. Como nos outros gráficos, a **barra cheia é o que já está marcado** (certo) e o **traço no trilho é o esperado** (a média). Rótulos "21 marcados" e "~15 atend. esperados". O nível do dia é texto neutro com símbolo (▲ dia forte, ▼ dia fraco); sem histórico, aparece "sem histórico ainda" |
| **Cancelamentos** | Normais e "em cima da hora" (menos de 2 h), separados |
| **Exportar planilha** | Baixa o livro-caixa do período em CSV (abre no Excel e no Google Planilhas). **Só a recepção/dono** (o barbeiro não vê o botão). Nas colunas de texto, valores que começam com `=`, `+`, `-` ou `@` ganham um apóstrofo na frente (proteção contra "injeção de fórmula" no Excel); as colunas de número ficam como estão |

---

## 4. O que a demo mostra

Endereço: **`/agendar-v2/barbeiro.html`** (abas **Agenda**, **Estatísticas** e **Ferramentas**) ou o palco **`/agendar-v2/demo.html`**.

- **Histórico de exemplo dos últimos 3 meses**, gerado sempre igual: atendimentos, faltas, cancelamentos (normais e em cima da hora), extras, descontos, produtos, **gorjetas** (cerca de 16% dos atendimentos), **pagamentos divididos** (cerca de 9%) e formas de pagamento. Os clientes são um grupo fixo de **150 clientes fictícios com WhatsApp**, que voltam de tempos em tempos; alguns "sumiram" e outros são novos. Assim sumidos e fidelidade fazem sentido. Os telefones são claramente falsos: **(41) 90000-0001 a 0150**. Qualquer botão que abra o WhatsApp para um desses números (Chamar, Lembrar, Pedir avaliação) pergunta antes "Número fictício da demonstração. Abrir o WhatsApp mesmo assim?", e a lista de sumidos mostra um selo **fictício** ao lado do telefone.
- **Hoje fica aberto para testar:** os atendimentos de hoje que já passaram aparecem com o selo **a fechar**. Feche um, com extra, gorjeta e pagamento dividido, e veja o faturamento de *Hoje* mudar. O primeiro atendimento do dia de cada barbeiro é de um cliente **na 10ª visita, a da cortesia** (ex.: Igor N. com o Ian), para você ver a sugestão de desconto.
- **+ Novo** (botão no rodapé da agenda): Encaixe agora (com WhatsApp opcional) · Venda de balcão (mostra o estoque e não passa dele) · Bloquear horário · Marcar cliente (na recepção).
- **Detalhe do atendimento:** mostra a **fidelidade** ("7ª visita · faltam 3 para a cortesia") e, depois de fechar, o botão **Pedir avaliação no Google**, que abre o WhatsApp do cliente com a mensagem pronta (o link de avaliação é um **exemplo**). O mesmo botão aparece no aviso que surge logo depois de fechar.
- **Estatísticas** (recepção vê a casa toda, o barbeiro só as dele). No topo, sempre: período e os 4 números principais (na recepção: Faturamento, Atendimentos, Ticket médio e Faltas; no barbeiro, **"Sua comissão"** ocupa o lugar do ticket médio). Logo abaixo, os chips das três seções, para não virar uma parede:
  - **Resumo:** alertas (a fechar, agendado, líquido só na recepção, cancelamentos, descontos), **meta do mês** com barra de progresso, faturamento por dia, por barbeiro (com a linha "Recepção/balcão"), serviços, extras;
  - **Dinheiro:** **comissão** (na recepção, por barbeiro; no barbeiro, "Sua comissão"), **gorjetas**, formas de pagamento (a **taxa da maquininha e o líquido** só aparecem na recepção), produtos (com aviso de estoque baixo) e a exportação (só na recepção);
  - **Movimento:** **previsão dos próximos 7 dias**, horários de pico (total do período ou **média por semana**, com "Ver em tabela" e navegação por setas) e de onde vêm os clientes (Site, WhatsApp, Balcão).
- **Ferramentas** (aba nova, para o trabalho do dia a dia, fora dos gráficos), **na ordem da urgência**:
  - **Pendências a fechar:** a lista do que falta fechar nos últimos 7 dias, com o texto pronto da Kelly para copiar ou mandar no WhatsApp (simula o aviso das 20h). O barbeiro vê só as dele. O link do WhatsApp leva no máximo cerca de 1.500 caracteres e termina com "…e mais N"; o botão **Copiar** leva o texto completo;
  - **Estoque:** quantidade de cada produto, com o que está acabando **primeiro**, alerta de estoque baixo (também na aba, em forma de selo) e **Repor** (só na recepção);
  - **Clientes sumidos** (só na recepção): quem não volta há 45, 60 ou 90+ dias, com nome, telefone (selo "fictício") e o botão **Chamar**, que abre o WhatsApp com a mensagem no tom da Kelly ("aquele contato para você não sumir da cadeira"). Quem já foi chamado vai para o fim da lista;
  - **Resumo do mês** (só na recepção): prévia do e-mail do dono (mês passado, como seria enviado dia 1º, ou o parcial deste mês).
  - Enquanto você digita (por exemplo, a quantidade a repor), os avisos de outras telas **não refazem a aba**: o que foi digitado e os blocos abertos continuam como estão.
- **Exportar planilha (.csv)** (só na recepção) gera o livro-caixa de verdade, item por item. A soma da coluna "Valor" é exatamente o faturamento da aba; gorjeta e taxa têm colunas próprias. Linhas de falta ou cancelamento levam `Qtd` 0.
- Os produtos, o estoque, as comissões, as metas, a taxa da maquininha, a regra de fidelidade e o link de avaliação são **exemplos**: a Tazz define os reais. Os clientes e telefones são **fictícios**.
- A demo guarda tudo no navegador (localStorage). Se existir um estado salvo de uma versão anterior, ele é completado sozinho; se estiver corrompido, a demo começa do zero.

---

## 5. Como o front-end da demo está organizado

```
src/agenda-v2/
├─ catalogo.js         ← PRODUTOS, PAGAMENTOS + regras de EXEMPLO: estoque, comissão, metas, taxas, fidelidade, link de avaliação
├─ regras.js           ← expediente, grade de 15 min, limite de "cancelou em cima da hora" (2 h)
├─ util.js             ← datas no fuso da Tazz, dinheiro (inteiro com "R$" + espaço fixo), telefone (normalizaTel, telValido, ehTelefoneFicticio), linkWhats, avisos
├─ api-demo.js         ← fechar(), reabrir(), encaixe(), venderBalcao(), lancamentos({quem}), estoque(), reporEstoque(),
│                        fidelidade(), sumidos({quem}), marcarContato() + histórico de exemplo (clientes, gorjeta, dividido)
├─ estatisticas.js     ← cálculos PUROS: números, comissão, líquido, meta, previsão, livro-caixa
├─ clientes.js         ← regras PURAS: fidelidade, clientes sumidos, mensagens de WhatsApp (sumido e avaliação)
├─ rotinas.js          ← textos PUROS das rotinas: pendências do dia (20h) e resumo do mês (dia 1º)
├─ estatisticas-ui.js  ← a aba Estatísticas (meta, Resumo | Dinheiro | Movimento)
├─ ferramentas-ui.js   ← a aba Ferramentas (pendências, sumidos, estoque, resumo do mês)
├─ fechamento.js       ← folha de fechamento (extras, produtos, desconto, cortesia, gorjeta, pagamento dividido)
└─ barbeiro.js         ← agenda + abas + botão "+ Novo" + detalhe do atendimento
```

Como na agenda, as telas só chamam funções da `api`. No sistema real, `api-google.js` implementa as mesmas funções e as telas não mudam.

**O que mudou nas assinaturas e nas respostas da `api`** (o `api-google.js` precisa seguir):

| Função | Novidade |
|---|---|
| `lancamentos({ de, ate, quem })` | `quem` = perfil (`recepcao` ou id do barbeiro). O barbeiro só recebe os eventos e vendas dele |
| `sumidos({ minDias, quem })` | Só a recepção recebe a lista; qualquer outro perfil recebe `[]` |
| `fechar(...)` | Recusa com `{ ok:false, motivo }`: `ja-fechado` (já atendido ou faltou; só depois de `reabrir`), `cancelado`, `valor-invalido`, `desconto-invalido`, `gorjeta-invalida`, `extras-invalidos`, `pagamento-invalido`, `pagamento-nao-fecha` (a soma, em centavos, tem de ser exata), `sem-estoque`. Devolve também `gorjeta` já arredondada. Grava `pagamentos[i].taxa` |
| `reabrir(...)` | Apaga o fechamento (quando o horário nasceu "a confirmar"); recusa reserva cancelada (`cancelado`) |
| `cancelar(...)` | O cancelamento tem prioridade sobre qualquer fechamento antigo; devolve o estoque de um atendimento já fechado |
| `reservar(...)` / `encaixe(...)` | Limpam o WhatsApp (tiram o +55) e recusam número inválido (`whatsapp-invalido`) |
| `venderBalcao(...)` | Soma linhas repetidas, exige `qtd` inteiro > 0, usa o preço do catálogo; motivos `itens-invalidos`, `quantidade-invalida`, `pagamento-invalido`, `sem-estoque` |
| `reporEstoque({ produtoId, qtd, por })` | `qtd` inteiro de 1 a 500; só `por: 'recepcao'` (senão `sem-permissao`) |
| `marcarContato({ whatsapp, por })` | Só `por: 'recepcao'` |

O estado salvo no navegador agora é conferido ao ler: itens `null` ou sem formato válido dentro de `eventos`, `vendas` e `fechamentos` são ignorados, e uma venda sem `itens` vira lista vazia. Estado de versão anterior continua abrindo. Os arquivos **puros** (`estatisticas.js`, `clientes.js`, `rotinas.js`) não dependem do navegador: a mesma lógica pode ir para o Apps Script.

---

## 6. Os dados: o que guardar e onde

### 6.1 No evento do Google Agenda (marcação + estado)

Propriedades privadas do evento (*extendedProperties.private*, invisíveis para o cliente):

| Chave | Exemplo |
|---|---|
| `servico`, `preco`, `origem`, `token` | `corte-barba`, `120`, `site`, `…` |
| `status` | `confirmado` · `atendido` · `faltou` · `cancelado` |
| `fechadoPor`, `fechadoEm` | `ian`, `2026-11-25T11:47-03:00` |
| `total` | `140` (já sem a gorjeta) |
| `gorjeta` | `10` (fora do total e do faturamento) |
| `pagamentos` | `pix:70;cartao:70` (uma forma só: `pix:140`) |
| `taxa` | `2.10` (calculada com o percentual do momento) |
| `cortesia` | `sim` quando o desconto foi a cortesia de fidelidade |
| `tardio` | `sim` num `cancelado` com menos de 2 h de antecedência |

O título ganha um prefixo visual quando fecha: **✓** atendido, **✗** faltou. Quem olha o app do Google Agenda entende na hora.

> **Cancelado não é apagado:** o evento é marcado como `cancelado` e fica **"Disponível"** (não bloqueia a agenda). Assim os cancelamentos entram nas estatísticas.

### 6.2 No livro-caixa (planilha "Tazz · Livro-caixa")

**Uma linha por item vendido.** Um corte com sobrancelha e uma pomada geram 3 linhas com o mesmo código de atendimento.

| Coluna | Exemplo |
|---|---|
| Data | 25/11/2026 |
| Hora | 10:30 |
| Código | TAZZ-7K2F |
| Barbeiro | Ian |
| Cliente | João S. |
| **WhatsApp** | 41999990123 *(**só na planilha real** da Tazz: base de visitas, fidelidade e clientes sumidos; **não existe no CSV da demo** nem vai na exportação do barbeiro)* |
| Tipo | servico · extra · produto · desconto · **pagamento** · **gorjeta** |
| Item | Corte + barba |
| Qtd | 1 (0 nas linhas de pagamento, de gorjeta e de falta ou cancelamento) |
| Valor (R$) | 120,00 (desconto negativo: −10,00). **Vazio** nas linhas de pagamento e de gorjeta |
| **Recebido (R$)** | Só nas linhas `pagamento`: quanto entrou por aquela forma |
| **Forma de pagamento** | pix · cartao · dinheiro (nas linhas `pagamento`) |
| **Taxa (R$)** | Só nas linhas `pagamento`: taxa da maquininha daquela parte, **gravada no momento do fechamento** |
| **Gorjeta (R$)** | Só nas linhas `gorjeta`. Nunca entra no faturamento |
| Status | atendido · faltou · cancelado · **cancelado-tarde** |
| Origem | site · recepcao · balcao |
| **Registrado por** | `ian`, `Recepção`… quem fechou o atendimento (a tela em que o fechamento foi feito; no CSV, o nome) |
| **Registrado em** | 25/11/2026 11:47 (quando fechou; fica vazio nos atendimentos de exemplo da demo, que já nascem fechados) |

**Como as contas fecham** (a demo tem um teste automático para isto): a soma da coluna *Valor* é o **faturamento bruto**; a soma de *Recebido* dá o mesmo número (pagamento dividido = duas linhas `pagamento`); a soma de *Taxa* é a taxa da maquininha, e **líquido = bruto − taxa**; a soma de *Gorjeta* é o total de gorjetas, à parte.

Abas extras da planilha:
- **Resumo**: tabelas dinâmicas do Google (mês × barbeiro, serviço × mês), que o dono pode montar sem programar;
- **Alterações**: histórico de reaberturas, com quem alterou e quando;
- **Estoque**: uma linha por produto (`produto`, `inicial`, `minimo`) e uma aba/área de **reposições** (`data`, `produto`, `qtd`, `quem`). O estoque atual é *inicial + reposições − vendas*; nada é contado "na mão", então reabrir um atendimento devolve o produto sozinho;
- **Metas e Comissoes**: meta do mês da casa e de cada barbeiro (`mes`, `barbeiro`, `meta`) e o percentual de comissão (`barbeiro`, `servicos`, `produtos`; linha `padrao` para quem não tiver regra própria). A **taxa da maquininha** por forma de pagamento também mora aqui (`forma`, `taxa`);
- **Contatos**: quem a recepção já chamou na lista de sumidos (`whatsapp`, `quando`), para não repetir o contato.

Capacidade: uma planilha aguenta **10 milhões de células**. Com cerca de 60 linhas por dia, isso dá mais de 30 anos de histórico. Se um dia pesar, cria-se uma planilha por ano.

---

## 7. Como implementar de verdade (passo a passo)

> Pré-requisito: a ponte do agendamento (seção 8 de `preparacao-agendamento-v2.md`) já funcionando.

### 7.1 Criar a planilha (dono, 10 min)
1. Na conta Google da Tazz, criar a planilha **Tazz · Livro-caixa** com as colunas da seção 6.2 na aba `Lancamentos`.
2. Copiar o **ID** da planilha (o trecho da URL entre `/d/` e `/edit`).
3. Compartilhar só com o dono e a Lorraine. Barbeiros não precisam de acesso direto.

### 7.2 Ampliar a ponte (Apps Script, cerca de 2 dias)

Novas ações, todas **dentro da mesma trava (`LockService`)** do agendamento:

```js
const LIVRO = SpreadsheetApp.openById('ID_DA_PLANILHA').getSheetByName('Lancamentos');

function fechar(p) {           // p: {id, barbeiro, status, servico, valor, extras[], produtos[], desconto, pagamento, quem}
  const ev = CalendarApp.getCalendarById(AGENDAS[p.barbeiro]).getEventById(p.id);
  if (ev.getTag('status') === 'atendido') return { ok: false, motivo: 'ja-fechado' }; // usar "reabrir"
  ev.setTag('status', p.status);
  ev.setTag('total', String(total(p)));
  ev.setTitle((p.status === 'atendido' ? '✓ ' : '✗ ') + ev.getTitle().replace(/^[✓✗] /, ''));
  const minExtras = p.extras.reduce((s, x) => s + x.min, 0);
  if (minExtras) ev.setTime(ev.getStartTime(), new Date(ev.getEndTime().getTime() + minExtras * 60000));
  if (p.status === 'atendido') {
    const l = linhas(p);                       // uma linha por item: serviço, extras, produtos, desconto
    LIVRO.getRange(LIVRO.getLastRow() + 1, 1, l.length, l[0].length).setValues(l);
  }
  return { ok: true };
}
function reabrir(p)       { /* status volta a 'confirmado', linhas antigas recebem "estornado" + linha em "Alteracoes" */ }
function encaixe(p)       { /* = reservar() com início = agora arredondado e origem 'balcao' */ }
function venderBalcao(p)  { /* só appendRow no livro-caixa, tipo 'produto', sem evento na agenda */ }
function estatisticas(p)  { /* lê o período da planilha + eventos futuros e devolve os números prontos */ }

// Novas ações (todas dentro da mesma trava)
function estoque()         { /* lê a aba Estoque: inicial + reposições − vendas (linhas "produto" do livro-caixa) */ }
function reporEstoque(p)   { /* p: {produto, qtd, quem}; só perfil recepção/dono; appendRow em Reposicoes */ }
function fidelidade(p)     { /* p: {whatsapp, dia, inicio}: conta os "atendido" daquele WhatsApp antes do horário; devolve {visita, faltam, cortesia} */ }
function sumidos(p)        { /* p: {minDias}: agrupa o livro-caixa por WhatsApp; último "atendido" há minDias ou mais e sem horário futuro */ }
function marcarContato(p)  { /* p: {whatsapp}: grava em Contatos */ }
```

**O que muda nas ações que já existem**
- `fechar()` passa a receber `gorjeta`, `pagamentos[]` (um ou dois itens, com a soma igual ao total **em centavos**), `cortesia` e o **WhatsApp** do cliente (vem do evento). Grava uma linha `pagamento` por forma (com a taxa do percentual vigente, **gravada na linha**) e, se houver, uma linha `gorjeta`. Valida tudo na ponte (valor ≥ 0, 0 ≤ desconto ≤ total, gorjeta ≥ 0, números finitos). Se faltar estoque de um produto, devolve `{ok:false, motivo:'sem-estoque'}` e não grava nada. Se o evento já estiver `atendido` ou `faltou`, devolve `ja-fechado`; se estiver cancelado, `cancelado`.
- `venderBalcao()` confere o estoque antes de gravar e grava a linha `pagamento`.
- `cancelar()` compara o início do evento com a hora de agora: menos de 2 h marca `tardio`.

- **Estatísticas rápidas:** em vez de mandar a planilha inteira para o site, a ponte calcula os números (mesma lógica de `src/agenda-v2/estatisticas.js`) e devolve só o resumo. O resultado fica **guardado por 5 minutos** (`CacheService`), então abrir a aba várias vezes não recalcula tudo.
- **Barbeiro vê só o dele:** a ponte filtra pelo barbeiro dono da senha. Isso nunca deve depender do site. Na demo, isso é simulado: `lancamentos` e `sumidos` recebem o perfil (`quem`) e filtram na própria api.

### 7.3 Ligar as telas (cerca de 1 dia)
1. Em `api-google.js`, implementar `fechar`, `reabrir`, `encaixe`, `venderBalcao`, `lancamentos`/`estatisticas`, `estoque`, `reporEstoque`, `fidelidade`, `sumidos` e `marcarContato` com as mesmas assinaturas de `api-demo.js`.
2. A aba Estatísticas passa a usar a resposta pronta da ponte. Os gráficos e blocos já estão feitos.

### 7.4 Rotinas automáticas (gatilhos do Apps Script, 1 hora)
| Quando | O quê |
|---|---|
| Todo dia às 20h | Lista de **atendimentos a fechar** → e-mail para a Kelly (ou mensagem pronta para o WhatsApp dela). O texto é o de `rotinas.js` (`textoPendencias`); na demo, aba **Ferramentas → Pendências do dia** |
| Todo dia 1º às 8h | **Resumo do mês anterior** por e-mail para o dono: faturamento, comparação, campeão de serviços, taxa de faltas. O texto é o de `textoResumoMes`; na demo, **Ferramentas → Resumo do mês** |
| Todo domingo | Cópia de segurança da planilha (Drive) |

**Como criar o gatilho das 20h** (10 min no Apps Script): em *Acionadores* → *Adicionar acionador* → função `avisoPendencias` → *Baseado em tempo* → *Timer diário* → entre 20h e 21h. A função monta a lista (eventos `confirmado` que já passaram), gera o texto igual ao da demo e manda com `MailApp.sendEmail` para a Kelly. O envio automático pelo WhatsApp exige a API oficial (paga); sem ela, o e-mail leva o texto pronto para ela copiar. Nada é fechado sozinho. O acionador do dia 1º é igual, na opção *Timer mensal*, dia 1, entre 8h e 9h, função `resumoDoMes`.

### 7.4b Itens da seção 8 que entraram na demo: como fazer de verdade

| Item | Passos reais |
|---|---|
| **Comissão** | 1) Criar a aba `Metas e Comissoes` com as regras (`padrao` e, se houver, uma por barbeiro). 2) A função `estatisticas()` soma por barbeiro a base de serviços (serviço + extra − desconto) e de produtos e aplica os percentuais. 3) O barbeiro só recebe a própria linha (a ponte filtra pela senha). Falta definir com o dono se o desconto reduz a comissão e se a cortesia de fidelidade é paga pela casa. |
| **Meta do mês** | 1) Aba `Metas e Comissoes`: uma linha por mês e barbeiro (e uma da casa). 2) A ponte devolve realizado + agendado + meta; a tela já desenha a barra. |
| **Clientes sumidos** | 1) Garantir a coluna **WhatsApp** no livro-caixa (vem do evento; o formulário de agendamento já exige). 2) `sumidos()` agrupa por WhatsApp, pega o último `atendido` e descarta quem tem horário futuro. 3) A recepção toca em **Chamar**: abre o `wa.me` com o texto de `clientes.js`. 4) `marcarContato()` grava na aba `Contatos`. **LGPD:** a lista tem nome e telefone, então só o perfil recepção/dono a recebe; nunca entra nas estatísticas. |
| **Fidelidade** | `fidelidade()` conta os `atendido` daquele WhatsApp (mais as visitas anteriores, se a Tazz trouxer o histórico do AppBarber). A regra ("a cada 10 visitas, a seguinte é cortesia") fica em `FIDELIDADE`. Ao fechar na visita da cortesia, o desconto é igual ao valor do serviço e a linha do livro-caixa sai como "Cortesia de fidelidade". |
| **Estoque** | 1) Criar a aba `Estoque` (inicial, mínimo) e a de reposições. 2) `fechar()` e `venderBalcao()` conferem o estoque **dentro da mesma trava** (para dois celulares não venderem o último item juntos). 3) Alerta: a ponte devolve `baixo` quando a quantidade chega ao mínimo; a tela mostra o selo. Opcional: e-mail para o dono quando um produto chega ao mínimo. |
| **Taxa da maquininha** | Percentual por forma de pagamento na aba `Metas e Comissoes`. A taxa é **gravada na linha `pagamento` no momento do fechamento**: mudar o percentual depois não altera o passado. |
| **Pedido de avaliação** | Colocar o **link real de avaliação** do Google da Tazz em `LINK_AVALIACAO` (no Google Business, "Pedir avaliações" → copiar link). A mensagem abre no WhatsApp do cliente e a Kelly ou o barbeiro só confirma o envio. O envio automático exige a API oficial do WhatsApp, que é paga. |
| **Previsão de movimento** | Sem passos extras: é a média das últimas 6 semanas do próprio livro-caixa e da agenda. |
| **Gorjeta, pagamento dividido, cancelamento em cima da hora** | Já descritos na seção 6.1 e 6.2: campos novos no evento e linhas `pagamento` / `gorjeta` no livro-caixa. |

### 7.5 Senhas e perfis
- Três tipos de senha, guardados em *Propriedades do script*: **dono**, **recepção** e **um por barbeiro**.
- A ponte devolve dados conforme o perfil (seção 2.3). Senha errada repetida bloqueia por alguns minutos.
- No celular, a sessão fica salva por 30 dias e pode ser encerrada pelo dono.

### 7.6 Esforço e custo
- **Cerca de 3 a 4 dias** de desenvolvimento a mais sobre o agendamento, mais **10 minutos** do dono para criar a planilha. Os itens novos (comissão, metas, estoque, sumidos, fidelidade, avaliação, previsão e gorjeta/dividido) somam **mais 2 a 3 dias**, principalmente na ponte e nas abas novas.
- **Custo: R$ 0.** Planilhas, Apps Script e gatilhos são gratuitos na conta Google.

---

## 8. Possibilidades extras

Tudo o que estava aqui como "para depois" **já está na demo**, em versão de exemplo. O que falta é **a Tazz decidir as regras** (seção 11) e ligar à planilha (seção 7.4b).

| Ideia | Na demo | O que falta para valer |
|---|---|---|
| **Comissão por barbeiro** (ex.: 50% dos serviços, 10% dos produtos) | Estatísticas → Dinheiro (recepção: por barbeiro; barbeiro: "Sua comissão") | Regra real do dono |
| **Meta do mês** com barra de progresso | Estatísticas, no topo (realizado + agendado + quanto falta) | Metas reais, na aba `Metas e Comissoes` |
| **Clientes sumidos** ("não volta há 45 dias") | Ferramentas → Clientes sumidos, com o botão **Chamar** (mensagem no tom da Kelly) | WhatsApp no livro-caixa e perfil de acesso |
| **Clientes fiéis / fidelidade** (10º corte grátis) | Detalhe do atendimento ("7ª visita · faltam 3") e **Aplicar cortesia** no fechamento | Regra real; importar visitas antigas do AppBarber, se quiserem |
| **Estoque de produtos** | Ferramentas → Estoque, baixa nas vendas, selo de estoque baixo, **Repor** | Lista, quantidades e mínimos reais |
| **Taxa da maquininha** | Estatísticas → Dinheiro (bruto − taxa = **líquido**) | Percentuais do contrato da Tazz |
| **Pedido de avaliação no Google** | Botão **Pedir avaliação** depois de fechar | Link real de avaliação |
| **Previsão de movimento** | Estatísticas → Movimento (próximos 7 dias e mapa de calor em média por semana) | Nada: usa o histórico real quando ele existir |
| **Pendências do dia** (aviso das 20h) | Ferramentas → Pendências do dia (texto pronto) | Gatilho do Apps Script (seção 7.4) |
| **Resumo do mês** (e-mail do dia 1º) | Ferramentas → Resumo do mês (prévia) | Gatilho do Apps Script (seção 7.4) |
| **Gorjeta**, **pagamento dividido**, **cancelamento em cima da hora** | No fechamento e nas Estatísticas | Decidir se a gorjeta paga taxa no cartão |

---

## 9. LGPD

- As estatísticas mostram **números agregados**, sem nomes de clientes. A lista de **clientes sumidos** é uma ferramenta operacional da recepção (tem nome e telefone): só o perfil recepção/dono a vê, e ela nunca vira gráfico nem entra na exportação do barbeiro.
- O **WhatsApp** do cliente entra no livro-caixa só para contar visitas. Avisar no formulário de agendamento que o número serve para lembretes, fidelidade e avisos da Tazz; quem pedir para sair deixa de receber contatos (use a aba `Contatos` para anotar).
- O livro-caixa tem nomes: acesso só do dono e da Lorraine. Cada barbeiro vê os próprios atendimentos pela tela, nunca a planilha.
- Retenção: os nomes saem das linhas com mais de 5 anos (o prazo fiscal costuma pedir 5 anos de registros de venda; **confirmar com o contador**). Valores e serviços ficam.
- A exportação CSV é uma ação do dono e fica registrada na aba "Alterações".

---

## 10. Testes antes de usar de verdade

- [ ] Fechar sem mudar nada leva 3 toques (bloco → **Atendido** → **Fechar**, com o Pix já marcado), e o total bate com o valor da reserva.
- [ ] Extra de 15 min estica o evento no Google Agenda e avisa sobre o próximo cliente.
- [ ] "Faltou" não entra no faturamento e entra na taxa de faltas.
- [ ] Reabrir e fechar de novo não duplica o faturamento.
- [ ] Dois celulares fechando o mesmo atendimento ao mesmo tempo: só um vale (o outro vê "já foi fechado em outro aparelho").
- [ ] Fechar, reabrir e cancelar: o horário fica cancelado e a vaga volta para o site.
- [ ] Desconto, valor ou gorjeta negativos (ou texto) são recusados na tela e na ponte.
- [ ] WhatsApp colado com +55 fica com 11 dígitos, sem truncar, e o link do WhatsApp abre no número certo.
- [ ] No CSV, um nome de cliente que começa com `=` não vira fórmula no Excel.
- [ ] Mudar o percentual da maquininha não altera a taxa de atendimentos já fechados.
- [ ] Barbeiro com a senha dele não vê o faturamento dos outros.
- [ ] A soma da aba Estatísticas bate com a soma da planilha do mês.
- [ ] O aviso de pendências das 20h chega.
- [ ] O CSV exportado abre corretamente no Excel, com acentos e vírgula decimal.
- [ ] A soma da coluna "Valor" do CSV é igual ao faturamento da aba; a soma de "Recebido" também; a gorjeta não entra em nenhuma das duas.
- [ ] Pagamento dividido (Pix + cartão): a taxa só incide sobre a parte do cartão.
- [ ] Reabrir um atendimento com produto devolve o item ao estoque; vender mais do que há é recusado.
- [ ] Cancelar um horário a menos de 2 h conta "em cima da hora"; com mais de 2 h, conta como normal.
- [ ] Na 10ª visita, o fechamento mostra a cortesia; depois dela, a contagem recomeça.
- [ ] Cliente que já tem horário marcado não aparece na lista de sumidos.
- [ ] O barbeiro com a senha dele não vê a lista de sumidos, nem a comissão dos colegas, nem o botão de exportar, nem o líquido.
- [ ] A soma da linha "Recepção/balcão" com os barbeiros é igual ao faturamento.

---

## 11. Perguntas para a Tazz

1. Quem vai fechar os atendimentos: cada barbeiro no celular, ou a Kelly no fim do dia?
2. Quais produtos vendem no balcão, e a que preço? Inclui as bebidas do bar?
3. Quais formas de pagamento aceitam? Querem descontar a taxa da maquininha nas contas?
4. Gorjeta deve ser registrada?
5. Existe comissão por barbeiro? Como é calculada?
6. Os barbeiros podem ver o próprio faturamento? E o dos colegas?
7. O dono quer receber o resumo do mês por e-mail?

**Perguntas novas, para a demo virar regra de verdade**

8. **Comissão:** quais percentuais (serviços, extras, produtos)? Muda por barbeiro? O desconto reduz a comissão? A cortesia de fidelidade é paga pela casa ou sai da comissão do barbeiro? O Herivelto (dono) entra na conta?
9. **Metas:** existe meta mensal da casa e de cada barbeiro? Qual o valor e quem define? Muda de mês para mês (alta e baixa temporada)?
10. **Taxa da maquininha:** quanto é no débito, no crédito à vista e no parcelado? Querem separar débito de crédito? A taxa do Pix é zero? A gorjeta paga no cartão desconta taxa?
11. **Avaliação no Google:** qual é o link de avaliação do perfil da Tazz? Quem manda (a Kelly, o barbeiro) e em que momento? Pedem para todos os clientes ou só para quem foi bem atendido?
12. **Fidelidade:** a regra é "a cada 10 visitas, a seguinte é grátis"? Vale para todos os serviços ou só para o corte? A cortesia vence? Querem trazer o histórico de visitas do AppBarber?
13. **Clientes sumidos:** quantos dias é "sumido" (45 faz sentido)? Quem chama e com que frequência? Aceitam anotar quem pediu para não ser contatado?
14. **Estoque:** quais produtos e bebidas controlar, com que quantidade mínima? Quem repõe e quem pode ajustar o estoque?
15. **Gorjeta:** deve ser registrada no sistema? Ela é do barbeiro, ou é dividida com a casa?
16. **Cancelamento em cima da hora:** 2 horas é o prazo certo? Vai haver alguma regra para quem cancela tarde ou falta com frequência?
17. **Pendências das 20h:** a Kelly prefere receber por e-mail ou por mensagem? O horário muda no sábado, quando a casa fecha mais cedo?
