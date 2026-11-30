/* ------------------------------------------------------------------
   ARQUIVO CENTRAL DE FOTOS — edite apenas os campos `src` abaixo.
   ------------------------------------------------------------------
   Como trocar pelas suas fotos:
   1. Salve os arquivos em `site_teste/public/assets/images/slz/`.
   2. Preencha `src` com o caminho público, por exemplo:
        src: "/assets/images/slz/gal-reviver.webp"
   3. Enquanto `src` estiver vazio (""), o componente <Photo /> desenha um
      placeholder temático — nenhum card quebra e nada dá 404 no console.
   4. Mantenha o `alt` descritivo em português e a proporção indicada em
      `aspect` / `recommended` para evitar layout shift (CLS).

   Proporções recomendadas por bloco:
   - Hero ................ 2400×1350 (16:9) · WebP/AVIF até 350 KB
   - Rolês em destaque ... 1600×1000 (16:10) · até 250 KB
   - Circuitos ........... 1200×1500 (4:5) · até 250 KB
   - Cena independente ... 1000×1250 (4:5) · até 200 KB
   - Galeria viva ........ 900×1200 (3:4) · até 180 KB
   - Portal final ........ 2400×1200 (2:1) · até 350 KB
   ------------------------------------------------------------------ */

export type PhotoTone =
  | "azulejo"
  | "sunset"
  | "night"
  | "boi"
  | "paper"
  | "green";

export interface SlzPhoto {
  id: string;
  /** Caminho público da foto. Vazio = placeholder temático. */
  src: string;
  /** Descrição em português para leitores de tela. */
  alt: string;
  /** Legenda curta exibida no placeholder e nos cards. */
  caption: string;
  tone: PhotoTone;
  /** Proporção CSS, ex.: "16/9". */
  aspect: string;
  /** Resolução ideal da imagem definitiva. */
  recommended: string;
}

export const HERO_PHOTO: SlzPhoto = {
  id: "hero-centro-historico",
  src: "/assets/images/slz/hero-centro-historico.webp",
  alt: "Rua de pedra do Centro Histórico de São Luís, com casarões coloniais coloridos e fachadas históricas",
  caption: "Centro Histórico · casarões",
  tone: "sunset",
  aspect: "16/9",
  recommended: "2400×1350 (16:9) · WebP/AVIF até 350 KB",
};

export interface SignatureItem extends SlzPhoto {
  index: string;
  title: string;
  meta: string[];
  description: string;
  href: string;
}

