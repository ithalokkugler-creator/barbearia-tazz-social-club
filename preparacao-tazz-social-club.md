# Preparação — Barbearia Tazz Social Club

> **Documento de preparação criativa e técnica** · v1.0 · 23/11/2026
> **Status:** só planejamento, nenhuma linha de código do site foi escrita.
> **Próximo passo:** confirmar as pendências da §17 e começar o build seguindo o roteiro da §18.
> **Idioma do site:** português do Brasil. Todo o texto de exemplo deste documento já é texto final, não placeholder.

---

## 0. Ficha do projeto

| Item | Definição |
|---|---|
| **Cliente** | Barbearia Tazz Social Club (razão social: Tazz Social Club Ltda) |
| **Tipo** | Barbearia premium, ambiente *vintage* com acabamento contemporâneo, com bar |
| **Local** | Av. Gov. Bento Munhoz da Rocha Neto, 43 – Vila Itiberê, Paranaguá – PR, 83209-000 |
| **Objetivo nº 1** | **Gerar agendamentos** (AppBarber + WhatsApp) |
| **Objetivo nº 2** | Firmar a marca como a barbearia de referência de Paranaguá ("Padrão Tazz") e divulgar a **Tazz Experience** (eventos) |
| **Público** | Homens de 18 a 55 anos de Paranaguá e do litoral; **pais com filhos** (forte diferencial); empresas e produtores de eventos |
| **Sensação nos primeiros 5 s** | *"Esse lugar tem personalidade. Quero sentar nessa cadeira."* |
| **Ambição** | Nível Awwwards: interativo, imersivo, uma experiência e não um cardápio online |
| **Plataformas** | Mobile first de verdade (a maior parte do tráfego virá do Instagram e do Google no celular) + desktop rico |
| **Stack** | Astro 5 + GSAP 3.13+ (ScrollTrigger, SplitText, Flip, Draggable, Inertia, CustomEase) + Lenis + Three.js (carregado sob demanda, só no desktop) |
| **Inspirações** | crispmtl.com (principal), gentlemen-barberclubs.de, shedbarber.com/locations/bouldin |
| **Conceito** | **"A CASA ACENDE"**: a luz é a protagonista (§4) |

---

## 1. Pesquisa: o que sabemos da Tazz

### 1.1 Fatos confirmados

| Dado | Valor | Fonte |
|---|---|---|
| Nota Google | **5,0 ★** com **828 avaliações** (em 23/11/2026) | Perfil Google |
| Temas mais citados nas avaliações | **filho (41)** · corte (39) · equipe (35) · certeza (27) | Perfil Google → Avaliações |
| Instagram | @tazzsocialclub, 934 posts, **3.480 seguidores** | Instagram |
| Bio do Instagram | "Corte e barba com PADRÃO TAZZ · + de 800 avaliações no Google · Atendimento com hora marcada · 📍 Paranaguá" | Instagram |
| Destaques (stories) | TAZZ EXPERIENCE · EQUIPE · Agende · Espaço · Clientes | Instagram |
| Facebook | facebook.com/tazzsocialclub, 790+ seguidores, nota 5/5 | Google |
| Slogan oficial | **"Uma nova experiência para uma antiga tradição."** | AppBarber |
| Descrição oficial | "Ambiente aconchegante, exclusivo, climatizado, com bar, profissionais good vibes e altamente qualificados, organizado, produtos de qualidade e procedência, estacionamento, agilidade e variedade de serviços e produtos!" | AppBarber |
| Posicionamento | "A Tazz Social Club redefine a experiência em barbearia, **ambiente vintage estilo contemporâneo**, comodidade e com atendimento personalizado." | Facebook |
| Agendamento online | https://sites.appbarber.com.br/tazzsocialclubl-ri8p | AppBarber / Linktree |
| WhatsApp | (41) 99803-7006 → `https://wa.me/5541998037006` | Linktree |
| Telefone fixo | (41) 3722-4183 | AppBarber |
| Pagamento | Dinheiro, PIX, boleto, crédito e débito (Visa, Master, Elo, Hipercard, Maestro, Amex) | AppBarber |
| Linktree | linktr.ee/tazzsocialclub (desde março de 2021) | Linktree |

### 1.2 Equipe (fonte: aba "Profissionais" do AppBarber)

| Pessoa | Papel | Resumo da bio (para reescrever no site) | Instagram |
|---|---|---|---|
| **Herivelto Tazz** | Fundador e barbeiro | Mais de 10 anos de experiência, trajetória ao lado de grandes nomes da barbearia nacional e internacional. Responsável pela cultura da casa. "Escuta refinada e olhar atento aos detalhes." | @heriveltotazz |
| **Emerson Landucci** | Barbeiro | Começou na Tazz, empreendeu sozinho e voltou. Atendimento calmo e acolhedor. **Especialista em cortes infantis e em atendimento de crianças autistas.** | @emertazz |
| **Ian Lopes** | Barbeiro | Começou muito jovem, conciliando a barbearia com o trabalho de garçom. Aos 18 anos se destaca pela dedicação e pela facilidade com crianças, jovens e adultos. | @ianlopes_barber |
| **Lucas Silva** | Barbeiro | 22 anos, organizado, comprometido, atencioso. Facilidade com crianças, jovens e adultos. | @lucasgab.barber |
| **Kelly Lopes** | Relacionamento com clientes | Atende pelo WhatsApp: agendamentos, manutenção e reconexão de clientes (em home office). É citada pelo nome nas avaliações. | — |
| **Lorraine Vargas** | Gestão e operação | Agenda, financeiro e operação. Ao lado do Herivelto, cuida da cultura e do padrão da casa. | — |

### 1.3 Serviços e valores (capturados do AppBarber em 23/11/2026)

> Os valores variam **por profissional**. O site deve mostrar isso de forma clara, como a tabela por nível do Crisp. Os dados ficam em `src/data/services.json` para atualizar sem mexer no layout.

**Cabelo**

| Serviço | Ian | Lucas | Emerson | Herivelto Tazz | Duração |
|---|---|---|---|---|---|
| Corte | R$ 60 | R$ 60 | R$ 80 | R$ 120 | 45 min |
| Corte infantil | R$ 60 | R$ 60 | R$ 80 | — | 45 min |
| Pezinho | R$ 30 | R$ 30 | R$ 50 | R$ 80 | 15–30 min |
| Desenho simples | R$ 20 | R$ 20 | — | — | 30 min |
| Cabelo maluco (penteado / spray) | R$ 30 | R$ 30 | — | — | 30 min |

**Barba**

| Serviço | Ian | Lucas | Emerson | Herivelto Tazz | Duração |
|---|---|---|---|---|---|
| Barba | R$ 60 | R$ 60 | Consultar | R$ 100 | 45 min |
| Barba tradicional Tazz com pezinho | — | — | — | R$ 180 | 45 min |
| Limpeza de barba (navalha + gel, sem máquina) | — | — | — | R$ 60 | 30 min |
| Bigode (alinhamento e desenho) | R$ 25 | R$ 25 | — | — | 15 min |
| Camuflagem de barba | R$ 30 | R$ 30 | — | — | 30 min |

**Combos**

| Serviço | Ian | Lucas | Emerson | Herivelto Tazz | Duração |
|---|---|---|---|---|---|
| Corte + barba (toalha quente) | R$ 120 | R$ 120 | R$ 160 | R$ 220 | 75 min |
| Combo express (corte + barba express com gel) | R$ 100 | R$ 100 | R$ 150 | — | 45 min |

**Tratamentos e cuidados**

| Serviço | Valor | Duração |
|---|---|---|
| Abordagem visagista | R$ 300 | 105 min |
| Escova marroquina | R$ 80 (Herivelto: R$ 120) | 60 min |
| Selagem | R$ 80 | 45 min |
| Limpeza de pele (máscara e cuidados) | R$ 60 | 45 min |
| Hidratação | R$ 30 | 15 min |
| Sobrancelha | R$ 20 | 15 min |
| Depilação de nariz / orelha | R$ 30 cada | 15 min |

**Pacotes** (aparecem no app como "dentro do pacote", com Ian ou Lucas): corte R$ 46,75 · barba R$ 51. Existe um plano mensal ou pacote? **Confirmar (§17).**

> Na tabela, "—" significa "não aparece no app para esse profissional". Os serviços sem nome de profissional no app foram atribuídos a Ian e Lucas. **Confirmar com o cliente.**

### 1.4 Voz da marca: frases reais deles (usar e reaproveitar)

- "Uma nova experiência para uma antiga tradição."
- "Corte e barba com **PADRÃO TAZZ**."
- "Mais do que barba, cabelo e bigode, uma experiência única e agradável para você!"
- "O clima é retrô. A atenção é toda sua. 💈"
- "Lá fora, a correria. Aqui, uma pausa pra cuidar de você. 🖤"
- "Experiência clássica. Toalha quente. Espuma artesanal. Do jeito que deve ser."
- "O cuidado começa antes. Do preparo da espuma ao acabamento, cada detalhe faz parte da experiência Tazz."
- "Cliente não é quem passa pela Tazz. É quem volta."
- "Cada cadeira tem uma história diferente. Cada corte, um resultado diferente."
- "Bom corte não acontece por acaso."
- "Pequenos no tamanho. Gigantes no estilo."
- "Foi a primeira vez que meu filho não chorou para cortar o cabelo." *(depoimento de cliente repostado por eles)*
- "Tazz Experience. Nosso jeito de receber, onde estivermos."
- "É um lugar onde pais, filhos, avôs e netos compartilham histórias. Porque o melhor estilo é o que passa de geração para geração."

**Tom:** próximo, caloroso, confiante e masculino sem ser bruto. Frases curtas, pontuação forte. Emoji só nas redes, nunca no site.

### 1.5 Prova social (trechos para o site; usar só primeiro nome + inicial)

- **Vinicius C.** (Local Guide): "Excelente experiência do início ao fim. Desde o atendimento pelo WhatsApp até o momento do corte, fui muito bem recebido."
- **Julio S.** (Local Guide): "A melhor barbearia na qual já fui, com certeza voltarei novamente."
- **Daniela L.**: "Experiência simplesmente incrível do começo ao fim! […] tudo foi impecável."
- Depoimento repostado: "Foi a primeira vez que meu filho não chorou para cortar o cabelo."

> Antes de publicar, pedir ao cliente a autorização (ou usar só trechos públicos curtos com primeiro nome + inicial). Buscar mais 6 a 8 avaliações recentes para o marquee.

### 1.6 Insights estratégicos (o que a pesquisa muda no site)

1. **Agendar é o centro de tudo.** Haverá um CTA "Agendar" sempre visível. O WhatsApp (Kelly) é um diferencial humano que aparece nas avaliações e merece o mesmo destaque do app.
2. **Família e crianças são o diferencial escondido.** "Filho" é o tema nº 1 das avaliações, e o Emerson atende crianças autistas. Nenhuma das inspirações tem isso, então ganha **seção própria** (S7).
3. **O fundador é o rosto da marca.** A história da Tazz é a história do Herivelto ("mais de 10 anos"). Ele é a âncora da seção de história.
4. **Preço por nível de profissional** combina com o modelo do Crisp (Stylist / Junior), então a tabela será organizada **por barbeiro**.
5. **Tazz Experience** (barbearia em eventos: show de Henrique & Juliano, eventos corporativos) é uma fonte de receita que merece seção e página própria.
6. **"Vintage estilo contemporâneo"** é o próprio posicionamento deles, e é exatamente a ponte entre a Gentlemen (vintage) e o Crisp (contemporâneo).
7. **O Instagram é ativo** (934 posts). A galeria do site é curada a partir dele, com link de saída.

### 1.7 Inconsistências encontradas (resolver antes do build)

