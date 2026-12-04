import { normalizeCategory } from "./map";
import type { EventCategory } from "../types/event";

const CATEGORY_LABELS: Record<EventCategory, string> = {
  bumba: "Bumba Meu Boi",
  musica: "Música, reggae e shows",
  teatro: "Teatro",
  gastronomia: "Gastronomia",
  museu: "Museus e exposições",
  tambor: "Tambor de Crioula",
  samba: "Samba e pagode",
  orla: "Orla e praia",
  feirinha: "Feirinhas e artesanato",
  cinema: "Cinema e audiovisual",
};

const CATEGORY_SHORT: Record<EventCategory, string> = {
  bumba: "Bumba",
  musica: "Música",
  teatro: "Teatro",
  gastronomia: "Gastronomia",
  museu: "Museus",
  tambor: "Tambor",
  samba: "Samba",
  orla: "Orla",
  feirinha: "Feirinha",
  cinema: "Cinema",
};

/** Ordem canônica usada por filtros, chips e selects de publicação. */
export const CATEGORY_ORDER: EventCategory[] = [
  "bumba",
  "musica",
  "teatro",
  "gastronomia",
  "museu",
  "tambor",
  "samba",
  "orla",
  "feirinha",
  "cinema",
];

export interface CategoryOption {
  value: EventCategory;
  label: string;
  /** Rótulo curto para chips e selos de card. */
  short: string;
}

export const CATEGORY_OPTIONS: CategoryOption[] = CATEGORY_ORDER.map(
  (value) => ({
    value,
    label: CATEGORY_LABELS[value],
    short: CATEGORY_SHORT[value],
  }),
);

/**
 * Rótulos de categoria ficam fora de `markers.ts` para que páginas sem mapa
 * não baixem o chunk do Leaflet só para exibir um texto.
 */
export function categoryLabel(category: string | null | undefined): string {
  const normalized = normalizeCategory(category);
  return normalized ? CATEGORY_LABELS[normalized] : "Outra categoria";
}

export function categoryShortLabel(
  category: string | null | undefined,
): string {
  const normalized = normalizeCategory(category);
  return normalized ? CATEGORY_SHORT[normalized] : "Outra";
}