export const SIGNATURE_ITEMS: SignatureItem[] = [
  {
    id: "role-reviver",
    index: "01",
    src: "/assets/images/slz/role-reviver.webp",
    alt: "Festa ao ar livre no Centro Histórico à noite, com público dançando e casarões iluminados ao fundo",
    caption: "Reviver · Praia Grande",
    tone: "night",
    aspect: "16/10",
    recommended: "1600×1000 (16:10) · até 250 KB",
    title: "Noite no Reviver",
    meta: ["Praia Grande", "Música & bares", "Sex 20h"],
    description:
      "Casarões iluminados, som ao vivo e a rua como extensão da festa no coração do Centro Histórico.",
    href: "#/evento/musica-1",
  },
  {
    id: "role-espigao",
    index: "02",
    src: "/assets/images/slz/role-espigao.webp",
    alt: "Pôr do sol visto do Espigão Costeiro da Ponta d'Areia, com o mar e a orla ao fundo",
    caption: "Espigão · Ponta d'Areia",
    tone: "sunset",
    aspect: "16/10",
    recommended: "1600×1000 (16:10) · até 250 KB",
    title: "Pôr do Sol no Espigão",
    meta: ["Ponta d'Areia", "Ar livre", "Todo dia 17h30"],
    description:
      "O encontro diário da ilha com o mar: bicicleta, chorinho e o céu mudando de cor sobre a Baía de São Marcos.",
    href: "#/evento/orla-1",
  },
  {
    id: "role-bumba",
    index: "03",
    src: "/assets/images/slz/role-bumba.webp",
    alt: "Detalhe do boi de Bumba Meu Boi com bordados coloridos e espelhos",
    caption: "Boi · Madre Deus",
    tone: "boi",
    aspect: "16/10",
    recommended: "1600×1000 (16:10) · até 250 KB",
    title: "Bumba Meu Boi na Madre Deus",
    meta: ["Madre Deus", "Cultura popular", "Temporada"],
    description:
      "Matraca, bordados e a batida que atravessa gerações no bairro que é casa do bumba em São Luís.",
    href: "#/evento/bumba-1",
  },
  {
    id: "role-reggae",
    index: "04",
    src: "/assets/images/slz/role-reggae.webp",
    alt: "Mural colorido da Praça do Reggae, no Centro Histórico de São Luís",
    caption: "Reggae · Centro",
    tone: "green",
    aspect: "16/10",
    recommended: "1600×1000 (16:10) · até 250 KB",
    title: "Reggae na Ilha",
    meta: ["Centro Histórico", "Radiolas", "Sáb 21h"],
    description:
      "Vinil, graves e a cena que fez de São Luís uma das capitais do reggae fora da Jamaica.",
    href: "#/feed",
  },
  {
    id: "role-teatro",
    index: "05",
    src: "/assets/images/slz/role-teatro.webp",
    alt: "Interior do Teatro Arthur Azevedo, com plateia e palco iluminados",
    caption: "Arthur Azevedo · Centro",
    tone: "paper",
    aspect: "16/10",
    recommended: "1600×1000 (16:10) · até 250 KB",
    title: "Palco Arthur Azevedo",
    meta: ["Centro", "Teatro & dança", "Agenda semanal"],
    description:
      "O teatro mais antigo em atividade no Brasil recebe montagens locais, música e dança durante todo o ano.",
    href: "#/evento/teatro-1",
  },
];

export interface CircuitItem extends SlzPhoto {
  title: string;
  description: string;
  tag: string;
  href: string;
}

export const CIRCUITS: CircuitItem[] = [
  {
    id: "circuito-centro",
    src: "/assets/images/slz/circuito-centro.webp",
    alt: "Fachada revestida de azulejos azuis e brancos no Centro Histórico de São Luís",
    caption: "Centro Histórico",
    tone: "azulejo",
    aspect: "4/5",
    recommended: "1200×1500 (4:5) · até 250 KB",
    title: "Centro Histórico & Reviver",
    description: "Azulejos, casarões e a noite que não para na Praia Grande.",
    tag: "Patrimônio",
    href: "#/feed",
  },
  {
    id: "circuito-orla",
    src: "/assets/images/slz/circuito-orla.webp",
    alt: "Orla da Litorânea ao pôr do sol, com coqueiros e pessoas caminhando na areia",
    caption: "Orla & Litorânea",
    tone: "sunset",
    aspect: "4/5",
    recommended: "1200×1500 (4:5) · até 250 KB",
    title: "Orla & Litorânea",
    description: "Do Espigão ao Calhau, o pôr do sol é o horário de encontro.",
    tag: "Ar livre",
    href: "#/feed",
  },
  {
    id: "circuito-bumba",
    src: "/assets/images/slz/circuito-bumba.webp",
    alt: "Integrante de Bumba Meu Boi com figurino bordado e adereços coloridos",
    caption: "Bumba Meu Boi",
    tone: "boi",
    aspect: "4/5",
    recommended: "1200×1500 (4:5) · até 250 KB",
    title: "Bumba Meu Boi & Cultura Popular",
    description: "Matraca, bordados e a força do bumba na Madre Deus.",
    tag: "Tradição",
    href: "#/feed",
  },
  {
    id: "circuito-reggae",
    src: "/assets/images/slz/circuito-reggae.webp",
    alt: "Mural do Museu do Reggae do Maranhão com retratos e cores vibrantes",
    caption: "Reggae & Radiolas",
    tone: "green",
    aspect: "4/5",
    recommended: "1200×1500 (4:5) · até 250 KB",
    title: "Reggae & Radiolas",
    description: "Vinil, graves e a cena que fez a ilha respirar reggae.",
    tag: "Som",
    href: "#/feed",
  },
  {
    id: "circuito-artes",
    src: "/assets/images/slz/circuito-artes.webp",
    alt: "Pátio do Museu Histórico e Artístico do Maranhão, com arcos coloniais",
    caption: "Teatro, museus & exposições",
    tone: "paper",
    aspect: "4/5",
    recommended: "1200×1500 (4:5) · até 250 KB",
    title: "Teatro, Museus & Exposições",
    description: "Palcos históricos e acervos que contam a história da ilha.",
    tag: "Artes",
    href: "#/feed",
  },
  {
    id: "circuito-gastronomia",
    src: "/assets/images/slz/circuito-gastronomia.webp",
    alt: "Cesto de camarões frescos em uma feira de São Luís",
    caption: "Gastronomia & bares",
    tone: "night",
    aspect: "4/5",
    recommended: "1200×1500 (4:5) · até 250 KB",
    title: "Gastronomia & Bares",
    description: "Cuxá, torta de camarão e botecos de esquina.",
    tag: "Sabores",
    href: "#/feed",
  },
];