| Tema | Fonte A | Fonte B | Decisão provisória |
|---|---|---|---|
| **Horário** | Google: seg–sex 9h–20h · sáb 9h–14h · dom fechado | AppBarber: seg–sex 9h–19h · sáb 9h–15h | Mostrar o horário que o cliente confirmar. Fica num único `hours.json` |
| Bairro | Google: Vila Itiberê | AppBarber: "Aeroporto" · Loqal: "Correia Velho" | Usar **Vila Itiberê** (Google), a confirmar |
| Ano de fundação | Não encontrado | — | Placeholder `[ANO]`, a confirmar |
| Barba com Emerson | "R$ Consultar" | — | Mostrar "sob consulta" |

---

## 2. Análise da marca a partir das imagens

### 2.1 A foto do salão (anexada): observação → decisão de design

| Elemento observado | Detalhe | Decisão no site |
|---|---|---|
| **Parede de tijolo aparente** | Tijolo bege-terracota com rejunte claro; luz quente rasante | Textura principal da marca. Fundo de seções "quentes" e base da **lanterna do cursor** (revela o tijolo por baixo do preto) |
| **Paredes pretas** | Preto fosco, quase carvão | Cor de fundo dominante do site (≠ Crisp, que é claro) |
| **Teto de tábuas pretas** | Faixas de madeira pintada de preto | Vira as **linhas verticais do grid** (hairlines), a versão Tazz das linhas de coluna do Crisp |
| **Trilhos com spots pretos** | Vários spots cilíndricos em trilho | **Loading screen**: os spots acendem um a um. No hero, cones de luz com poeira flutuando |
| **Pendentes de esmalte verde** | Verde-garrafa por fora, branco por dentro, luz quente | **Componente "pendente"**: luminária SVG que desce e acende sobre títulos-chave |
| **Espelhos com moldura verde-sálvia** | Molduras largas, cinza-esverdeadas, retangulares e altas | **Moldura-espelho**: frame das imagens no hover do índice e do menu (a página vira reflexo no espelho) |
| **Bancadas verde-sálvia** | Mesmo tom dos espelhos | Cor secundária de superfícies (cards, tabs) |
| **Cadeiras de couro conhaque** | Couro caramelo com costura, base cromada | **Cor de destaque** (hover dos botões, preenchimento das tabs ativas) + textura de couro sutil |
| **Piso de madeira escura** | Tábuas largas de nogueira, levemente brilhantes | Textura de rodapé e da faixa do cardápio |
| **Parede de quadros** | Caricaturas, certificados, fotos, molduras variadas | **Seção "A Parede"**: galeria interativa em formato de parede de quadros |
| **Plaquinha "EMERSON" no espelho** | Placa preta, letras brancas condensadas | **Plaquinha de nome**: rótulo dos barbeiros em todo o site |
| **Lavatórios pretos e toalhas brancas enroladas** | Pilhas de toalhas na prateleira de tijolo | Imagem do ritual (toalha quente) |
| **Cano vermelho / detalhes vermelhos** | Vermelho saturado pontual | Justifica o vermelho da listra do logo como microdestaque |
| **Luz** | Tungstênio quente, contraste dramático, sombras profundas | Tratamento de foto: quente, pretos densos, grão leve |

### 2.2 O logo

- **"TAZZ"**: grotesca **condensada** e pesada, em que as letras **alargam progressivamente** (T e A estreitos, o primeiro Z mais largo, o último Z largo). **Essa progressão de largura vira a assinatura de movimento do site** (§6).
- **"SOCIAL CLUB"**: geométrica sem serifa *extra-bold* (equivalente visual: **Montserrat ExtraBold/Black**).
- **Barra inferior** branca com **duas listras, azul e vermelha** (cores de poste de barbeiro). **Vira a barra de progresso do loading** e o detalhe dos botões.
- **"B A R B E A R I A"**: Montserrat SemiBold com espaçamento de ~0,6 em. É o estilo dos *eyebrows* do site.
- Versões vistas: branco sobre preto (perfil, AppBarber). No salão existe o logo em **letras 3D grafite sobre a parede preta** (aparece no reflexo do espelho e no post fixado do Instagram).
- **Pedir o arquivo vetorial (SVG/AI)**. Se não existir, vetorizar a partir do PNG de 1080 px do AppBarber.

### 2.3 Fotos do Instagram: elementos extras

- **Piso xadrez preto e branco** na área do lavatório → padrão da seção infantil e da página 404.
- **Poste de barbeiro** (vermelho/branco/azul) na parede de tijolo → indicador de scroll + transição de página.
- **Bicicleta pendurada** e **placa "HERIVELTO"** → reforçam o tom "casa com história".
- **Porta amarela** (detalhe pontual, não entra na paleta).
- **Toalha quente / barba tradicional** feita pelo Herivelto → imagem âncora do ritual.
- Eventos: **DJ**, palco do **Lidera** (Paranaguá), show → seção Tazz Experience.

### 2.4 Mood statement

> **Um clube de barbeiros noturno com alma de casa de família.** Paredes pretas e tijolo aparente recortados por spots âmbar, couro conhaque que range na cadeira, espelhos de moldura verde-sálvia e uma parede de quadros que conta a história da casa. Retrô sem virar fantasia, premium sem ficar frio: o lugar onde pais, filhos e avôs se sentam na mesma cadeira.

---

## 3. Inspirações: estudo ao vivo (Claude in Chrome, 23/11/2026)

### 3.1 crispmtl.com (inspiração principal)

**O que foi observado na prática:**

- **Stack:** Webflow + GSAP 3.15 (com Observer) + jQuery. Agendamento por widget (Squire), tradução com Weglot.
- **Valores medidos:** fundo `#F5F4F1` (off-white), texto `#0A090C`, linhas de grid `#E6E8E4` (1 px). H1 com **92 px / line-height 1.0**, peso 700. Fontes: **Helvetica Neue LT Std Bold Extended** (display, sempre caixa alta) + **Perfectly Nineties** (serifada, só em rótulos pequenos de 14 px, como "Our Story", "Est. 2018" e "From Montreal, with Love") + Helvetica Neue (corpo).
- **Entrada / hero:** não há loader separado. A foto do hero (barbeiro trabalhando) entra sob uma camada escura que clareia, e o título "MORE THAN A BARBER SHOP" revela **palavra por palavra, de cinza translúcido para branco** (~1,5 s). Botão "BOOK NOW" branco e retangular, sem raio. Na segunda visita (cache), tudo é instantâneo.
- **Grid visível:** **linhas verticais finas de coluna** atravessam a página inteira, por trás do conteúdo. É a assinatura visual do site.
- **Header:** hambúrguer à esquerda, logo "CRISP" no centro, "BOOK NOW" à direita. Fixo, e **muda de cor conforme o fundo** (claro sobre a foto, escuro sobre o off-white).
- **CTA flutuante:** botão "Réserver maintenant" fixo no canto inferior direito, presente em toda a página.
- **Seções da home, em ordem:**
  1. Hero full-bleed com título + Book Now.
  2. **"Our Story"**: foto com *motion blur* à esquerda + "7 YEARS OF CRISP." enorme + parágrafo à direita + Book Now.
  3. **Índice com hover** ("LOCATIONS / SERVICES / PORTFOLIO / COLLABS / ACADEMY"): no hover, a palavra **desloca ~20 px para a direita** e a foto ao lado **troca com crossfade e uma leve distorção em perspectiva**.
  4. **"2 LOCATIONS, SAME GREAT CUTS."**: acordeões por unidade (endereço, horário, foto, Book Now).
  5. **"SEE OUR PRICE LIST."**: 3 colunas com borda (Stylist / Junior Stylist / Junior Barber), 5 serviços cada.
  6. **"WHAT WE DO BEST."**: 3 retratos de cortes que **trocam de posição sozinhos** de tempos em tempos + "View all".
  7. **"COLLABS"**: marquee infinito de logos de parceiros.
  8. **"DISCOVER CUTTING CLUB ACADEMY"**: foto full-bleed de um estúdio (com **tijolo aparente**) e título centralizado.
  9. **"GIVE US / [grade 3×2 de rostos P&B] / A SHOUT"** + Book Now, sobre fundo preto.
  10. Endereços e horários em 2 colunas + **wordmark "CRISP" gigante** ocupando a largura toda + rodapé (copyright, privacidade, redes, créditos).
- **Menu:** ao clicar no hambúrguer, **a página inteira encolhe (~55%) e desliza para o canto inferior direito**, revelando um fundo preto com links gigantes (ABOUT, PORTFOLIO, CAREERS, CONTACT, ACADEMY, FRANÇAIS). No hover o link fica cinza. O ícone vira X.
- **Página interna (Portfolio):** abas tipográficas gigantes (PORTFOLIO ativa em preto, COLLABS inativa em cinza) + grade de fotos quadradas. A troca de página foi quase instantânea (sem transição custom perceptível).
- **Não foi possível observar:** o layout mobile do Crisp (o redimensionamento da janela não foi aplicado no navegador). As notas de mobile deste documento são decisões nossas, não observações.

| **Pegar (no espírito)** | **Adaptar à Tazz** | **Descartar** |
|---|---|---|
| Tipografia display gigante em caixa alta como herói visual | Linhas de grid → **hairlines do teto de tábuas**, claras sobre o preto | Paleta clara/off-white (a Tazz é escura e quente) |
| Header logo-centro + menu + "Agendar" | Menu "página encolhe" → **a página vira reflexo dentro de uma moldura de espelho verde-sálvia** | Visual Swiss frio e sem textura |
| CTA de agendamento flutuante | Índice com hover e troca de imagem → imagem dentro da **moldura-espelho**, com a palavra **esticando na largura** (fonte variável) | Seção "Collabs" de marcas (a Tazz não tem) → vira "Onde a Tazz já esteve" (eventos) |
| Seção "Our Story" (foto borrada + número grande + texto) | Tabela de preços por nível → **por barbeiro (com plaquinha de nome)** e abas por categoria | Acordeão de unidades (só há uma unidade) |
| Wordmark gigante no rodapé | Grade de rostos "Give us a shout" → **"SENTA QUE A CASA É SUA"** com rostos de clientes do Instagram | Hero sem loader (queremos um momento de entrada) |
| Revelação do título palavra por palavra | Seção full-bleed estilo "Academy" → **Tazz Experience** | Tradução FR/EN (o site é só PT-BR) |

### 3.2 gentlemen-barberclubs.de

- **Stack:** jQuery + Stellar.js (parallax) + smooth-scroll. Selo Awwwards Honors.
- **Observado:** fundo com **textura de papel**. Transições entre seções feitas com **bordas de pincel/tinta rasgada** (preto ↔ branco). Títulos em **tipografia com textura dourada** (fonte *Gin-Rough*) entre **ornamentos de linha com ponto**. Hero com foto de dois barbudos brindando e o emblema dourado com poste de barbeiro. **Objetos recortados em parallax** nas bordas (pincel de barbear, copo de uísque, navalha). Seções: intro, "Barbers" (dono numa poltrona chesterfield), citação em serifada itálica, galeria do espaço (sofás chesterfield, cabeça de javali, quadros, caixa registradora antiga), patrocinadores, "Bekannt aus" (imprensa), citação do dono, contato + Google Maps.

| **Pegar** | **Adaptar** | **Descartar** |
|---|---|---|
| Materialidade: textura real em toda a página | Borda de pincel → **borda de tijolo/rejunte**: as seções se encontram em uma linha "quebrada" de tijolos (SVG) | Dourado foil (fora da paleta Tazz) |
| Galeria do espaço como protagonista | Citação do dono → **citação do Herivelto** em serifada itálica | Fonte Gin-Rough / estética "western" |
| "Conhecido de" (imprensa) | → **"Onde a Tazz já esteve"** (shows e eventos) | Props recortados flutuando (datado) |
| Ornamentos sutis | → **plaquinha de nome + listras** como ornamentos da marca | Iframe do Google Maps padrão (pesado, cookies) |

### 3.3 shedbarber.com/locations/bouldin

