# IlhaRolê — design_cordel

Alternativa visual do front-end do IlhaRolê na direção **Xilogravura / Cordel**:
papel, tinta preta, vermelho de cordel e tipografia condensada. Fica no
repositório como opção de design; o app principal continua em `frontend/` e não
depende desta pasta.

Este diretório é um app Vite próprio, na porta **5174**, e roda sozinho com
dados mockados.

## Galeria

| Desktop | Mobile |
| --- | --- |
| ![Home Cordel no desktop](auditoria/depois-desktop.png) | ![Home Cordel no mobile](auditoria/depois-mobile.png) |

![Home Cordel nos modos Cordel e Tinta](auditoria/depois-temas.png)

## Antes e depois

A versão anterior era um protótipo escuro com acento âmbar, seis famílias de
fonte, badges de requisito na tela, preloader, marquee, ticker e animações de
revelação. O Cordel troca isso por uma linguagem editorial impressa.

| Antes — visual de protótipo | Depois — direção Cordel |
| --- | --- |
| ![Versão anterior](auditoria/antes-design-ia.png) | ![Versão Cordel](auditoria/depois-desktop.png) |

O que saiu:

- faixa “Telas do protótipo” e badges `TELA 1`, `RF03`, `US02`;
- preloader, marquee, ticker e revelações animadas;
- gradientes decorativos sobre as fotos e cantos arredondados;
- quatro das cinco skins (ficaram **Cordel** e **Tinta**);
- três das seis famílias de fonte (ficaram Anton, Bitter e IBM Plex Mono).

O que entrou:

- papel `#F2E8D4`, tinta `#17110D` e vermelho de cordel `#A3261B`;
- cantos retos, fios de 1–3 px e sombra sólida de impressão;
- a mesma linguagem na home e nas telas internas, via `src/styles/legacy.css`;
- mapa em OpenStreetMap, sem chave de API, com modo escuro por filtro CSS.

O probe automático da API vem **desligado** por padrão, então o console fica
limpo quando o back-end não está no ar. Login, cadastro, favoritos e demais
ações autenticadas continuam batendo em `http://localhost:8000` quando você usa
a interface. Para carregar o feed público direto da API, defina
`VITE_API_AUTO=true` em um `.env` local.

## Rodar

```bash
cd design_cordel
npm install
npm run dev
```

Se preferir carregar o feed da API local, copie `.env.example` para `.env` e
ajuste `VITE_API_AUTO`.

Acesse <http://localhost:5174>.

```bash
npm test        # Vitest
npm run build   # tsc + build de produção
npm run preview # preview na 5174
```

## Rotas

| Rota | Conteúdo |
| --- | --- |
| `#/home` (padrão) | Home editorial: hero, rolês, manifesto, circuitos, cena, galeria e portal |
| `#/feed` | Feed, filtros combinados e mapa Leaflet |
| `#/evento/:id` | Detalhes do evento, avaliações e denúncia |
| `#/login` | Login e cadastro |
| `#/minha-agenda` | Agenda pessoal e avisos |
| `#/organizador` | Publicar e gerenciar eventos |
| `#/perfil` | Perfil, notificações, denúncias e segurança |
| `#/creditos` | Créditos e licenças das fotos |

A navegação principal fica no header e no menu drawer (mobile). As rotas
internas usam o mesmo vocabulário visual da home por meio de
`src/styles/legacy.css`.

## Os dois modos

O seletor fica no header (duas chapas) e no drawer mobile. A escolha é salva em
`localStorage` (`ilharole:site-theme`) e também define o basemap do mapa.

| Modo | Clima | Mapa |
| --- | --- | --- |
| **Cordel** (padrão) | Papel `#F2E8D4`, tinta `#17110D` e vermelho `#A3261B` | claro |
| **Tinta** | A mesma xilogravura impressa no escuro | escuro |

O mapa usa tiles do OpenStreetMap (sem chave de API); o modo tinta é aplicado
por filtro CSS na camada de tiles. Os tokens ficam em
`src/styles/tokens.css`; a linguagem editorial em `src/styles/editorial.css`.

## Fotos: um único arquivo para editar

As **34 fotos da home** estão em `public/assets/images/slz/` e são referenciadas
por **`src/data/slzMedia.ts`**. O feed e a ficha do evento também usam esses
arquivos locais — não há dependência de imagens externas no conteúdo.

Os créditos e as licenças ficam em **`src/data/photoCredits.ts`** e aparecem na
rota **`#/creditos`**. Todas as imagens atuais vêm do Wikimedia Commons
(CC0, domínio público, CC BY ou CC BY-SA).

Para trocar uma foto:

1. Salve o novo arquivo em `public/assets/images/slz/`.
2. Atualize o `src` correspondente em `src/data/slzMedia.ts`.
3. Atualize o crédito em `src/data/photoCredits.ts` (autor, licença e link).
4. Mantenha `alt`, `aspect` e `recommended` coerentes com a nova imagem.

O componente `Photo` continua com fallback temático: se um `src` estiver vazio
ou o arquivo falhar, ele desenha o placeholder em CSS, sem 404 no console.

Proporções recomendadas:

| Bloco | Proporção | Resolução | Peso |
| --- | --- | --- | --- |
| Hero | 16:9 | 2400×1350 | ≤ 350 KB |
| Rolês em destaque | 16:10 | 1600×1000 | ≤ 250 KB |
| Circuitos | 4:5 | 1200×1500 | ≤ 250 KB |
| Cena independente | 4:5 | 1000×1250 | ≤ 200 KB |
| Galeria viva | 3:4 | 900×1200 | ≤ 180 KB |
| Portal final | 2:1 | 2400×1200 | ≤ 350 KB |

Use WebP ou AVIF, sRGB, e evite texto queimado na imagem.

## Acessibilidade e movimento

- Sem WebGL: microinterações curtas em CSS, disparadas por ação do usuário.
- `prefers-reduced-motion`: animações e transições reduzidas a 1 ms, rolagem
  instantânea e nenhum movimento decorativo.
- Imagens com `aspect-ratio`, `loading="lazy"` abaixo da dobra e `alt` em
  português.
- `<dialog>` nativo nos modais (Esc, foco preso), skip link, foco visível e
  navegação por teclado.
- Layout testado sem rolagem horizontal em 360, 768 e 1366 px.

## Estrutura

```text
src/
├── styles/tokens.css          # Cordel + Tinta
├── styles/editorial.css       # header, hero, seções, cards, modais
├── styles/legacy.css          # normaliza as telas internas para o cordel
├── theme/ThemeContext.tsx     # tema + localStorage + mapa
├── data/slzMedia.ts           # ⭐ fotos e metadados
├── data/photoCredits.ts       # créditos e licenças das fotos
├── components/editorial/      # blocos da home
├── pages/HomePage.tsx         # composição da home
└── pages/CreditsPage.tsx      # rota #/creditos
```

O restante (`pages/`, `components/EventMap`, `lib/`, `data/mockEvents`) é a
base funcional do protótipo, preservada e retematizada com tokens.

## Auditorias visuais

A pasta `auditoria/` guarda as visões gerais em PNG: `antes-design-ia.png`
(protótipo original) e `depois-desktop.png`, `depois-mobile.png` e
`depois-temas.png` (direção Cordel). São material de revisão e não fazem parte
do build. As capturas completas por rota ficam fora do repositório.