export const SCENE_PHOTOS: SlzPhoto[] = [
  {
    id: "cena-feira",
    src: "/assets/images/slz/cena-feira.webp",
    alt: "Corredor do Mercado das Tulhas com lojas de artesanato e temperos",
    caption: "Feira da Praia Grande",
    tone: "paper",
    aspect: "4/5",
    recommended: "1000×1250 (4:5) · até 200 KB",
  },
  {
    id: "cena-sarau",
    src: "/assets/images/slz/cena-sarau.webp",
    alt: "Casarão colonial do Centro Histórico decorado com bandeirinhas coloridas",
    caption: "Sarau no casarão",
    tone: "azulejo",
    aspect: "4/5",
    recommended: "1000×1250 (4:5) · até 200 KB",
  },
  {
    id: "cena-tambor",
    src: "/assets/images/slz/cena-tambor.webp",
    alt: "Roda de Tambor de Crioula com dançarinas de saia rodada e tambores ao centro",
    caption: "Tambor de Crioula",
    tone: "boi",
    aspect: "4/5",
    recommended: "1000×1250 (4:5) · até 200 KB",
  },
  {
    id: "cena-cinema",
    src: "/assets/images/slz/cena-cinema.webp",
    alt: "Entrada do Cine Praia Grande com cartazes de filmes",
    caption: "Cine Praia Grande",
    tone: "night",
    aspect: "4/5",
    recommended: "1000×1250 (4:5) · até 200 KB",
  },
  {
    id: "cena-ocupacao",
    src: "/assets/images/slz/cena-ocupacao.webp",
    alt: "Multidão em bloco de carnaval no Centro Histórico, em preto e branco",
    caption: "Bloco Pagu · Carnaval",
    tone: "green",
    aspect: "4/5",
    recommended: "1000×1250 (4:5) · até 200 KB",
  },
];

export interface GalleryItem extends SlzPhoto {
  title: string;
  place: string;
  description: string;
  href?: string;
}