- **Stack:** WordPress + jQuery + slick + multiscroll; agendamento por injector (Boulevard). Fontes: GT America (+ Extended), Freight Micro (itálico) e um script (Cerulean NF).
- **Observado:** H1 de **SEO local** ("Barber shop in Bouldin, South Austin (78704)"). Abas de unidade (ativa em vermelho). Bloco dividido em texto (endereço, horário, descrição, links "Book Online / View on Map" em serifada itálica sublinhada de vermelho) + foto P&B. **Emblema "SHED CREW"**. **Grade da equipe** com retratos P&B, nome, "Barber – Licensed 2015" e **"Book with Nicky"** (agendamento por barbeiro). Depoimento com 5 estrelas vermelhas e citação itálica. Mapa em tons de cinza. **Selo flutuante "Book your Appointment online"** em script no canto inferior direito.

| **Pegar** | **Adaptar** | **Descartar** |
|---|---|---|
| **"Agendar com o Ian"**: CTA por barbeiro | Retratos P&B → **P&B por padrão, cor + luz no hover** | Stack WordPress/jQuery |
| H1 com SEO local | Emblema da equipe → **selo giratório "PADRÃO TAZZ"** | Layout branco genérico |
| Depoimento com estrelas | Selo flutuante de agendamento → **botão magnético "Agendar horário"** | Carrossel slick |
| Mapa estilizado | → **mapa estático escuro** com link para o Google Maps | — |

---

## 4. Conceito criativo: "A CASA ACENDE"

### 4.1 A grande ideia

A coisa mais marcante do salão é **a luz**: dezenas de spots em trilho, pendentes verdes e o brilho âmbar no tijolo sobre um fundo preto. O site **começa no escuro e acende**. A narrativa é a de **chegar de noite em um clube**: as luzes acendem, você é recebido, senta na cadeira, vive o ritual, conhece quem cuida de você, olha a parede de quadros, lê o que os outros contam e volta.

> **Arco narrativo:** Escuro → as luzes acendem (loader) → a casa (hero) → a história (fundador) → o ritual → o cardápio → a equipe → os pequenos → a parede → as vozes (828) → a Tazz fora de casa (eventos) → a porta aberta (visite) → a assinatura (TAZZ gigante).

### 4.2 Os 6 movimentos-assinatura (o "toque Tazz")

1. **Luzes acendendo**: loading screen com spots que acendem em sequência; a barra listrada do logo é a barra de progresso.
2. **Lanterna no cursor**: no desktop, o cursor é uma luz quente. Em seções escuras ele **revela o tijolo** e ilumina a foto do hero.
3. **Esticar como o logo**: títulos em fonte de **largura variável** que **alargam** ao entrar na tela, como as letras de "TAZZ" no logo (do condensado ao largo).
4. **Moldura de espelho**: imagens e o próprio menu aparecem dentro da moldura verde-sálvia dos espelhos do salão.
5. **Pendente que desce**: luminária verde que desce balançando e "acende" o título da seção (usada no máximo 3 vezes).
6. **Listras do poste**: indicador de scroll e transição entre páginas com as listras branco/vermelho/azul girando.

### 4.3 Por que não é um clone do Crisp

O Crisp é **claro, plano, frio e suíço**. A Tazz será **escura, texturizada, quente e teatral**. Pegamos do Crisp a **estrutura** (tipografia gigante, grid visível, índice com hover, menu que encolhe a página, tabela por nível, wordmark no rodapé) e trocamos toda a **pele e o comportamento**: luz, materiais, largura variável, espelho, listras, família. A tabela da §16 resume a diferença.

---

## 5. Identidade visual

### 5.1 Paleta (tokens)

| Token | Hex | Papel | Origem | Contraste |
|---|---|---|---|---|
| `--preto-parede` | `#121212` | **Fundo principal** | Paredes pretas | — |
| `--carvao` | `#1B1B1D` | Fundo secundário, cards | Teto/lavatórios | — |
| `--grafite` | `#2A2A2C` | Bordas, hairlines fortes | Logo 3D na parede | — |
| `--papel` | `#EFE9DF` | **Texto sobre escuro**; fundo das seções claras (cardápio) | Rejunte / toalhas | 15,5 : 1 sobre `#121212` ✅ |
| `--tijolo` | `#B4835F` | Destaque quente, títulos sobre preto, ícones | Tijolo | 5,7 : 1 sobre `#121212` ✅ AA |
| `--tijolo-escuro` | `#7E5640` | Sombras da textura, estados pressionados | Tijolo na sombra | decorativo |
| `--couro` | `#9A5230` | **Cor de ação** (hover/preenchimento de CTA, aba ativa) | Cadeiras | `--papel` sobre couro: 4,8 : 1 ✅ |
| `--salvia` | `#6F7766` | Molduras-espelho, superfícies de UI | Espelhos/bancadas | 4,0 : 1 (só texto grande/decorativo) |
| `--salvia-escuro` | `#4F5648` | Bordas das molduras, sombra | Espelhos | decorativo |
| `--verde-pendente` | `#2E4B3C` | Luminária SVG, fundo da seção infantil (com xadrez) | Pendentes | decorativo |
| `--madeira` | `#4A2F20` | Faixas de piso, rodapé | Piso | decorativo |
| `--luz-ambar` | `#F3C98B` | **Brilhos**: cone de luz, cursor, glow (sempre com transparência) | Lâmpadas | — |
| `--listra-vermelha` | `#D22630` | Só microdetalhes: barra do logo, poste, estrelas | Logo | — |
| `--listra-azul` | `#1F3A93` | Só microdetalhes: barra do logo, poste | Logo | — |

**Regras:** cerca de 70% preto/carvão, 15% papel (texto e seções claras), 10% tijolo/couro, 5% sálvia/verde. **Vermelho e azul nunca são fundo**: aparecem só como listras finas (≤ 6 px) ou ícones.

### 5.2 Tipografia (todas gratuitas, auto-hospedadas via Fontsource)

| Função | Família | Pesos / eixos | Fallback | Por quê |
|---|---|---|---|---|
| **Display** | **Anybody** (variável) | `wght 700–900`, **`wdth 50–150`** | `"Arial Narrow", Impact, sans-serif` | O eixo de largura vai do **condensado do "TAZZ"** ao **estendido do Crisp**: é a fonte da animação-assinatura |
| **Rótulos / eyebrows / botões** | **Montserrat** | 600, 700, 800 | `system-ui, sans-serif` | É a fonte (ou quase) do "SOCIAL CLUB" e do "BARBEARIA" do logo |
| **Corpo** | **Manrope** (variável) | 400, 500, 600 | `system-ui, -apple-system, "Segoe UI", sans-serif` | Legível, contemporânea, com números tabulares para preços |
| **Acento serifado** | **Instrument Serif** | 400 itálico | `Georgia, serif` | Faz o papel da "Perfectly Nineties" do Crisp em rótulos pequenos e citações, mas mais calorosa |

**Escala (fluida):**

| Estilo | Fonte | Tamanho | Line-height | Tracking | Uso |
|---|---|---|---|---|---|
| `display-xxl` | Anybody 900, wdth var. | `clamp(72px, 15vw, 260px)` | 0.82 | -0.02em | "PADRÃO TAZZ", wordmark do rodapé |
| `display-xl` | Anybody 800 | `clamp(56px, 10vw, 168px)` | 0.86 | -0.015em | Títulos de seção |
| `display-l` | Anybody 800 | `clamp(40px, 6.5vw, 104px)` | 0.9 | -0.01em | Subtítulos grandes, índice |
| `h3` | Anybody 700, wdth 110 | `clamp(24px, 2.6vw, 40px)` | 1.0 | 0 | Nome de serviço, nome do barbeiro |
| `eyebrow` | Montserrat 600 caps | `12px → 13px` | 1.2 | **0.38em** | "B A R B E A R I A", rótulos |
| `label-serif` | Instrument Serif itálico | `clamp(17px, 1.4vw, 22px)` | 1.2 | 0 | "Nossa história", "Desde [ANO]" |
| `quote` | Instrument Serif itálico | `clamp(28px, 3.6vw, 56px)` | 1.1 | -0.01em | Depoimentos, citação do fundador |
| `body-l` | Manrope 500 | `clamp(18px, 1.5vw, 22px)` | 1.5 | 0 | Parágrafos de abertura |
| `body` | Manrope 400 | `16px → 17px` | 1.65 | 0 | Texto corrido |
| `price` | Manrope 600, `tabular-nums` | `clamp(18px, 1.6vw, 24px)` | 1 | 0 | Preços |
| `button` | Montserrat 700 caps | `13px → 14px` | 1 | 0.14em | Botões |

Todos os displays em **caixa alta**. Carregar só os subsets `latin` + `latin-ext` (acentos).

### 5.3 Texturas e materiais

| ID | Textura | Como produzir | Onde usar | Especificação |
|---|---|---|---|---|
| **T-01** | **Tijolo aparente** | Fotografar a parede do salão de frente, com luz difusa, e transformar em *tile* sem emenda. Plano B: textura CC0 (Poly Haven / ambientCG "bricks") recolorida para `--tijolo` | Fundo das seções S2 e S11 (sob gradiente preto de 70–85%); camada revelada pela lanterna do cursor; borda "rejunte" entre seções | 1024×1024, AVIF ≤ 70 KB + WebP |
| **T-02** | **Madeira escura (piso)** | Foto do piso do salão / CC0 "wood floor" | Faixa do cardápio, rodapé | 1024×512 tile, ≤ 50 KB |
| **T-03** | **Teto de tábuas** | CSS puro: `repeating-linear-gradient` com hairlines `rgba(239,233,223,.06)` | Grid vertical global | 0 KB |
| **T-04** | **Couro conhaque** | Macro da cadeira → tile de grão sutil | Preenchimento de hover dos botões, aba ativa | 256×256, ≤ 15 KB, `mix-blend-mode: overlay` 25% |
| **T-05** | **Grão de filme** | PNG de ruído 256×256 animado em `steps(6)` | Overlay global (`opacity .05–.07`, `pointer-events: none`) | ≤ 20 KB |
| **T-06** | **Papel / cardápio** | CC0 "paper" quase liso, tom `--papel` | Seções claras (cardápio de serviços) | 1024 tile, ≤ 50 KB |
| **T-07** | **Xadrez preto e branco** | SVG/CSS (`conic-gradient`) a 45° em perspectiva | Seção infantil, página 404 | 0 KB |
| **T-08** | **Borda de tijolo** | SVG de uma linha irregular de tijolos (3 variações) | Separador entre seção escura e seção de tijolo | ≤ 4 KB cada |

### 5.4 Grid e espaçamento

- **Desktop (≥ 1024 px):** 12 colunas, gutter 24 px, margem lateral `clamp(20px, 3vw, 48px)`, largura máxima de conteúdo 1600 px.
- **Hairlines visíveis:** 6 linhas verticais (a cada 2 colunas) em `rgba(239,233,223,.06)` sobre escuro e `rgba(18,18,18,.08)` sobre papel. Ficam fixas atrás do conteúdo como as tábuas do teto. No scroll elas fazem um **parallax de 0,95×** (quase imperceptível, mas dá profundidade).
- **Tablet:** 8 colunas / 4 hairlines. **Mobile:** 4 colunas / 2 hairlines, margem 20 px.
- **Ritmo vertical:** espaçamento base de 8 px. Seções com padding `clamp(96px, 14vw, 220px)` em cima e embaixo.

### 5.5 Elementos gráficos recorrentes

