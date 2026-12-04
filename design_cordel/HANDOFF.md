# Handoff: IlhaRolê (site de teste)

Estado em 29/11/2026, ao fim da refatoração estrutural v3 (arquitetura aberta,
imagens, tipografia cinética). Tudo abaixo foi verificado no build de produção.

## Estado atual

- **Produção:** https://ilharole.vercel.app (projeto `ilharole`, conta `emanuelsilva69`).
- Direção visual: **B. Xilogravura / Cordel** (papel #F2E8D4, tinta #17110D,
  vermelho de cordel #A3261B, Anton + Archivo + Bitter + Plex Mono, cantos retos,
  textura de papel).
- Temas ativos: **Cordel** e **Tinta**.
- `npx tsc --noEmit`: limpo.
- `npm test`: 70 testes em 14 arquivos, todos passando.
- `npm run build`: conclui com sucesso, sem chunk acima de 500 kB (maior:
  314 kB, `index`; `EventMap` em chunk separado com 186 kB).
- Semente: **40 eventos** em 20 bairros da ilha (antes: 24 em 8).
- Preview local do build: `npm run preview` em http://localhost:5174.
- Dev com HMR: `npm run dev` (mesma porta).

Rotas para conferir:

- Home: `/#/home`
- Feed + mapa: `/#/feed`
- Evento ativo: `/#/evento/musica-1`
- Evento realizado (avaliações): `/#/evento/gastronomia-2`
- Minha agenda: `/#/minha-agenda`
- Créditos: `/#/creditos`
- Perfil: `/#/perfil`
- Organizador: `/#/organizador`
- Login: `/#/login`

## O que esta rodada entregou

### 1. Imagens (bug dos blocos beges)

- Auditoria de origem: 34 arquivos em `public/assets/images/slz/` e 34 entradas
  em `photoCredits.ts`, 1:1, sem órfãos. Nenhuma URL externa (Wikimedia) é
  carregada em runtime; os links do Commons ficam só como crédito.
- `src/components/editorial/Photo.tsx`:
  - `loading="eager"` + `decoding="async"` + `decode()` no `onLoad` (nada de
    `opacity: 0` aguardando observer);
  - fallback local em um erro e placeholder desenhado só se o fallback também
    falhar; estado de erro reseta quando `src` muda.
- `src/lib/eventMedia.ts`: mapa explícito por `event.id`; os 14 cards do feed
  usam 14 fotos distintas.
- Portal final: `portal-noite.webp` em `object-fit: cover` sob overlay escuro.
- Resultado: 55 imagens na Home, 23 no Feed desktop, 34 nos Créditos, zero
  quebradas, zero placeholders, zero overflow horizontal, em 1440×900 e
  390×844.

### 2. Arquitetura editorial aberta

- `.page-shell` sem borda externa, largura total com `max-width: 1320px` e
  `padding-inline: clamp(20px, 4vw, 56px)`. Painéis internos usam fios de 1px,
  não caixas aninhadas.
- Hierarquia: Anton só em títulos grandes (>= 36px), logotipo, números de
  destaque e manifesto. Subtítulos, labels, painéis e botões em Archivo;
  metadados em Plex Mono caixa alta.
- Feed: barra de filtros sticky (busca, bairro, período, chips de categoria),
  layout split com grid 16/10 à esquerda e mapa sticky à direita; hover no card
  acende o pino; alternador Lista/Mapa no mobile.
- Login: split 50/50 de altura cheia, foto editorial + frase de identidade,
  abas `Entrar | Criar conta`, recuperação só ao clicar em "Esqueci minha
  senha" e acesso demo discreto abaixo do formulário.
- Agenda: linha editorial com dia gigante, mês/semana, miniatura, ações;
  cancelado com título tachado, tag e opacidade reduzida.
- Evento: hero 21/9, grid 60/40, mapa com carimbo `02°31'S · 44°18'W`,
  coordenadas cruas removidas.
- Perfil: sem `(SOMENTE LEITURA)` e sem denúncias no resumo; cadeado discreto
  nos campos travados (e-mail e tipo de conta), denúncias só na aba lateral.
- Organizador: sem "Avisos Automáticos"; capa por sugestão de categoria com
  prévia instantânea no lugar do campo "URL do banner".

### 3. Motor tipográfico

