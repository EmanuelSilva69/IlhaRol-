import type { EventCategory, MapTheme } from "../types/event";

export const DEFAULT_CENTER: [number, number] = [-2.5307, -44.3068];
export const DEFAULT_ZOOM = 13;

// Os tiles raster são servidos pelo CARTO. A chave é pública no cliente,
// como qualquer chave de basemap raster; restrinja os domínios no painel do
// CARTO e use VITE_CARTO_API_KEY para trocar a chave sem editar o código.
const CARTO_API_KEY =
  import.meta.env.VITE_CARTO_API_KEY ||
  "cb1_57o6_1_3d9ecbeb6122fd418e592c10";

/**
 * Plano B quando o CARTO rejeita a chave ou estoura a cota: o basemap público
 * do OpenStreetMap continua servindo os ladrilhos, sem chave.
 */
export const OSM_FALLBACK_TILES = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

const CARTO_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

const cartoRaster = (style: string) =>
  `https://basemaps.cartocdn.com/${style}/{z}/{x}/{y}{r}.png?key=${CARTO_API_KEY}`;

export const THEME_TILES: Record<
  MapTheme,
  { url: string; attribution: string }
> = {
  light: {
    url: cartoRaster("rastertiles/voyager"),
    attribution: CARTO_ATTRIBUTION,
  },
  dark: {
    url: cartoRaster("dark_all"),
    attribution: CARTO_ATTRIBUTION,
  },
  thematic: {
    url: cartoRaster("light_all"),
    attribution: CARTO_ATTRIBUTION,
  },
  sepia: {
    url: cartoRaster("rastertiles/voyager"),
    attribution: CARTO_ATTRIBUTION,
  },
  azulejo: {
    url: cartoRaster("light_all"),
    attribution: CARTO_ATTRIBUTION,
  },
};

export interface MapThemeOption {
  value: MapTheme;
  label: string;
  description: string;
  colors: [string, string];
}

export const MAP_THEME_OPTIONS: MapThemeOption[] = [
  {
    value: "light",
    label: "Voyager",
    description: "Ruas, praças e nomes em cores suaves.",
    colors: ["#1f4d3a", "#d6a84b"],
  },
  {
    value: "dark",
    label: "Noturno",
    description: "Fundo escuro para o tema Tinta.",
    colors: ["#14100d", "#e8664a"],
  },
  {
    value: "thematic",
    label: "Papel",
    description: "Base clara e minimalista, próxima do papel.",
    colors: ["#f2e8d4", "#a3261b"],
  },
  {
    value: "sepia",
    label: "Cordel",
    description: "Voyager com tom quente de xilogravura.",
    colors: ["#8a5408", "#1f4d3a"],
  },
  {
    value: "azulejo",
    label: "Azulejo",
    description: "Base clara com tonalidade azul e verde.",
    colors: ["#27566b", "#7fb08d"],
  },
];

const CATEGORY_ALIASES: Record<string, EventCategory> = {
  bumba: "bumba",
  boi: "bumba",
  "bumba-meu-boi": "bumba",
  "bumba meu boi": "bumba",
  "cultura-popular": "bumba",
  "cultura popular": "bumba",
  musica: "musica",
  musicas: "musica",
  reggae: "musica",
  show: "musica",
  shows: "musica",
  festa: "musica",
  festas: "musica",
  "casa-de-reggae": "musica",
  "casas-de-reggae": "musica",
  "casa de reggae": "musica",
  "casas de reggae": "musica",
  teatro: "teatro",
  "artes-cenicas": "teatro",
  "artes cenicas": "teatro",
  gastronomia: "gastronomia",
  bar: "gastronomia",
  bares: "gastronomia",
  comida: "gastronomia",
  restaurante: "gastronomia",
  museu: "museu",
  museus: "museu",
  exposicao: "museu",
  exposicoes: "museu",
  "passeio-historico": "museu",
  "passeios-historicos": "museu",
  historico: "museu",
  patrimonio: "museu",
  tambor: "tambor",
  "tambor-de-crioula": "tambor",
  "tambor de crioula": "tambor",
  crioula: "tambor",
  samba: "samba",
  pagode: "samba",
  "samba-pagode": "samba",
  "samba pagode": "samba",
  "roda-de-samba": "samba",
  "roda de samba": "samba",
  "roda-de-pagode": "samba",
  "roda de pagode": "samba",
  orla: "orla",
  praia: "orla",
  "orla-praia": "orla",
  litoral: "orla",
  litoranea: "orla",
  espigao: "orla",
  lazer: "orla",
  feirinha: "feirinha",
  feira: "feirinha",
  feiras: "feirinha",
  "feirinhas-artesanato": "feirinha",
  artesanato: "feirinha",
  buriti: "feirinha",
  "feira-cultural": "feirinha",
  "feira cultural": "feirinha",
  cinema: "cinema",
  cinemas: "cinema",
  "cinema-audiovisual": "cinema",
  audiovisual: "cinema",
  filme: "cinema",
  filmes: "cinema",
  "festival-audiovisual": "cinema",
  "festival audiovisual": "cinema",
};

export function normalizeCategory(
  value: string | null | undefined,
): EventCategory | null {
  if (!value) {
    return null;
  }

  const normalized = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

  return CATEGORY_ALIASES[normalized] ?? null;
}

export function resolveTheme(theme?: MapTheme): MapTheme {
  return theme ?? "light";
}

export function tileConfigFor(theme?: MapTheme) {
  return { ...THEME_TILES[resolveTheme(theme)] };
}