| Elemento | Descrição | Uso |
|---|---|---|
| **Plaquinha de nome** | Retângulo `--preto-parede` com borda 1 px `--grafite`, texto Anybody 800 wdth 60 caps `--papel`, padding 6×12 | Nomes dos barbeiros, colunas da tabela, rótulos de foto |
| **Moldura-espelho** | Borda 12–16 px `--salvia` com bevel interno (sombra `--salvia-escuro` + 1 px highlight `rgba(255,255,255,.08)`) | Hover do índice, cards da equipe, menu |
| **Barra listrada** | Barra `--papel` com 2 listras (azul, vermelho) no terço final, como no logo | Barra de progresso do loader, sublinhado de links ativos, divisores |
| **Pendente verde** | SVG da luminária esmaltada (corpo `--verde-pendente`, interior `--papel`, lâmpada `--luz-ambar`) pendurada por um fio | Sobre os títulos de S2, S5 e S12 |
| **Poste de barbeiro** | Cilindro com listras diagonais vermelho/branco/azul | Indicador de scroll, transição, cursor de "arrastar" |
| **Selo "PADRÃO TAZZ"** | Texto circular "PADRÃO TAZZ · BARBEARIA · PARANAGUÁ – PR ·" em volta da tesoura | Perto dos CTAs, gira com o scroll |

### 5.6 Fotografia: tratamento

- **Look:** quente (temperatura +8 a +12), pretos densos (curva com *toe* baixo), realces suaves, saturação −10%, exceto couro e tijolo. Grão leve aplicado pelo overlay global, não "queimado" na foto.
- **Equipe:** **P&B por padrão** (como o Shed). No hover/foco, transição para cor + luz âmbar.
- **Hero:** duas versões do mesmo arquivo: **"escura"** (−1,3 EV, base) e **"acesa"** (exposição normal + glow nos spots) para o efeito de lanterna/WebGL.
- **Proporções padrão:** 16:9 (full-bleed), 4:5 (retratos e mobile), 3:4 (cards), 1:1 (detalhes).

### 5.7 Iconografia

Traço de 1,5 px, cantos levemente arredondados, estilo "letreiro". Set mínimo: tesoura, navalha, pincel, toalha, ar-condicionado (climatizado), copo (bar), carro (estacionamento), relógio (hora marcada), criança, PIX, cartão, pin, WhatsApp, Instagram, Facebook. Base Phosphor (light), redesenhando os que faltarem. **No hover, o traço se desenha** (`stroke-dashoffset`, 0,6 s).

### 5.8 Tokens CSS (ponto de partida)

```css
:root {
  --preto-parede:#121212; --carvao:#1B1B1D; --grafite:#2A2A2C;
  --papel:#EFE9DF; --tijolo:#B4835F; --tijolo-escuro:#7E5640;
  --couro:#9A5230; --salvia:#6F7766; --salvia-escuro:#4F5648;
  --verde-pendente:#2E4B3C; --madeira:#4A2F20; --luz-ambar:#F3C98B;
  --listra-vermelha:#D22630; --listra-azul:#1F3A93;

  --f-display:"Anybody Variable","Arial Narrow",Impact,sans-serif;
  --f-label:"Montserrat",system-ui,sans-serif;
  --f-body:"Manrope Variable",system-ui,-apple-system,"Segoe UI",sans-serif;
  --f-serif:"Instrument Serif",Georgia,serif;

  --ease-out:cubic-bezier(.16,1,.3,1);      /* revelações */
  --ease-in-out:cubic-bezier(.76,0,.24,1);  /* wipes/transições */
  --dur-micro:.3s; --dur-reveal:1s; --dur-transicao:1.1s;
}
```

---

## 6. Linguagem de movimento

**Personalidade:** *"Pesado e preciso como uma navalha. Quente e lento como luz de tungstênio."* As revelações são confiantes, com peso, sem quicar. **Só duas coisas balançam:** as luminárias e os quadros da parede (física de algo pendurado). Na seção infantil o movimento pode ser brincalhão (elástico).

| Token | Valor | Uso |
|---|---|---|
| `tazz.out` | `CustomEase "0.16,1,0.3,1"` | Entrada de texto, imagem e card |
| `tazz.inOut` | `CustomEase "0.76,0,0.24,1"` | Wipes, menu, transição de página, cortinas |
| `tazz.swing` | `elastic.out(1, 0.42)` | Pendente, quadros, seção infantil |
| `power2.out` | — | Hovers |
| Micro (hover/foco) | 0,25–0,35 s | Botões, links, cards |
| Revelação | 0,8–1,2 s | Títulos, imagens |
| Transição | 0,9–1,4 s | Menu, troca de página |
| Stagger | caracteres 0,018–0,025 s · palavras 0,07 s · itens 0,09 s | SplitText |

**Efeitos-assinatura (especificação):**

1. **Esticar (wdth):** o título é dividido em caracteres (SplitText). Cada caractere anima `font-variation-settings` de `"wdth" 50` → valor final (75–130, conforme o design) + `yPercent 110 → 0`. Com `scrub` nos títulos de seção, ou disparado uma vez (1,1 s, `tazz.out`, stagger 0,02).
   ```js
   gsap.from(split.chars, {
     yPercent: 110, '--wdth': 50, stagger: .02, duration: 1.1, ease: 'tazz.out',
     scrollTrigger: { trigger: el, start: 'top 80%' }
   }); // CSS: font-variation-settings: "wdth" var(--wdth, 100);
   ```
2. **Revelação de imagem:** `clip-path: inset(100% 0 0 0)` → `inset(0)` + a imagem interna com `scale 1.25 → 1` (1,2 s, `tazz.out`).
3. **Parallax de imagem:** `yPercent -8 → 8` com scrub, dentro de um contêiner com `overflow: hidden`.
4. **Botão magnético:** desloca até 30% da distância do ponteiro (raio de 80 px). O couro preenche da esquerda (`scaleX 0 → 1`, 0,35 s) e o texto troca para `--papel`.
5. **Links:** sublinhado com a **barra listrada** que cresce da esquerda (0,3 s) e sai pela direita.

**Regras do que nunca anima:** preços e horários (sempre legíveis na hora), formulários, texto corrido longo (só um fade simples de bloco).

---

## 7. Arquitetura do site

### 7.1 Mapa do site

```
/                     Home: a experiência completa (S0–S13)
/servicos             Cardápio completo, filtros por categoria e por barbeiro
/galeria              A Parede: galeria completa (arrastável)
/experience           Tazz Experience: eventos e orçamento via WhatsApp
/404                  "Essa cadeira está vazia."
(fase 2, opcional) /equipe/[nome]  Página de cada barbeiro
```

### 7.2 Navegação

- **Header:** `MENU` (hambúrguer + palavra) à esquerda · **logo horizontal** (SVG) no centro · `AGENDAR` à direita.
- **Links do menu:** A Casa · Serviços · Equipe · Galeria · Tazz Experience · Visite. Rodapé do menu: status "Aberto agora", endereço, WhatsApp, Instagram.

### 7.3 Destinos dos CTAs

| CTA | Destino |
|---|---|
| **Agendar horário** (principal) | `https://sites.appbarber.com.br/tazzsocialclubl-ri8p` (nova aba) |
| **Agendar com [barbeiro]** | Mesmo link (o app não tem deep link por profissional) + o nome do barbeiro no texto para orientar |
| **Chamar no WhatsApp** | `https://wa.me/5541998037006?text=Ol%C3%A1%2C%20Tazz!%20Vim%20pelo%20site%20e%20quero%20agendar%20um%20hor%C3%A1rio.` |
| **Tazz Experience (orçamento)** | `https://wa.me/5541998037006?text=Ol%C3%A1%2C%20Tazz!%20Quero%20levar%20a%20Tazz%20Experience%20para%20o%20meu%20evento.` |
| **Como chegar** | Link do Google Maps do perfil da Tazz |
| **Instagram / Facebook** | instagram.com/tazzsocialclub · facebook.com/tazzsocialclub |

---

## 8. Elementos globais

### 8.1 Loading screen: "Acendendo as luzes"

- **Sequência (primeira visita, 1,8 s mínimo / 3,2 s máximo):**
  1. **0–0,3 s**: tela `--preto-parede`. No canto inferior esquerdo, o contador `000` (Montserrat 600, 12 px, tracking .38em); no inferior direito, `PARANAGUÁ — PR`.
  2. **0,3–1,4 s**: no topo, um **trilho com 5 spots** (SVG). Cada spot **acende com flicker** (`opacity 0 → 1 → .35 → 1` em 0,22 s, stagger 0,16 s) e projeta um **cone de luz âmbar** (gradiente linear com blur, `opacity .18`) para baixo.
  3. **Junto com os spots**, no centro, o logo: as letras de **TAZZ sobem e alargam** de `wdth 50` até as larguras finais do logo (T 55 · A 60 · Z 95 · Z 130). "SOCIAL CLUB" entra com máscara da esquerda.
  4. **Progresso real**: a **barra do logo** preenche em `--papel` conforme o carregamento (fontes via `document.fonts.ready` + imagem do hero + texturas críticas). Em 100%, as **listras azul e vermelha encaixam** com um pequeno *snap* (`back.out(3)`, 0,3 s). O contador acompanha até `100`.
  5. **Saída (0,9 s, `tazz.inOut`)**: os cones de luz se abrem e se fundem num clarão âmbar a 10%; a tela preta **se divide no meio como portas duplas** (duas metades com `xPercent ±100`), revelando o hero, cuja imagem faz `scale 1.15 → 1` (1,6 s).
- **Visita repetida** (`sessionStorage`): versão curta de 0,7 s (só o logo acende e as portas abrem).
- **Reduced motion:** fade de 0,3 s do logo estático, sem flicker.
- **Mobile:** igual, com 3 spots em vez de 5.
- **Som (opcional, desligado por padrão):** clique de interruptor. Só toca se o visitante ligar o "Som da casa" (§8.9).

### 8.2 Header

- Fixo, 72 px (desktop) / 60 px (mobile). **Esconde ao descer** (`yPercent -100`, 0,4 s) e **reaparece ao subir**.
- **Tema por seção**: cada `<section data-theme="escuro|claro|tijolo">` alterna a cor do header via ScrollTrigger (`onToggle`), com crossfade de 0,3 s. Não usamos `mix-blend-mode: difference`, que distorce sobre tijolo e foto.
- **Badge "Aberto agora"** ao lado do botão AGENDAR (só no desktop): bolinha verde pulsando + "Aberto · fecha às 19h". Calculado em JS no fuso `America/Sao_Paulo` a partir do `hours.json`.

### 8.3 Menu: "Reflexo no espelho"

- **Desktop:** ao clicar em MENU, a página inteira (`#app`) **encolhe para 0,52**, desliza para a direita e para baixo e **recebe a moldura-espelho verde-sálvia** (borda de 14 px que aparece junto), com `rotateY(-6deg)` e `perspective: 1600px`. O resultado parece **um espelho pendurado na parede, refletindo o site**. Atrás, a parede é preta com o tijolo surgindo na metade direita. À esquerda, os links gigantes (Anybody 800, `display-l`) entram com stagger 0,06 s, vindos de `wdth 50`.
- **Hover de link:** a palavra **estica** (`wdth 85 → 125`, 0,45 s) e a barra listrada sublinha. Um mini-preview da seção aparece dentro do espelho (a página rola até ela por trás).
- **Clicar no espelho** (na página reduzida) fecha o menu. Clicar num link fecha o menu e faz scroll suave até a seção.
- **Duração:** abrir 0,9 s / fechar 0,7 s, `tazz.inOut`.
- **Mobile:** o menu é uma tela cheia preta que desce do topo (`clip-path`, 0,6 s). A página por trás só escurece e encolhe para 0,94 (sem moldura). Links com `display-l` e área de toque ≥ 56 px. Rodapé do menu com Aberto agora · WhatsApp · Instagram.
- **Acessibilidade:** `role="dialog"`, `aria-modal`, foco preso, `Esc` fecha, foco volta ao botão.

### 8.4 Cursor: "Lanterna"

- **Só em `(pointer: fine)` e `(hover: hover)`.**
- **Padrão:** ponto `--luz-ambar` de 8 px + anel de 36 px (borda 1 px `--papel` a 40%), com *lerp* de 0,18.
- **Modo lanterna** (seções com `data-cursor="lanterna"`: hero, história, visite): o anel vira um **halo de luz quente de 280 px** (`radial-gradient` âmbar, `mix-blend-mode: soft-light`). Ao mesmo tempo, uma camada de **tijolo/foto "acesa"** é revelada por máscara CSS na posição do mouse:
  ```css
  .acesa{ mask-image: radial-gradient(220px circle at var(--mx) var(--my), #000 0%, transparent 70%); }
  ```