- `src/components/typography/SplitText.tsx`: revelação mascarada por letra/
  palavra, `translateY(115%) rotate(2deg) -> 0`, stagger 28 ms, easing
  `cubic-bezier(0.16, 1, 0.3, 1)`.
- Hero em escala de capa: `clamp(4.5rem, 11vw, 10.5rem)`, `line-height: 0.88`,
  `letter-spacing: -0.02em` (158 px em 1440, 72 px em 390).
- `ScrollRevealText.tsx`: manifesto com tinta fantasma (0.16) que acende por
  palavra conforme o scroll; o preenchimento fecha quando o bloco chega perto
  do centro da tela e o sublinhado SVG é desenhado por `stroke-dashoffset`.
- `RollingText.tsx`: duas camadas no menu, CTAs, login e rodapé.
- `ScrambleMeta.tsx`: embaralhamento de 240 ms em coordenadas e selos técnicos.
- "Cinco jeitos": numeração 01–05, deslocamento do título, linha que varre da
  esquerda para a direita, foto com `clip-path` + `scale(1.06 -> 1)`, emblemas
  SVG.
- Ticker duplo: palavras sólidas e vazadas (`-webkit-text-stroke`), ornamento
  `✦`, inclinação `skewX` de até ±4° ligada à velocidade do scroll com damping.
- Tudo respeita `prefers-reduced-motion: reduce` (testado: split e manifesto
  já nascem visíveis, imagens ok, zero overflow).

## Arquivos principais

Criados nesta rodada:

- `src/components/typography/SplitText.tsx`
- `src/components/typography/ScrollRevealText.tsx`
- `src/components/typography/RollingText.tsx`
- `src/components/typography/ScrambleMeta.tsx`
- `src/styles/editorial-v3.css` (carregado por último em `src/index.css`)
- `prints/audit-v3.mjs` (auditoria Playwright)
- `prints/audit-v3/` (28 capturas + `report.json` + `index.html`)

Alterados nesta rodada:

- `src/components/editorial/Photo.tsx`, `Hero.tsx`, `Manifesto.tsx`,
  `SiteHeader.tsx`, `GalleryMarquee.tsx`, `SignatureRolos.tsx`
- `src/components/Footer.tsx`
- `src/pages/FeedPage.tsx`, `LoginPage.tsx`, `AgendaPage.tsx`,
  `EventDetailsPage.tsx`, `ProfilePage.tsx`, `OrganizerPage.tsx`,
  `CreditsPage.tsx`
- `src/lib/eventMedia.ts`, `src/data/slzMedia.ts`
- `src/index.css`
- `HANDOFF.md` (este arquivo)

## Verificação executada

- `npx tsc --noEmit`: 0 erros.
- `npm test`: 9 arquivos, 37 testes, 0 falhas.
- `npm run build`: sucesso (aviso de chunk de 551 kB).
- `node prints/audit-v3.mjs`: 28 capturas em 1440×900 e 390×844.
  - Todas as 9 rotas, nos dois viewports: 0 imagens quebradas, 0 imagens
    pendentes, 0 imagens invisíveis, 0 placeholders, 0 px de overflow.
  - 0 erros de console e 0 requisições falhas (tiles do OSM filtrados).
  - Feed: 14 cards, 14 fotos únicas, hover acende exatamente 1 pino.
  - Mapa: 9/9 ladrilhos carregados, 642 px de altura útil.
  - Tema Tinta: 0 imagens quebradas, fundo `rgb(20, 16, 13)`.
  - Manifesto: `data-complete=true`, todas as palavras em opacity 1,
    sublinhado com `stroke-dashoffset` ~0.
  - "Cinco jeitos": item 3 ativo, preview e emblema corretos, índices 01–05.
- Responsivo extra: 320, 360, 390, 768, 1024, 1280 e 1440, sem overflow.
  Mobile 360/390: alternador Lista/Mapa abre o mapa com ladrilhos carregados.
- Produção (após deploy): Home 55, Feed 23/15, Créditos 34 imagens, 0 quebradas,
  0 overflow, 0 erros de console, hero em 158,4 px (desktop) e 72 px (mobile).

## Prints e auditoria

- Galeria local: `prints/audit-v3/index.html`
- Relatório legível por máquina: `prints/audit-v3/report.json`
- Capturas incluem: cada rota em desktop/mobile, tema Tinta, hero em 320–1440,
  mapa no mobile e manifesto completo.

Regenerar:

