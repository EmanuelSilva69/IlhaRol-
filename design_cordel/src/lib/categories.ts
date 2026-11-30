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

/**
 * Rótulos de categoria ficam fora de `markers.ts` para que páginas sem mapa
 * não baixem o chunk do Leaflet só para exibir um texto.
 */
export function categoryLabel(category: string | null | undefined): string {
  const normalized = normalizeCategory(category);
  return normalized ? CATEGORY_LABELS[normalized] : "Outra categoria";
}