- **Estados com rótulo:** sobre CTAs o anel cresce para 72 px com o texto "AGENDAR". Na galeria: "ARRASTE", e o anel vira um mini poste de barbeiro girando. Sobre imagens: "VER".
- **Desativado** em touch, em `prefers-reduced-motion` e quando o "Pausar animações" estiver ativo.

### 8.5 CTA flutuante de agendamento

- **Desktop:** pílula fixa no canto inferior direito, "AGENDAR HORÁRIO" com mini-listras à esquerda, fundo `--papel`, texto `--preto-parede`. **Magnético**, com preenchimento de couro no hover. Ao lado, o **selo "PADRÃO TAZZ"** (80 px) girando com o scroll (`rotation = scrollY * 0.08`).
- **Some** quando a seção S12 (Visite) ou o rodapé está visível, para não duplicar CTA.
- **Mobile:** **barra inferior fixa** de 64 px + `safe-area-inset-bottom`, com dois botões: `AGENDAR` (70%) e o ícone do WhatsApp (30%). Aparece depois de 60% de scroll do hero.

### 8.6 Indicador de scroll: poste de barbeiro

- **Desktop:** cilindro vertical de 6×120 px na borda direita, centralizado. As listras diagonais se movem com o progresso do scroll (`background-position-y`) e aceleram com a velocidade (Lenis `velocity`). No hover, expande para mostrar os nomes das seções. **Mobile:** oculto.

### 8.7 Transição de página: "Listras"

- **Saída (0,55 s):** três faixas diagonais de 140% da altura, **papel, vermelho e azul** (proporção 60/20/20), cruzam a tela da esquerda para a direita, inclinadas a −20°, como o giro de um poste. Atrás delas a tela fica `--preto-parede` e o logo pisca no centro.
- **Entrada (0,6 s):** o preto sobe como uma cortina (`clip-path inset(0 0 100% 0)`) e o título da nova página faz o efeito "esticar".
- **Implementação:** Astro `<ClientRouter />` + eventos `astro:before-swap` / `astro:after-swap` disparando a timeline GSAP. Reduced motion: crossfade de 0,2 s.

### 8.8 Overlay de grão + vinheta

Grão de filme T-05 por cima de tudo (`z-index` alto, `pointer-events: none`), com `opacity .06` no escuro e `.035` no claro. Vinheta radial sutil nas seções de foto.

### 8.9 Controles de experiência (no rodapé e no menu)

- **"Pausar animações"** (toggle): desliga Lenis, cursor, WebGL, marquees e o efeito "esticar". Fica salvo em `localStorage`.
- **"Som da casa"** (opcional, fase 2, desligado por padrão): ambiente de barbearia baixinho (máquina ao longe, vinil) e cliques sutis no hover. Só toca depois de um clique explícito.

---

## 9. Home: experiência seção por seção

> Formato: **Objetivo · Desktop · Mobile · Texto · Imagens · Movimento · Reduced motion**. Os IDs de imagem (IMG-xx) estão na §12.

### S1. Hero: "A casa acende" · `data-theme="escuro"` · `data-cursor="lanterna"`

- **Objetivo:** impacto imediato + agendar em 1 clique + prova social.
- **Desktop:** foto full-bleed do salão (**IMG-01**, a foto anexada) na versão **escura**. Por cima, o título ocupa a metade inferior:
  - Eyebrow (Montserrat): `B A R B E A R I A · P A R A N A G U Á — P R`
  - Display XXL: **PADRÃO / TAZZ.** (duas linhas, alinhado à esquerda, com wdth diferentes por letra ecoando o logo)
  - Subtítulo (`label-serif`, 22 px): *Uma nova experiência para uma antiga tradição.*
  - Botões: `AGENDAR HORÁRIO` (papel) + `CONHECER A CASA ↓` (contorno)
  - Canto inferior direito: chip **"5,0 ★★★★★ · 828 avaliações no Google"** com link para as avaliações.
  - Canto inferior esquerdo: mini poste de barbeiro com "Role" (scroll cue).
- **Luz:** a lanterna do cursor ilumina a foto (camada "acesa" por máscara). **Com WebGL (desktop, opcional, §13.4):** cones de luz saindo dos spots reais da foto, com **partículas de poeira** flutuando dentro dos cones e um leve *heat haze* ao redor do cursor.
- **Mobile:** foto em 4:5, recortada na cadeira central (`object-position: 58% 60%`). Título `clamp(64px, 19vw, 96px)`. Botões empilhados com largura total. Chip de avaliação acima dos botões. A "lanterna" vira **uma luz que passeia sozinha** devagar (loop de 12 s em trajetória de Lissajous) sobre a foto.
- **SEO:** o `<h1>` contém "Barbearia Tazz Social Club, Paranaguá – PR" (eyebrow) + "Padrão Tazz" (display). Mesmo princípio do H1 local do Shed.
- **Movimento:** depois do loader, o eyebrow digita a partir da máscara (0,6 s). "PADRÃO" e "TAZZ." fazem o **esticar** (1,2 s, stagger 0,025). O subtítulo sobe com fade (0,8 s). Os botões entram com stagger 0,1. O chip conta de 0 → 828 (1,4 s). **Scroll:** a foto faz parallax `yPercent 0 → 12` e escurece mais 20%; o título sobe 1,4× mais rápido (sensação de profundidade).
- **Reduced motion:** tudo já visível, foto estática na versão intermediária.

### S2. A história: "Mais de 10 anos de navalha" · `data-theme="tijolo"`

- **Objetivo:** humanizar e mostrar o fundador e a cultura da casa.
- **Desktop:** fundo de **tijolo T-01 sob gradiente preto de 82%**, separado do hero pela **borda de tijolo** T-08. Layout inspirado no "Our Story" do Crisp:
  - Coluna 1–4: retrato do Herivelto (**IMG-02**) dentro da moldura-espelho, com uma **segunda camada borrada em movimento** (motion blur) que se desfaz para a nítida conforme o scroll (como a foto borrada do Crisp, só que *resolvendo*).
  - Topo: `label-serif` *Nossa história* à esquerda e *Desde [ANO]* à direita.
  - Colunas 5–8: display-xl **"+10 ANOS / DE NAVALHA."**, com o **pendente verde** descendo sobre ele e acendendo.
  - Colunas 9–12: parágrafo (body-l):
    > A Tazz nasceu das mãos do Herivelto: mais de dez anos de cadeira, aprendendo ao lado de grandes nomes da barbearia nacional e internacional. Aqui, corte e barba vêm com conversa, toalha quente e atenção total. Um ambiente vintage com alma contemporânea, onde pais, filhos e avôs dividem a mesma cadeira.
    >
    > **Lá fora, a correria. Aqui dentro, uma pausa pra cuidar de você.**
  - Citação (quote, Instrument Serif): *"Bom corte não acontece por acaso."* — **Herivelto Tazz, fundador**
  - CTA: `AGENDAR COM O HERIVELTO`
- **Mobile:** retrato em 4:5 em largura total → título → texto → citação → CTA. Pendente menor (64 px).
- **Movimento:** o pendente desce de `y -200` com `tazz.swing` (1,6 s) e acende (cone com opacity 0 → .22, glow no título de `opacity .35 → 1`). Título com o esticar. Parágrafo em fade. Blur do retrato: `filter: blur(18px) → 0` com scrub entre `top 80%` e `top 30%`.

### S3. Índice da casa (hover com espelho) · `data-theme="escuro"`

- **Objetivo:** navegação-vitrine, o momento "uau" do hover (inspirado diretamente no índice do Crisp).
- **Desktop:** lista à esquerda (colunas 1–7) em display-l:
  `SERVIÇOS · EQUIPE · O RITUAL · A PAREDE · TAZZ EXPERIENCE`
  Cada linha tem um número pequeno (`01`–`05`, Montserrat) e um rótulo serifado curto à direita ("o cardápio da casa", "quem cuida de você", "do jeito que deve ser", "a casa em quadros", "a Tazz vai até você").
  À direita (colunas 8–12), uma **moldura-espelho** grande (3:4) com a imagem da linha ativa (**IMG-03 a IMG-07**).
- **Hover:** a palavra desloca +24 px e **estica** (`wdth 100 → 128`, 0,45 s); as outras palavras caem para `opacity .35`. A imagem no espelho troca com **"reflexo líquido"**: crossfade de 0,5 s + `skewY 3° → 0` + `scale 1.08 → 1`. Com WebGL, um *displacement* rápido como água no espelho. A moldura inclina levemente seguindo o mouse (`rotateX/Y ±4°`).
- **Clique:** scroll suave até a seção (ou página interna).
- **Mobile/touch:** sem hover. Cada item vira uma **linha com miniatura 1:1 de 72 px** à direita, e o toque leva à seção. Ao rolar, a linha que passa pelo centro da tela fica "ativa" (fica opaca e estica um pouco).

### S4. O ritual: "Do jeito que deve ser" · `data-theme="escuro"` · pinned

- **Objetivo:** vender a experiência (não só o corte). Justifica o preço premium.
- **Desktop:** seção **fixada com scroll horizontal** de 4 passos (cerca de 300 vh de scroll). Cada passo é um painel de 70 vw com foto ou vídeo em loop (**IMG-08 a IMG-11**, 4:5) + número gigante em outline (`01`–`04`, Anybody 900, stroke 1 px `--tijolo`) + título + texto:
  1. **ESCUTA**: *Antes da máquina, a conversa. Entendemos seu estilo, sua rotina e o que você quer ver no espelho.*
  2. **TOALHA QUENTE**: *O vapor abre os poros e desacelera o dia. É aqui que a correria fica do lado de fora.*
  3. **ESPUMA ARTESANAL**: *Preparada na hora, batida no pincel. O cuidado começa antes.*
  4. **NAVALHA & ACABAMENTO**: *Precisão no traço, pezinho alinhado e o acabamento que virou assinatura: Padrão Tazz.*
  - Topo fixo: eyebrow `O RITUAL` + display-xl **"DO JEITO QUE / DEVE SER."**
  - Barra de progresso inferior = **barra listrada** preenchendo.
- **Movimento:** `xPercent` com scrub 1. Cada painel, ao chegar ao centro, faz a imagem passar de `scale 1.1 → 1` e o número gigante preencher (`stroke → fill`). No passo 2, **vapor** sobe da toalha (shader WebGL de ruído, §13.4; fallback: vídeo curto em loop com alpha ou PNG sequence leve).
- **Mobile:** sem pin. **Lista vertical** de 4 cards em largura total, cada um revelando a imagem com clip-path. Os números ficam fixos (`position: sticky`) à esquerda enquanto o card passa. Vapor via vídeo em loop (≤ 600 KB), carregado só quando visível.
- **Reduced motion:** lista vertical estática.

### S5. Serviços & valores: "O cardápio da casa" · `data-theme="claro"` (papel)

- **Objetivo:** responder "quanto custa?" com clareza total e levar ao agendamento.
- **Desktop:** fundo **papel T-06** (a quebra clara do site, como um cardápio impresso de bar), separado por uma faixa de **madeira T-02** de 24 px em cima.
  - Eyebrow `SERVIÇOS & VALORES` · display-xl **"O CARDÁPIO / DA CASA."** + pendente verde (2º uso).
  - **Abas por categoria** (`role="tablist"`): `CABELO · BARBA · COMBOS · TRATAMENTOS · DETALHES`. A aba ativa recebe preenchimento de couro com grão T-04.
  - **Tabela por barbeiro** (inspirada nas 3 colunas do Crisp): colunas encabeçadas por **plaquinhas de nome**, `IAN · LUCAS · EMERSON · HERIVELTO TAZZ` (com o rótulo "Fundador" sob o Herivelto). Linhas = serviços com duração em `label-serif` pequeno.
  - **Hover de linha:** a linha ganha fundo `rgba(154,82,48,.08)`, o nome do serviço estica levemente e aparece à direita um link `AGENDAR →`.
  - Abaixo: "Pagamento: PIX, dinheiro, boleto, crédito e débito." + CTAs `AGENDAR HORÁRIO` e `VER CARDÁPIO COMPLETO` (→ /servicos).
  - Nota: *"Valores podem mudar. Confirme no agendamento."*