export const GALLERY: GalleryItem[] = [
  {
    id: "gal-espigao",
    src: "/assets/images/slz/gal-espigao.webp",
    alt: "Passarela do Espigão Costeiro com pessoas caminhando à beira-mar",
    caption: "Espigão Costeiro",
    tone: "sunset",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Espigão Costeiro",
    place: "Ponta d'Areia",
    description:
      "A passarela sobre o mar na Ponta d'Areia, point de caminhada, bicicleta e pôr do sol sobre a Baía de São Marcos.",
    href: "#/evento/orla-1",
  },
  {
    id: "gal-reviver",
    src: "/assets/images/slz/gal-reviver.webp",
    alt: "Rua do Reviver à noite com casarões iluminados e mesas na calçada",
    caption: "Noite no Reviver",
    tone: "night",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Noite no Reviver",
    place: "Praia Grande",
    description:
      "Bares, música ao vivo e arquitetura colonial dividindo espaço com a boemia ludovicense.",
    href: "#/evento/musica-1",
  },
  {
    id: "gal-azulejos",
    src: "/assets/images/slz/gal-azulejos.webp",
    alt: "Fachada revestida de azulejos azuis e brancos no Centro Histórico",
    caption: "Azulejos da Praia Grande",
    tone: "azulejo",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Azulejos da Praia Grande",
    place: "Centro Histórico",
    description:
      "O maior conjunto de azulejos portugueses das Américas, preservado nas fachadas do sítio UNESCO.",
    href: "#/evento/museu-1",
  },
  {
    id: "gal-bumba",
    src: "/assets/images/slz/gal-bumba.webp",
    alt: "Boi de Bumba Meu Boi com bordados coloridos e público ao redor",
    caption: "Boi na Madre Deus",
    tone: "boi",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Boi na Madre Deus",
    place: "Madre Deus",
    description:
      "Temporada de bumba, ensaios abertos e a comunidade recebendo visitantes no Largo da Madre Deus.",
    href: "#/evento/bumba-1",
  },
  {
    id: "gal-litoranea",
    src: "/assets/images/slz/gal-litoranea.webp",
    alt: "Pôr do sol na Praia do Calhau, com ondas e areia",
    caption: "Pôr do sol no Calhau",
    tone: "sunset",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Pôr do sol no Calhau",
    place: "Calhau",
    description:
      "A orla mais extensa da cidade, boa para caminhar, correr e terminar o dia com água de coco.",
  },
  {
    id: "gal-teatro",
    src: "/assets/images/slz/gal-teatro.webp",
    alt: "Fachada rosa do Teatro Arthur Azevedo, no Centro de São Luís",
    caption: "Teatro Arthur Azevedo",
    tone: "paper",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Teatro Arthur Azevedo",
    place: "Centro",
    description:
      "Fachada histórica do teatro mais antigo em atividade no Brasil, no coração do Centro.",
    href: "#/evento/teatro-1",
  },
  {
    id: "gal-jansen",
    src: "/assets/images/slz/gal-jansen.webp",
    alt: "Lagoa da Jansen ao anoitecer com a Concha Acústica ao fundo",
    caption: "Lagoa da Jansen",
    tone: "night",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Lagoa da Jansen",
    place: "Lagoa da Jansen",
    description:
      "Cartão-postal da cidade nova, com calçadão, Concha Acústica e vista para os edifícios ao redor.",
  },
  {
    id: "gal-tulhas",
    src: "/assets/images/slz/gal-tulhas.webp",
    alt: "Fachada da Casa das Tulhas decorada com bandeirinhas no Centro Histórico",
    caption: "Casa das Tulhas",
    tone: "paper",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Casa das Tulhas",
    place: "Centro Histórico",
    description:
      "Mercado de artesanato, temperos e comidas típicas no coração do Centro Histórico.",
    href: "#/evento/feirinha-1",
  },
  {
    id: "gal-merces",
    src: "/assets/images/slz/gal-merces.webp",
    alt: "Fachada e pátio do Convento das Mercês, com palmeiras e arcos coloniais",
    caption: "Convento das Mercês",
    tone: "azulejo",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Convento das Mercês",
    place: "Centro Histórico",
    description:
      "Conjunto arquitetônico do século XVII que hoje abriga exposições e eventos culturais.",
  },
  {
    id: "gal-feirinha",
    src: "/assets/images/slz/gal-feirinha.webp",
    alt: "Fachada do Mercado das Tulhas com lojas de artesanato e roupas",
    caption: "Feirinha São Luís",
    tone: "boi",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Feirinha São Luís",
    place: "Centro",
    description:
      "Culinária maranhense, artesanato em buriti e música ao vivo nas manhãs de domingo.",
    href: "#/evento/feirinha-1",
  },
  {
    id: "gal-portugal",
    src: "/assets/images/slz/gal-portugal.webp",
    alt: "Rua Portugal com casarões antigos e calçamento de pedra",
    caption: "Rua Portugal",
    tone: "azulejo",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Rua Portugal",
    place: "Praia Grande",
    description:
      "Uma das ruas mais fotografadas do Reviver, com galerias, cafés e fachadas restauradas.",
  },
  {
    id: "gal-farol",
    src: "/assets/images/slz/gal-farol.webp",
    alt: "Vista noturna do bairro Ponta do Farol, com as luzes da orla e da cidade",
    caption: "Ponta do Farol",
    tone: "sunset",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Ponta do Farol à noite",
    place: "Ponta do Farol",
    description:
      "O bairro à beira-mar visto à noite, com a orla iluminada e o farol como referência.",
  },
  {
    id: "gal-tambor",
    src: "/assets/images/slz/gal-tambor.webp",
    alt: "Mãos tocando tambor em uma roda de Tambor de Crioula",
    caption: "Tambor de Crioula",
    tone: "boi",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Tambor de Crioula",
    place: "Madre Deus",
    description:
      "Roda de dança e percussão reconhecida como patrimônio cultural do Brasil.",
    href: "#/evento/tambor-1",
  },
  {
    id: "gal-reggae",
    src: "/assets/images/slz/gal-reggae.webp",
    alt: "Fachada do Museu do Reggae do Maranhão com bandeira da Jamaica",
    caption: "Museu do Reggae",
    tone: "green",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Museu do Reggae",
    place: "Centro Histórico",
    description:
      "Acervo sobre a história do reggae no Maranhão, com discos, radiolas e memória da cena local.",
    href: "#/evento/musica-2",
  },
  {
    id: "gal-cuxa",
    src: "/assets/images/slz/gal-cuxa.webp",
    alt: "Pastéis de caranguejo servidos com cerveja em uma mesa de bar",
    caption: "Pastéis de caranguejo",
    tone: "night",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Pastéis de caranguejo",
    place: "Centro",
    description:
      "Petisco de caranguejo, cerveja gelada e o tempero que só São Luís tem.",
  },
  {
    id: "gal-cinema",
    src: "/assets/images/slz/gal-cinema.webp",
    alt: "Cartazes de filmes na vitrine do Cine Praia Grande",
    caption: "Cine Praia Grande",
    tone: "paper",
    aspect: "3/4",
    recommended: "900×1200 (3:4) · até 180 KB",
    title: "Cine Praia Grande",
    place: "Centro",
    description:
      "Mostras, cineclubes e produções independentes que movimentam o audiovisual da ilha.",
    href: "#/evento/cinema-1",
  },
];

export const PORTAL_PHOTO: SlzPhoto = {
  id: "portal-noite",
  src: "/assets/images/slz/portal-noite.webp",
  alt: "Vista noturna de São Luís com luzes da cidade e o mar ao fundo",
  caption: "São Luís à noite",
  tone: "night",
  aspect: "2/1",
  recommended: "2400×1200 (2:1) · WebP/AVIF até 350 KB",
};

export const TICKER_NEIGHBORHOODS = [
  "Praia Grande",
  "Reviver",
  "Renascença",
  "Ponta d'Areia",
  "Calhau",
  "Olho d'Água",
  "Madre Deus",
  "Lagoa da Jansen",
];

export const TICKER_PLACES = [
  "Casa das Tulhas",
  "Convento das Mercês",
  "Espigão Costeiro",
  "Teatro Arthur Azevedo",
  "Praça Benedito Leite",
  "Rua Portugal",
  "Concha Acústica",
  "Mercado Central",
];
