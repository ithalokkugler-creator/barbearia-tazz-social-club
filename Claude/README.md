# Barbearia Tazz Social Club — Página principal (demo)

Conceito **"A Casa Acende"** (ver `../preparacao-tazz-social-club.md`).
Esta pasta contém **somente a página principal**, pronta para apresentar ao dono. As páginas internas (`/servicos`, `/galeria`, `/experience`) ficam para a próxima fase.

## Como rodar

```powershell
npm install
npm run dev        # abre em http://localhost:5173
```

```powershell
npm run build      # gera a versão final em /dist
npm run preview    # testa a versão final em http://localhost:4173
```

Para publicar: envie a pasta `dist/` para Vercel, Netlify ou qualquer hospedagem estática.

## O que está pronto

| Parte | Destaques |
|---|---|
| **Loader "Acendendo as luzes"** | Spots acendem com *flicker*, o logo alarga letra a letra (como o original), a barra do logo é a barra de progresso real e as listras azul/vermelha encaixam no fim. A saída abre como portas duplas. Na segunda visita (mesma sessão) é uma versão curta. |
| **Hero com WebGL** | Desktop: a foto real do salão começa no escuro e os spots e pendentes **da própria foto** acendem um a um, com poeira flutuando nos feixes e o cursor como lanterna (com leve "calor" no ar). Celular: uma luz que passeia sozinha pela foto. |
| **HUD** | Header que some ao descer e volta ao subir (muda de cor conforme a seção), status **"Aberto agora"** em tempo real (fuso de São Paulo), CTA flutuante magnético com selo "Padrão Tazz" girando, poste de barbeiro como indicador de scroll, barra fixa "Agendar + WhatsApp" no celular. |
| **Menu "reflexo no espelho"** | A página encolhe e vira um espelho de moldura verde-sálvia pendurado na parede de tijolos. No celular, a página desce como uma cortina. |
| **Transição "listras do poste"** | Ao navegar pelo menu ou pelo índice, faixas papel/vermelho/azul cruzam a tela. |
| **Cursor** | Cursor normal do sistema. No hero, a luz do WebGL segue o mouse (no tablet sem WebGL, uma máscara CSS faz o mesmo). |
| **Seções** | História (borda de tijolos + pendente que desce e acende), Índice com imagem trocando dentro do espelho, Ritual (scroll horizontal fixado + vapor na toalha), Cardápio com abas e preços por barbeiro, Equipe com gaveta de bio, Pequenos clientes, Parede de quadros arrastável com lightbox, 828 avaliações com marquee, Tazz Experience com feixes de palco, Comodidades, Visite, e "TAZZ" gigante no rodapé que alarga até preencher a tela. |
| **Acessibilidade** | Respeita "reduzir movimento" do sistema e tem botão **"Pausar animações"** no rodapé. Navegação por teclado no menu, abas, gaveta e lightbox. |

Testado em Chrome desktop (1440×900) e celular (390×844): 120 fps, sem erros no console.

**Otimização:** com a CPU 4× mais lenta (simulando um celular médio), os quadros lentos (>50 ms) numa rolagem pela página inteira caíram de ~135 para ~19. Para isso:
- títulos de seção esticam com `scaleX` (GPU) em vez de animar a largura da fonte;
- sem `blur`, `backdrop-filter` nem `mix-blend-mode` animados;
- grão estático;
- piso xadrez pré-renderizado (`scripts/gen-piso.mjs`);
- marquees que não forçam layout;
- feixes de luz pausados fora da tela;
- WebGL com menos partículas e resolução limitada.

## Onde mudar cada coisa

| O quê | Arquivo |
|---|---|
| **Fotos** (trocar recortes por fotos oficiais) | `src/data/fotos.js` + arquivos em `public/fotos/` |
| Serviços e preços | `src/data/services.js` |
| Equipe e bios | `src/data/team.js` |
| Horário, ano de fundação, links (agenda, WhatsApp, mapa), eventos | `src/data/site.js` |
| Avaliações e nota | `src/data/reviews.js` |
| Cores, fontes, tamanhos | `src/styles/tokens.css` |
| Textos das seções | `index.html` |

### Trocando as fotos
As 5 imagens do índice "A casa" (`public/fotos/indice-*.webp`) são recortes da foto do salão **melhorados no Gemini**, com a mesma composição, sem nada adicionado e em 1792×2400. Elas também aparecem na História, na Parede e na Visite. As demais imagens são recortes da foto original (`scripts/gen-assets.mjs`). Para usar fotos oficiais:
1. coloque o arquivo em `public/fotos/` (ex.: `herivelto.jpg`);
2. em `src/data/fotos.js`, aponte o slot para ele (ex.: `equipeHerivelto: '/fotos/herivelto.jpg'`).

Os retratos da equipe estão `null` (aparece um monograma com "foto em breve") até chegarem as fotos.

## Pendências antes de publicar

- **Horário oficial:** o Google e o AppBarber mostram horários diferentes. O site usa o do AppBarber (seg–sex 9h–19h, sáb 9h–15h).
- **Ano de fundação:** a História só mostra "Desde …" quando `FUNDACAO` for preenchido em `src/data/site.js`.
- **Serviços de preço único** (visagismo, selagem, limpeza de pele, hidratação, detalhes): o site e a agenda dizem "mesmo valor com qualquer profissional". Confirmar com a Tazz.
- **Fotos oficiais:** retratos da equipe, ritual, fachada e eventos.
- **Autorização de imagem:** obrigatória para fotos de crianças e de clientes.
- **Logo vetorial (SVG):** o logo foi recriado em tipografia variável. Quem decide se fica assim ou se troca pelo arquivo original é o dono.
- **Depoimentos:** são trechos públicos do Google, com primeiro nome e inicial. Confirmar se pode usar.
- **Eventos da Tazz Experience:** confirmar quais nomes podem ser citados.

## Stack

Vite 8 · GSAP 3.15 (ScrollTrigger, SplitText, Flip, Draggable, Inertia, CustomEase) · Lenis · Three.js (carregado só no desktop) · Fontes Anybody (largura variável), Montserrat, Manrope e Instrument Serif via Fontsource.