- **Mobile:** abas viram **chips com scroll horizontal** (snap). A tabela vira **cards por serviço**: nome + duração + lista "Ian / Lucas R$ 60 · Emerson R$ 80 · Herivelto R$ 120". Toggle no topo: `POR SERVIÇO | POR BARBEIRO`.
- **Movimento:** troca de aba com **Flip** (as linhas reorganizam, 0,5 s) e os preços fazem **roll** de dígitos (estilo letreiro, 0,4 s). Entrada da tabela: linhas com stagger 0,05 e a régua de cima "se desenhando" (`scaleX 0 → 1`).
- **Dados:** `src/data/services.json` (§13.3).

### S6. A equipe: "Cada cadeira tem uma história" · `data-theme="escuro"`

- **Objetivo:** criar vínculo com quem atende e permitir agendar com cada profissional.
- **Desktop:** eyebrow `A EQUIPE` · display-xl **"CADA CADEIRA / TEM UMA HISTÓRIA."**
  - **4 cards de barbeiro** (grid 4 colunas, 3:4): retrato P&B (**IMG-12 a IMG-15**) dentro da moldura-espelho, **plaquinha de nome** encaixada na borda inferior do espelho (igual à plaquinha "EMERSON" do salão), cargo em `label-serif` (Fundador / Barbeiro), uma linha de especialidade e o link `AGENDAR COM O IAN →`.
  - **Hover/foco:** a foto passa de P&B para cor (0,6 s), um spot âmbar acende em cima do card (glow radial), a moldura levanta (`y -8`, sombra cresce) e a especialidade sobe. **Clique:** abre uma **gaveta lateral** (drawer de 480 px) com a bio completa, o Instagram do barbeiro e o CTA.
  - Especialidades (curtas):
    - **Herivelto Tazz**, Fundador: *Escuta refinada, olhar de detalhe. Clássicos, degradês e cabelos longos.*
    - **Emerson Landucci**, Barbeiro: *Calma que acolhe. Especialista em cortes infantis e atendimento de crianças autistas.*
    - **Ian Lopes**, Barbeiro: *Dedicação e atenção aos detalhes, com crianças, jovens e adultos.*
    - **Lucas Silva**, Barbeiro: *Constância e cuidado no detalhe, dentro e fora da cadeira.*
  - **"Bastidores"** (linha menor abaixo, 2 cards horizontais): **Kelly**, *"É ela quem te responde no WhatsApp"* (CTA `FALAR COM A KELLY`), e **Lorraine**, *"Agenda, operação e o padrão da casa funcionando todo dia."* Fotos 1:1 (**IMG-16, IMG-17**).
- **Mobile:** carrossel horizontal com snap (cards de 82 vw) + indicador de listras. Toque = cor + drawer em bottom sheet.
- **Movimento:** cards entram como **"luz acendendo em cada estação"**: escuros (`brightness .3`) e acendem em sequência (stagger 0,18) quando a seção chega a 60% da tela.

### S7. Pequenos clientes: "Pequenos no tamanho. Gigantes no estilo." · `data-theme="verde"`

- **Objetivo:** comunicar o maior diferencial apontado pelas avaliações (filho = tema nº 1) para pais e mães.
- **Desktop:** fundo `--verde-pendente` com **piso xadrez em perspectiva** (T-07) ocupando o terço inferior, como o chão do lavatório.
  - Eyebrow `INFANTIL` · display-xl **"PEQUENOS NO TAMANHO. / GIGANTES NO ESTILO."**
  - Citação grande (quote): *"Foi a primeira vez que meu filho não chorou para cortar o cabelo."* — *mãe de cliente* (ou nome autorizado).
  - Texto (body-l):
    > Corte infantil com tempo, paciência e brincadeira. Tem criança que chega olhando tudo e sai querendo saber quando vai voltar. O Emerson é especialista no atendimento de crianças autistas: o momento do corte vira algo leve, seguro e confortável.
  - Chips: `Corte infantil a partir de R$ 60` · `Atendimento para crianças autistas` · `Hora marcada, sem espera`
  - CTA: `AGENDAR O CORTE DO PEQUENO` (WhatsApp, para a Kelly orientar) + secundário `AGENDAR PELO APP`.
  - 2 fotos (**IMG-18, IMG-19**) **somente com autorização dos responsáveis**, em molduras levemente tortas (±3°).
- **Movimento (o único lugar brincalhão):** as letras do título entram com **bounce** (`tazz.swing`, stagger 0,03). As fotos balançam como quadros pendurados no hover. O xadrez faz um parallax sutil em perspectiva (`rotateX 60°`, `backgroundPositionY` com scrub). Pequenas **estrelas em traço** se desenham ao redor da citação.
- **Mobile:** mesma ordem empilhada, xadrez reduzido a uma faixa de 120 px.
- **Nota legal:** imagem de menores só com termo de autorização dos pais (ECA + LGPD). Sem autorização, usar foto de detalhe (mãos, cadeirinha, nuca) ou ilustração.

### S8. A parede: "A casa em quadros" · `data-theme="escuro"`

- **Objetivo:** mostrar o espaço, o estilo e os cortes, como a parede de quadros do salão.
- **Desktop:** eyebrow `A PAREDE` · display-xl **"A CASA / EM QUADROS."**
  - Uma **parede preta "infinita"** (área de 160 vw × 120 vh) com **12–16 quadros** (**IMG-20 a IMG-35**) em composição de *salon hang*, com molduras variadas: preta fina, sálvia larga, madeira, dourada envelhecida. Algumas fotos com passe-partout `--papel`. Pequenos ganchos e fios visíveis no topo de alguns.
  - **Arrastar** para explorar (GSAP Draggable + InertiaPlugin), com o cursor "ARRASTE". A parede também desliza levemente com o movimento do mouse (parallax de 3%).
  - **Hover em um quadro:** ele **balança** (`rotation ±2.5°`, `tazz.swing`) e um spot acende sobre ele. Os outros escurecem para 60%.
  - **Clique:** o quadro vem para o centro com **Flip** (0,8 s) e vira lightbox (fundo preto 95%, legenda em `label-serif`, setas, `Esc`).
  - Abaixo: `VER A GALERIA COMPLETA` (→ /galeria) + `@TAZZSOCIALCLUB NO INSTAGRAM ↗`.
- **Mobile:** sem drag livre. **Duas colunas escalonadas** com parallax leve entre colunas (coluna 2 a 1,15×), e tap → lightbox com swipe. 8 quadros na home.
- **Reduced motion:** grade simples 3×N, lightbox sem animação.

### S9. As vozes: "828 motivos para voltar" · `data-theme="escuro"`

- **Objetivo:** prova social forte.
- **Desktop:**
  - Esquerda: **"5,0"** em display-xxl com as **5 estrelas** (`--listra-vermelha`) desenhando o traço uma a uma. Abaixo, contador: **"828 avaliações no Google"**.
  - Direita: display-l **"CLIENTE NÃO É QUEM PASSA PELA TAZZ. / É QUEM VOLTA."**
  - Abaixo, ocupando a largura toda: **2 marquees de depoimentos** em direções opostas (velocidade 40 px/s; pausa no hover). Cards `--carvao` com aspas em Instrument Serif itálico, nome (primeiro nome + inicial), "Local Guide" quando houver e uma tag ("corte", "filho", "equipe").
  - CTA: `LER AS AVALIAÇÕES NO GOOGLE ↗` + `DEIXAR MINHA AVALIAÇÃO`.
- **Mobile:** "5,0" grande + 828. Um marquee só, ou swipe manual em reduced motion.
- **Movimento:** contagem 0 → 828 (1,6 s, `power3.out`), disparada a 70% da tela. A frase principal estica ao entrar.
- **Dado:** `reviews.json` com `rating`, `count` e `updatedAt`. **Atualizar manualmente por mês** (ou por API do Google Places na fase 2; §13).

### S10. Tazz Experience: "A Tazz vai até você" · `data-theme="escuro"` · full-bleed

- **Objetivo:** abrir o canal de eventos (receita nova). A seção vem do bloco "Academy" do Crisp.
- **Desktop:** foto/vídeo full-bleed de evento (**IMG-36**: show, DJ, palco) com overlay de 55%. No centro:
  - Eyebrow `TAZZ EXPERIENCE` · display-xl **"A TAZZ VAI / ATÉ VOCÊ."**
  - Texto: *Nosso jeito de receber, onde estivermos. Levamos a experiência Tazz para shows, eventos corporativos e festas: estação completa, equipe e o Padrão Tazz.*
  - CTA: `LEVAR A TAZZ PARA O MEU EVENTO` (WhatsApp com mensagem) + `SAIBA MAIS` (→ /experience).
  - Faixa inferior **"ONDE A TAZZ JÁ ESTEVE"** (substitui o "Collabs" do Crisp / "Bekannt aus" da Gentlemen): marquee de nomes de eventos em Anybody outline. *Show Henrique & Juliano · Lidera [confirmar] · …* (lista a confirmar).
- **Movimento:** a imagem entra com `clip-path` em retângulo que **cresce de um "espelho" central até o full-bleed** (scrub, 1,2 s de scroll). O título estica.
- **Mobile:** imagem 4:5 com o texto embaixo e o marquee mais lento.

### S11. A casa: comodidades · `data-theme="tijolo"`

- **Objetivo:** tirar objeções práticas (estacionamento, conforto, pagamento).
- **Layout:** faixa de **6 ícones** em linha sobre tijolo escurecido: **Climatizado · Bar · Estacionamento · Hora marcada · Atendimento infantil · PIX e cartões.** Cada ícone tem título curto + uma linha de texto. O traço se desenha no hover/entrada.
- **Mobile:** grade 2×3.

### S12. Visite: "Senta que a casa é sua." · `data-theme="escuro"` · `data-cursor="lanterna"`

- **Objetivo:** converter quem chegou até aqui, com endereço, horário e contato. É a adaptação do "Give us a shout" do Crisp.
- **Desktop:**
  - Display-xl em duas partes, **"SENTA QUE"** / *[grade 3×2 de rostos de clientes recém-cortados em P&B, IMG-37 a IMG-42, com moldura-espelho fina; no hover cada rosto ganha cor]* / **"A CASA É SUA."** e, logo abaixo, `AGENDAR HORÁRIO`. Pendente verde (3º e último uso) acima de "SENTA QUE".
  - Duas colunas (como os endereços do Crisp):
    - **Endereço:** Av. Gov. Bento Munhoz da Rocha Neto, 43 · Vila Itiberê · Paranaguá – PR · 83209-000 · `COMO CHEGAR ↗`
    - **Horário:** Segunda a sexta 9h–[19h/20h] · Sábado 9h–[14h/15h] · Domingo fechado (**confirmar**) + badge "Aberto agora" ao vivo.
    - **Contato:** WhatsApp (41) 99803-7006 · Fixo (41) 3722-4183 · Instagram @tazzsocialclub.
  - **Mapa:** imagem estática escura (estilo custom em tons de `--carvao`, ruas `--grafite`, pin = mini poste de barbeiro). O clique abre o Google Maps. Sem iframe pesado.
  - Foto da **fachada** (**IMG-43**) com o efeito de lanterna.
- **Mobile:** título → rostos (grade 3×2 compacta) → CTA → endereço/horário/contato em acordeões leves (o horário já vem aberto) → mapa → botões grandes `COMO CHEGAR` e `WHATSAPP`.

### S13. Rodapé: a assinatura · `data-theme="escuro"`