```powershell
cd site_teste
npm run build
npm run preview   # porta 5174
$env:AUDIT_BASE="http://127.0.0.1:5174"; node prints/audit-v3.mjs
node prints/_gallery.mjs
```

### Regra para não estourar o limite de imagens

O erro `Total number of images exceeds the maximum allowed of 20` acontece
quando o agente **lê/anexa** imagens no chat. O script pode gerar quantas
quiser em disco. **Nunca anexe prints ao chat**: rode o script e relate os
caminhos. Se precisar conferir visualmente, abra a galeria `index.html` ou no
máximo 1–3 arquivos.

## Deploy (Vercel)

- `vercel.json`: framework Vite, `npm run build`, saída `dist`, rewrite SPA.
- `.vercelignore`: não sobe `prints/`, `design-audit/`, `design-audit-cordel/`,
  `dist/`, `.env` nem docs internos.
- Republicar: `cd site_teste && npx vercel deploy --prod --yes`.
- O site é 100% estático e usa os dados locais; a API em `localhost:8000` só é
  chamada se `VITE_API_AUTO=true` ou se houver token salvo.
- `src/components/EventMap.tsx` remede o Leaflet com `invalidateSize()` no
  mount, `whenReady`, timeout de 450 ms, `ResizeObserver`, `resize` e
  `orientationchange`; corrige ladrilhos cortados.

## Rodada v4 — cobertura da ilha e movimento editorial

- **Agenda descentralizada:** 40 eventos em 20 bairros (Calhau, Olho d'Água,
  Ponta do Farol, Araçagy, Jardim Renascença, Lagoa da Jansen, São Francisco,
  Ponta do São Francisco, Vinhais, Cohama, Turu, Cohatrac, Madre Deus,
  Liberdade, Itaqui-Bacanga, Raposa e os anteriores). Centro Histórico caiu de
  33% para 20% dos eventos. Cada novo id tem foto própria em `eventMedia.ts`,
  sem repetir imagem na mesma data ou no mesmo bairro (testado).
- **Filtros automáticos:** bairros do feed derivam de `neighborhoodOptions()`;
  categorias vêm de `CATEGORY_OPTIONS` (`categories.ts`), usadas também pelo
  Organizador. O filtro "fim de semana" deixou de ser uma lista fixa de datas
  (`lib/dateFilters.ts`, com `weekendWindow`).
- **Mapa vivo:** ondas de radar no pino ativo, `flyTo` só quando o pino está
  fora da área visível (com guarda para mapa de largura zero), fade na troca de
  estilo e clique no pino abre a ficha do evento.
- **Movimento:** `Reveal` com IntersectionObserver e stagger (Feed, Agenda,
  Créditos, fallback de 900 ms), mini-emblemas de categoria nos chips e nos
  cards, pulso ao favoritar, contador animado no header, transições de modal,
  drawer e painel de filtros, e barra de progresso de leitura no evento.
- **Persistência:** `loadAppState` semeia eventos novos que faltam no estado
  salvo, preservando favoritos e cancelamentos antigos.
- CSS novo em `src/styles/editorial-v4.css` (carregado por último).
- Verificação: `prints/_check-v4.mjs` (desktop + mobile, temas, mapa, modal) e
  `prints/_check-v4-reduced.mjs` (prefers-reduced-motion).

## Pendências

1. ~~code-split do bundle~~ — resolvido: maior chunk em 314 kB.
2. Opcional: apagar CSS morto de `editorial.css` (`.gallery-grid`,
   `.gallery-card`) e regras antigas de `.hero-title` já superadas pela v3.
3. Opcional: revisar a galeria `prints/audit-v3/index.html` para ajustes finos
   de composição (sem anexar imagens no chat).
4. Opcional: testar em aparelho físico o reel e o ticker (60 fps).

## Prompt sugerido para a próxima sessão

> Continue o IlhaRolê em `site_teste`. Leia `site_teste/HANDOFF.md`. A
> refatoração v3 está aplicada e publicada em https://ilharole.vercel.app;
> build, testes e auditoria de imagens passam. Não anexe prints no chat: use
> `prints/audit-v3/index.html` e relate apenas caminhos. Se for mexer em
> layout, valide com `node prints/audit-v3.mjs` (0 imagens quebradas, 0
> overflow, 0 erros de console) antes de republicar. Não reintroduza badges de
> requisito, faixa de protótipo, preloader longo, as 5 skins antigas nem a
> caixa-moldura nas páginas internas.
