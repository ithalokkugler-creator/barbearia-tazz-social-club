# Guia simples: como abrir as telas do agendamento (demo v2)

## 1. Ligar o site no computador

Abra o PowerShell e rode:

```powershell
cd Claude
npm run dev
```

Deixe essa janela aberta. Para desligar, aperte `Ctrl + C` nela.

## 2. Os links

| Tela | Para quem | Link |
|---|---|---|
| Site da Tazz | Cliente | http://localhost:5173/ |
| Agendar horário | Cliente | http://localhost:5173/agendar-v2/ |
| Recepção (as 4 cadeiras) | Kelly / dono | http://localhost:5173/agendar-v2/barbeiro.html?quem=recepcao |
| Agenda do Herivelto | Herivelto | http://localhost:5173/agendar-v2/barbeiro.html?quem=herivelto |
| Agenda do Ian | Ian | http://localhost:5173/agendar-v2/barbeiro.html?quem=ian |
| Agenda do Lucas | Lucas | http://localhost:5173/agendar-v2/barbeiro.html?quem=lucas |
| Agenda do Emerson | Emerson | http://localhost:5173/agendar-v2/barbeiro.html?quem=emerson |
| Estatísticas da casa | Dono | http://localhost:5173/agendar-v2/barbeiro.html?quem=recepcao&aba=estatisticas |
| Estatísticas do Ian (só as dele) | Ian | http://localhost:5173/agendar-v2/barbeiro.html?quem=ian&aba=estatisticas |
| Ferramentas da recepção (pendências, sumidos, estoque, resumo do mês) | Kelly / dono | http://localhost:5173/agendar-v2/barbeiro.html?quem=recepcao&aba=ferramentas |
| **Demonstração (2 celulares)** | Para apresentar | http://localhost:5173/agendar-v2/demo.html |

## 3. Abrir no celular

O celular precisa estar no **mesmo Wi-Fi** do computador. Em qualquer link acima, troque `localhost` por `192.168.1.103`. Por exemplo:

```
http://192.168.1.103:5173/agendar-v2/demo.html
```

Se não abrir, o IP pode ter mudado: ele aparece na janela do `npm run dev`, na linha "Network".

## 4. O que testar na agenda da equipe

> **Faça em dia útil, depois das 10h.** O selo **fechar** só aparece depois que o atendimento começa (e aos domingos a casa fecha), então antes disso não há nada para fechar. O teste do "em cima da hora" precisa de um horário livre entre 1 h e 2 h à frente.

- **Fechar atendimento:** toque num atendimento de hoje com o selo **fechar** → **Atendido** (ou **Faltou**). Dá para trocar o serviço, adicionar **extras** (ex.: sobrancelha) e **produtos**. **Desconto** e **gorjeta** ficam escondidos atrás de **+ Desconto ou gorjeta**. O total e o botão **Fechar** ficam sempre visíveis no rodapé da folha.
- **+ Novo** (botão no rodapé): **Encaixe agora** (cliente sem hora marcada), **Venda de balcão**, **Bloquear horário** e, na Recepção, **Marcar cliente**.
- **Estatísticas:** aba ao lado de "Agenda". Na Recepção mostra a casa toda; no barbeiro, só os números dele. Na Recepção, o botão **Exportar planilha** (em Dinheiro) baixa o livro-caixa; o barbeiro não vê esse botão.

## 5. O que testar das novidades

Abra a **Recepção** (ou o palco de demonstração) e experimente:

- **Fechar com tudo:** no primeiro atendimento de hoje do Ian (Igor N.): **Atendido** → **Aplicar cortesia** (é a 10ª visita; o total vira "Sem cobrança") → para testar o resto, desfaça a cortesia, abra **+ Desconto ou gorjeta**, coloque uma **Gorjeta** → **Dividir em duas formas** → **Fechar**. Se você fechar duas vezes o mesmo atendimento (por exemplo em dois aparelhos), o segundo é recusado. Depois toque em **Pedir avaliação** no aviso (abre o WhatsApp com a mensagem pronta; o link de avaliação é de exemplo).
- **Estoque:** em **+ Novo → Venda de balcão**, tente vender mais **Shampoo** do que há (o "+" trava). Feche um atendimento com um produto e depois **Reabrir**: o produto volta ao estoque.
- **Aba Ferramentas** (Recepção), na ordem da urgência: **Pendências a fechar** (texto pronto para a Kelly), **Estoque** (o que está acabando vem primeiro; **Repor**), **Clientes sumidos** (botão **Chamar**) e **Resumo do mês** (prévia do e-mail do dono). O número no selo da aba é o de produtos com estoque baixo. Os telefones da demonstração são **fictícios** (41 90000-0001 a 0150): ao tocar em Chamar, Lembrar ou Pedir avaliação, o sistema pergunta se você quer abrir o WhatsApp mesmo assim.
- **Aba Estatísticas:** logo abaixo dos números principais ficam os chips **Resumo | Dinheiro | Movimento**. Em **Resumo** estão a **meta do mês** (barra com realizado e agendado; em "Mês passado", o resultado final contra a meta), os alertas e os gráficos. Em **Dinheiro**: comissão, gorjetas e o líquido (faturamento menos a taxa da maquininha, só na Recepção). Em **Movimento**: a **previsão dos próximos 7 dias** (barra cheia = já marcado; traço = esperado) e o mapa de horários de pico, que também tem **Ver em tabela**.
- **Cancelar em cima da hora:** marque um horário para daqui a menos de 2 horas e cancele pelo bilhete. Nas estatísticas, ele aparece como cancelamento "em cima da hora".
- **Barbeiro:** abra `?quem=ian` e veja **Sua comissão** (o terceiro número no topo), a meta e as gorjetas dele. Ele não vê o líquido, a taxa da maquininha nem o botão de exportar.

Tudo isso usa valores de **exemplo** (comissão, metas, taxa, estoque, link de avaliação) e clientes **fictícios**.

## 6. Bom saber

- É só uma demonstração: os horários e o histórico de 3 meses são fictícios e ficam salvos só no navegador onde foram feitos.
- Por isso, um celular não enxerga o que o outro marcou. Para mostrar as duas telas "conversando", use a página de **Demonstração**.
- O botão **Reiniciar demonstração** apaga tudo o que foi marcado.
- Explicação completa: `preparacao-agendamento-v2.md` (agendamento) e `preparacao-estatisticas-e-dia-a-dia.md` (estatísticas e rotina).