- **Wordmark gigante "TAZZ"** em largura total (Anybody 900). **Com scroll**, cada letra anima de `wdth 50` até as larguras do logo, e a palavra **preenche exatamente a largura da tela no final**. Embaixo do wordmark, a **barra com as listras** se desenha.
- Linha de baixo: `© 2026 Tazz Social Club Ltda · Paranaguá – PR` · Instagram · Facebook · WhatsApp · `Pausar animações` · `Política de privacidade` · `Site por [estúdio]`.
- Detalhe: frase final em `label-serif`: *"Uma nova experiência para uma antiga tradição."*
- **Mobile:** wordmark em `24vw`, links empilhados.

---

## 10. Páginas internas

### /servicos: Cardápio completo
- Hero curto (`display-xl` "O CARDÁPIO.") + filtros: **categoria** (chips) e **profissional** (plaquinhas clicáveis). Busca simples ("barba", "infantil").
- Lista completa da §1.3 com descrição, duração e preço por barbeiro. Cada item com `AGENDAR`.
- Seção "Pacotes / Planos" (se o cliente confirmar).
- FAQ curta (acordeão): *Preciso agendar?* (sim, atendimento com hora marcada) · *Atendem crianças?* · *Formas de pagamento?* · *Tem estacionamento?*
- **Transição de filtro:** Flip.

### /galeria: A Parede completa
- A mesma parede arrastável da S8 com 40–60 fotos, filtros por tema (`ESPAÇO · CORTES · BARBAS · PEQUENOS · EVENTOS`) e um lightbox com navegação por teclado.
- Mobile: masonry de 2 colunas com lazy-load infinito.

### /experience: Tazz Experience
- Hero em vídeo/foto de evento. Blocos "Como funciona" (1. Conta pra gente sobre o evento · 2. Montamos a estação · 3. A equipe Tazz recebe seus convidados) + galeria de eventos + "Onde já estivemos" + CTA WhatsApp com mensagem pronta. **O conteúdo precisa ser confirmado com o cliente (§17).**

### /404: "Essa cadeira está vazia."
- Fundo com piso xadrez em perspectiva, foto de cadeira vazia sob um spot, o texto e `VOLTAR PARA A CASA`. O spot segue o mouse.

---

## 11. Copy e tom de voz

**Princípios:** frases curtas · segunda pessoa (você) · calor humano + confiança · nada de "o melhor do Brasil" (deixar as 828 avaliações falarem) · "Padrão Tazz" como selo de qualidade, usado com parcimônia (no máximo 3 vezes na home).

**Biblioteca de CTAs:** `AGENDAR HORÁRIO` · `AGENDAR COM O [NOME]` · `CHAMAR NO WHATSAPP` · `FALAR COM A KELLY` · `AGENDAR O CORTE DO PEQUENO` · `LEVAR A TAZZ PARA O MEU EVENTO` · `COMO CHEGAR` · `VER CARDÁPIO COMPLETO` · `VER A GALERIA` · `LER AS AVALIAÇÕES`.

**Microcopy:**
- Badge: `Aberto agora · fecha às 19h` / `Fechado · abre segunda às 9h` / `Abre hoje às 9h`
- Loader: `ACENDENDO AS LUZES…` (texto para leitores de tela via `aria-live`)
- Link externo: `↗` + `aria-label="Abre o AppBarber em nova aba"`
- Rodapé: `Pausar animações` / `Retomar animações`
- 404: `Essa cadeira está vazia. Mas a casa continua aberta.`

**SEO (metas):**
- `<title>`: `Barbearia Tazz Social Club | Barbearia em Paranaguá – PR`
- `description`: `Corte, barba e toalha quente com o Padrão Tazz. Ambiente vintage, climatizado, com bar e estacionamento. Nota 5,0 no Google. Agende seu horário em Paranaguá.`
- `/servicos`: `Serviços e valores | Tazz Social Club, barbearia em Paranaguá`

---

## 12. Mapa de imagens (slots)

> **Fontes:** a foto anexada + posts do Instagram @tazzsocialclub (com autorização do cliente; **pedir os arquivos originais em alta**) + **uma sessão de fotos recomendada** (lista abaixo). Formatos de entrega: AVIF + WebP com `srcset` (640/960/1280/1920/2560).

| ID | Seção | Conteúdo | Proporção (desk / mobile) | Fonte | Tratamento | Alt (PT-BR) |
|---|---|---|---|---|---|---|
| IMG-01 | S1 Hero | Salão completo, 3 cadeiras, tijolo, pendentes | 16:9 / 4:5 | **Foto anexada** (pedir original) | Versão escura + versão acesa | "Salão da Tazz Social Club com cadeiras de couro caramelo, parede de tijolos e luminárias verdes" |
| IMG-02 | S2 | Retrato do Herivelto trabalhando | 3:4 | Instagram (post fixado "bom corte não acontece por acaso") / sessão | Quente; cópia com motion blur | "Herivelto Tazz, fundador, na barbearia" |
| IMG-03 | S3 Serviços | Corte em ação (máquina/degradê) | 3:4 | Sessão / IG | — | "Barbeiro fazendo degradê" |
| IMG-04 | S3 Equipe | Equipe reunida no salão | 3:4 | IG (foto da equipe) / sessão | — | "Equipe da Tazz Social Club" |
| IMG-05 | S3 Ritual | Toalha quente no rosto | 3:4 | IG (post fixado da barba tradicional) | — | "Cliente com toalha quente durante a barba" |
| IMG-06 | S3 Parede | Parede de quadros | 3:4 | Recorte da foto anexada / sessão | — | "Parede de quadros e caricaturas da barbearia" |
| IMG-07 | S3 Experience | Evento / DJ | 3:4 | IG | — | "Tazz Experience em evento" |
| IMG-08–11 | S4 Ritual | Conversa · toalha · espuma no pincel · navalha | 4:5 (+ vídeos de 6–8 s) | **Sessão** (prioridade) | Macro, luz rasante | (um alt por passo) |
| IMG-12–15 | S6 Equipe | Retratos individuais na estação de cada um, com a plaquinha | 3:4 | **Sessão** | P&B base + cor | "Ian Lopes, barbeiro" etc. |
| IMG-16–17 | S6 Bastidores | Kelly e Lorraine | 1:1 | Sessão / enviadas pelo cliente | P&B → cor | — |
| IMG-18–19 | S7 Infantil | Criança na cadeira / sorriso no espelho | 4:5 + 1:1 | IG (posts do Dia das Crianças) **+ autorização** | Quente, alegre | "Criança cortando o cabelo na Tazz" |
| IMG-20–35 | S8 Parede | Mix: poste de barbeiro + bicicleta, xadrez, toalhas enroladas, produtos, quadros, cortes, logo 3D na parede, cadeira vazia, lavatório | Mistas (3:4, 1:1, 4:3, 2:3) | IG + sessão | — | (descritivos) |
| IMG-36 | S10 | Evento (palco/show) | 16:9 / 4:5 (+ vídeo de 10 s opcional) | IG | Overlay 55% | "Equipe Tazz atendendo em evento" |
| IMG-37–42 | S12 | 6 rostos de clientes recém-cortados | 1:1 | IG "Clientes" **+ autorização** | P&B → cor | "Cliente da Tazz" |
| IMG-43 | S12 | Fachada (noite, letreiro aceso) | 4:5 | **Sessão** / Google "Ver por fora" | — | "Fachada da Tazz Social Club em Paranaguá" |
| OG | Meta | Logo sobre o salão escurecido | 1200×630 | Composição | — | — |

**Lista para a sessão de fotos (meio período, de preferência no fim da tarde/noite, com as luzes do salão acesas):**
1. **Vídeo de 6 s das luzes do salão acendendo** (câmera fixa, salão escuro → spots ligando). Pode virar o fundo real da saída do loader: *opção premium*.
2. Salão em plano geral, das mesmas posições da foto anexada (dia e noite).
3. Cada barbeiro na sua estação, com a plaquinha de nome visível no espelho.
4. Macros do ritual: vapor da toalha (contraluz), pincel batendo a espuma, navalha, pezinho.
5. Detalhes: couro da cadeira, toalhas enroladas na prateleira, poste de barbeiro, pendente verde, parede de quadros, bar.
6. Textura do tijolo de frente (luz difusa, sem sombra) e do piso de madeira, para T-01 e T-02.
7. Fachada à noite.

---

## 13. Stack técnica e estrutura

### 13.1 Bibliotecas

| Lib | Versão | Uso |
|---|---|---|
| **Astro** | 5.x | Site estático multi-página, `<Picture>` otimizado, `ClientRouter` para transições |
| **GSAP** | 3.13+ (todos os plugins gratuitos) | ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin, CustomEase, Observer |
| **Lenis** | 1.x | Smooth scroll no desktop, sincronizado com `gsap.ticker` + ScrollTrigger. Em touch: scroll nativo (`syncTouch: false`) |
| **Three.js** | r17x | **Import dinâmico**, só no desktop, depois do `load` + `requestIdleCallback` (§13.4) |
| **Fontsource** | — | `@fontsource-variable/anybody`, `@fontsource/montserrat` (600/700/800), `@fontsource-variable/manrope`, `@fontsource/instrument-serif` (400 itálico) |
| **Analytics** | Plausible ou Umami | Sem cookies → sem banner de consentimento (LGPD) |
| **Deploy** | Vercel ou Netlify | Domínio a definir (§17) |

### 13.2 Estrutura de pastas

```
src/
  pages/            index.astro · servicos.astro · galeria.astro · experience.astro · 404.astro
  layouts/          Base.astro (head, SEO, JSON-LD, grain, cursor, header, menu, CTA flutuante)
  components/
    global/         Loader · Header · MenuEspelho · Cursor · CtaFlutuante · PosteScroll · Transicao · StatusAberto
    sections/       Hero · Historia · Indice · Ritual · Cardapio · Equipe · Pequenos · Parede · Vozes · Experience · Comodidades · Visite · Rodape
    ui/             Plaquinha · MolduraEspelho · Pendente · SeloPadrao · BotaoMagnetico · BarraListrada · Lightbox · Drawer
  data/             services.json · team.json · hours.json · reviews.json · gallery.json · events.json · site.json
  scripts/
    motion/         eases.js · stretch.js · reveal.js · magnetic.js · lenis.js
    webgl/          heroLight.js · steam.js · shaders/
  styles/           tokens.css · base.css · grid.css · type.css
public/textures/    tijolo.avif · madeira.avif · couro.avif · grao.png · papel.avif
```

### 13.3 Modelo de dados (exemplo)

```json
// services.json
{ "updatedAt": "2026-11-23",
  "categories": [
    { "id": "cabelo", "label": "Cabelo", "items": [
      { "id": "corte", "name": "Corte", "duration": 45,
        "prices": { "ian": 60, "lucas": 60, "emerson": 80, "herivelto": 120 } },
      { "id": "corte-infantil", "name": "Corte infantil", "duration": 45,
        "description": "Com técnicas de entretenimento e interação.",
        "prices": { "ian": 60, "lucas": 60, "emerson": 80 } } ] } ] }

// hours.json  (fonte única do horário: rodapé, badge, JSON-LD)
{ "timezone": "America/Sao_Paulo",
  "week": { "1": ["09:00","19:00"], "2": ["09:00","19:00"], "3": ["09:00","19:00"],
            "4": ["09:00","19:00"], "5": ["09:00","19:00"], "6": ["09:00","15:00"], "0": null },
  "exceptions": [] }
```

### 13.4 WebGL: onde a 3D merece existir (e onde não)

**Recomendação: WebGL com moderação, em 2 cenas e um único renderer.**

1. **Hero "luz e poeira"** (desktop): plano com a foto, cujo shader mistura as versões escura e acesa somando (a) **5 cones de luz** posicionados sobre os spots reais da foto, com flicker sutil, e (b) a **luz do cursor** (raio 0,18, `smoothstep`). Por cima, **~400 partículas de poeira** (`THREE.Points`, aditivas, 1–2,5 px, opacidade .15–.4) subindo devagar dentro dos cones. Tem um motivo de marca: **a iluminação é a coisa mais marcante do salão.**
2. **Vapor no ritual** (passo 2): plano com shader de ruído (fBm) animado subindo da toalha, com máscara em gradiente.

**Não usar 3D para:** poste de barbeiro 3D, modelos de cadeira, partículas sem motivo. Uma **cadeira de barbeiro 3D girando** na seção da equipe só entraria na fase 2 e só se houver um modelo GLB de qualidade. Hoje não se justifica.

**Fallbacks:** mobile, `deviceMemory < 4`, `prefers-reduced-motion`, falta de WebGL2 ou economia de dados → hero com **máscara CSS** (lanterna) + vapor em **vídeo** em loop. Pausar o render quando o canvas sai da tela (IntersectionObserver).

### 13.5 Agendamento

O AppBarber não oferece embed. Todos os CTAs de agendamento abrem `sites.appbarber.com.br/tazzsocialclubl-ri8p` em nova aba. No mobile, se o app estiver instalado, a própria página do AppBarber oferece "Abrir". O WhatsApp fica como canal paralelo (Kelly).

---

## 14. Responsividade

**Breakpoints:** `0–479` mobile S · `480–767` mobile L · `768–1023` tablet · `1024–1439` desktop · `1440+` wide.

| Efeito | Desktop | Tablet | Mobile |
|---|---|---|---|
| Loader | 5 spots, portas duplas | igual | 3 spots, portas duplas |
| Cursor lanterna | Sim | Só com mouse | **Não**: luz passeando sozinha no hero e na fachada |
| WebGL (poeira/vapor) | Sim | Só se `deviceMemory ≥ 4` | **Não** (CSS + vídeo) |
| Lenis | Sim | Sim (com mouse) | Scroll nativo |
| Esticar (wdth) | Scrub/trigger completo | Trigger | Trigger mais curto (0,8 s), amplitude 70 → 100 |
| Menu espelho | Página vira espelho | Igual, escala 0,6 | Tela cheia que desce do topo |
| Índice com hover | Espelho + troca | Toque = navega | Lista com miniaturas, item "ativo" pelo scroll |
| Ritual | Pinned horizontal | Pinned horizontal (3 passos visíveis) | Lista vertical com números sticky |
| Cardápio | Tabela por barbeiro | Tabela com scroll horizontal | Cards por serviço + toggle |
| Equipe | Grid 4 + drawer | Grid 2 | Carrossel snap + bottom sheet |
| Parede | Drag livre + inércia | Drag | 2 colunas com parallax + lightbox swipe |
| Marquees | 2 linhas | 2 linhas | 1 linha, mais lenta |
| CTA de agendamento | Pílula magnética + selo | Pílula | **Barra inferior fixa** (Agendar + WhatsApp) |
| Poste de scroll | Sim | Não | Não |

**Áreas de toque:** mínimo 48×48 px. **Fontes:** nada abaixo de 16 px no corpo mobile.

---

## 15. Performance, acessibilidade, SEO e LGPD

### 15.1 Performance (metas)

- **LCP < 2,5 s** em 4G médio · **CLS < 0,05** · **INP < 200 ms**.
- **JS inicial ≤ 120 KB gz** (GSAP core + ScrollTrigger + SplitText + Lenis + código do site). Three.js (~150 KB gz) **só depois do load, só no desktop**.
- **Hero ≤ 220 KB** (AVIF 1920). Imagens abaixo da dobra com `loading="lazy"` + `decoding="async"`.
- **Fontes:** woff2 com subset latin/latin-ext, `font-display: swap`, **preload só de Anybody e Manrope**.
- Texturas com tile ≤ 70 KB. Grão com `steps()` (sem canvas).
- O loader nunca segura a página mais de 3,2 s, mesmo que algo não tenha carregado.
- Vídeos: `preload="none"`, `playsinline muted loop`, poster AVIF, carregados por IntersectionObserver.

### 15.2 Acessibilidade

- Contraste AA garantido pelos tokens (§5.1). `--salvia` e `--couro` só em texto grande ou com `--papel` por cima.
- HTML semântico, *skip link* "Pular para o conteúdo", `:focus-visible` com contorno da barra listrada (2 px + offset 4 px).
- Abas com `role="tablist"`, lightbox e drawer com foco preso e `Esc`, marquees com `aria-hidden` + lista real escondida visualmente.
- **`prefers-reduced-motion: reduce`**: sem loader animado, sem Lenis, sem parallax, sem esticar, sem marquee, sem WebGL, transição em crossfade de 0,2 s. **Além disso**, há o botão "Pausar animações" visível para todo mundo.
- `alt` descritivo em PT-BR em todas as imagens de conteúdo. As decorativas ficam com `alt=""`.

### 15.3 SEO local

- H1 com "Barbearia" + "Paranaguá". Títulos e descrições únicos por página. URLs em PT-BR.
- **JSON-LD `BarberShop`**: `name`, `image`, `address` (PostalAddress completo), `geo` (lat/long **a confirmar**), `telephone`, `url`, `priceRange: "R$ 20–300"`, `openingHoursSpecification` (gerado do `hours.json`), `sameAs` (Instagram, Facebook), `paymentAccepted`.
  - **Não** incluir `aggregateRating` próprio no schema: avaliações *self-serving* não geram rich result e podem gerar penalidade. A nota aparece só visualmente.
- Open Graph + Twitter Card com a imagem OG. `sitemap.xml` + `robots.txt`.
- Ação fora do site: atualizar o **link do site no Perfil do Google** e no Linktree depois do lançamento.

### 15.4 LGPD e direitos de imagem

- Analytics sem cookies → sem banner. Se depois entrar Meta Pixel/Google Ads, implementar um banner de consentimento com "Rejeitar" tão visível quanto "Aceitar".
- **Imagens de menores:** só com termo assinado pelos responsáveis.
- **Fotos de clientes e depoimentos:** autorização ou trechos públicos curtos com primeiro nome + inicial.
- Página "Política de privacidade" simples (o que o site coleta: nada além de analytics anônimo).

---

## 16. Diferenças em relação à inspiração (não é um clone)

| Aspecto | Crisp (referência) | Tazz (este projeto) |
|---|---|---|
| Atmosfera | Clara, fria, minimalista suíça | **Escura, quente, teatral, com materiais reais** |
| Entrada | Sem loader, fade do título | **Loader "acendendo as luzes"** com o logo como barra de progresso |
| Tipografia | Helvetica Extended estática | **Fonte de largura variável que estica** como o logo |
| Grid | Linhas cinza sobre off-white | Hairlines claras sobre preto (**tábuas do teto**) com parallax |
| Cursor | Padrão | **Lanterna** que revela tijolo e acende a foto |
| Menu | Página encolhe para o canto | Página **vira reflexo num espelho de moldura sálvia** |
| Hover do índice | Palavra desloca + imagem troca | Palavra **estica** + imagem troca **dentro do espelho**, com reflexo líquido |
| Preços | 3 colunas por nível | Abas por categoria × **plaquinhas por barbeiro** + roll de dígitos |
| Portfólio | 3 fotos que trocam sozinhas | **Parede de quadros arrastável** com física de pendurado |
| Collabs | Marquee de marcas | **"Onde a Tazz já esteve"** (eventos) |
| Seções exclusivas | — | **O ritual** (pinned + vapor), **Pequenos clientes**, **828 motivos**, **Tazz Experience** |
| Transição de página | Padrão do Webflow | **Listras do poste** cruzando a tela |
| Rodapé | Wordmark "CRISP" estático | **"TAZZ" que estica com o scroll** até preencher a tela + listras |

---

## 17. Pendências: confirmar com o cliente antes do build

1. **Horário oficial** (Google e AppBarber divergem, §1.7).
2. **Ano de fundação** da Tazz (para "Desde [ANO]").
3. **Logo vetorial** (SVG/AI/PDF) e, se existir, a fonte usada no "TAZZ".
4. **Fotos originais em alta** do Instagram + **autorização de uso** (clientes e, principalmente, **crianças**).
5. **Agenda da sessão de fotos** (§12) ou orçamento para ela. Pedir em especial o **vídeo das luzes acendendo**.
6. **Tabela de serviços**: confirmar o que cada profissional faz e o preço da "Barba com Emerson".
7. **Pacotes/planos** ("dentro do pacote" no app): existe plano mensal? Valor e regras?
8. **Tazz Experience**: o que inclui, eventos já realizados (nomes e se podem ser citados), como orçar.
9. **Bar**: o que é servido (café, cerveja, drinks?), para ícone e copy corretos.
10. **Estacionamento**: próprio ou na rua? Quantas vagas?
11. **Equipe**: Kelly e Lorraine topam aparecer com foto? Os @ do Instagram estão certos?
12. **Domínio** (ex.: `tazzsocialclub.com.br`), hospedagem e quem cuida dos acessos.
13. **Produtos à venda** (a aba do app está vazia): o site deve ter vitrine?
14. Permissão para usar os **depoimentos** do Google com primeiro nome + inicial.

---

## 18. Roteiro de build e checklist de QA

**Fase 0, insumos (cliente):** pendências da §17 + fotos + logo vetorial.
**Fase 1, fundação:** Astro, tokens, fontes, grid com hairlines, Lenis + ScrollTrigger, dados JSON, layout base, header e CTAs (sem animação).
**Fase 2, seções estáticas responsivas:** S1–S13 + páginas internas, mobile first, com imagens reais. **Checkpoint de aprovação do layout.**
**Fase 3, movimento:** loader, esticar, revelações, menu espelho, cursor lanterna, índice, ritual pinned, cardápio com Flip, parede arrastável, marquees, rodapé, transição de página.
**Fase 4, WebGL:** hero luz e poeira + vapor, com fallbacks e medição de FPS (meta de 60 fps no desktop médio).
**Fase 5, polimento e QA:** performance, acessibilidade, SEO e JSON-LD, testes em aparelhos reais. **Checkpoint de aprovação final.**
**Fase 6, lançamento:** deploy, domínio, atualizar o link no Perfil do Google, Instagram e Linktree, submeter ao Search Console.

**Checklist de QA:**
- [ ] Lighthouse mobile: Performance ≥ 85, Acessibilidade ≥ 95, SEO 100
- [ ] Testado em iPhone (Safari), Android médio (Chrome), desktop Chrome/Firefox/Safari/Edge
- [ ] Reduced motion e "Pausar animações" funcionando em todas as seções
- [ ] Navegação completa só por teclado (menu, abas, drawer, lightbox)
- [ ] Todos os CTAs levam ao AppBarber/WhatsApp corretos, e a mensagem do WhatsApp chega pronta
- [ ] Badge "Aberto agora" correto em horários-limite e no domingo
- [ ] JSON-LD validado no Rich Results Test
- [ ] Nenhuma imagem acima de 300 KB; LCP < 2,5 s em 4G simulado
- [ ] Autorização de imagem arquivada para cada foto de pessoa

---

## Fontes consultadas (23/11/2026)

- Inspiração principal, estudada ao vivo: https://www.crispmtl.com/ (home, menu, /portfolio)
- Inspiração: https://www.gentlemen-barberclubs.de/
- Inspiração: https://shedbarber.com/locations/bouldin/
- Perfil Google da Tazz (via https://share.google/9soZyiccKEtZarYzm): nota, avaliações, horário, endereço
- AppBarber: https://sites.appbarber.com.br/tazzsocialclubl-ri8p (serviços, preços, equipe, horário, pagamento, contato)
- Instagram: https://www.instagram.com/tazzsocialclub/ (bio, destaques, legendas, fotos)
- Linktree: https://linktr.ee/tazzsocialclub (links de agendamento e WhatsApp)
- Facebook (via resultados do Google): https://www.facebook.com/tazzsocialclub/
- Foto do salão anexada pelo cliente
