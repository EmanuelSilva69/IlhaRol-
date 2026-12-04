import {
  CIRCUITS,
  GALLERY,
  HERO_PHOTO,
  SCENE_PHOTOS,
  SIGNATURE_ITEMS,
  type SlzPhoto,
} from "../data/slzMedia";
import type { EventCategory } from "../types/event";
import { normalizeCategory } from "./map";

function pick<T extends { id: string }>(items: T[], id: string): T {
  return items.find((item) => item.id === id) ?? items[0];
}

const BY_CATEGORY: Record<EventCategory, SlzPhoto> = {
  bumba: pick(CIRCUITS, "circuito-bumba"),
  musica: pick(GALLERY, "gal-reviver"),
  teatro: pick(GALLERY, "gal-teatro"),
  gastronomia: pick(CIRCUITS, "circuito-gastronomia"),
  museu: pick(CIRCUITS, "circuito-artes"),
  tambor: pick(SCENE_PHOTOS, "cena-tambor"),
  samba: pick(GALLERY, "gal-tambor"),
  orla: pick(CIRCUITS, "circuito-orla"),
  feirinha: pick(SCENE_PHOTOS, "cena-feira"),
  cinema: pick(SCENE_PHOTOS, "cena-cinema"),
};

/**
 * Foto editorial por evento. O mapa explícito evita que cards vizinhos do
 * feed repitam a mesma imagem (o antigo "uma foto por categoria" fazia isso).
 */
const BY_EVENT_ID: Record<string, SlzPhoto> = {
  "musica-1": pick(GALLERY, "gal-reviver"),
  "musica-2": pick(GALLERY, "gal-reggae"),
  "teatro-1": pick(GALLERY, "gal-teatro"),
  "teatro-2": pick(GALLERY, "gal-portugal"),
  "gastronomia-1": pick(CIRCUITS, "circuito-gastronomia"),
  "gastronomia-2": pick(GALLERY, "gal-merces"),
  "bumba-1": pick(GALLERY, "gal-bumba"),
  "museu-1": pick(CIRCUITS, "circuito-artes"),
  "tambor-1": pick(GALLERY, "gal-tambor"),
  "samba-1": pick(GALLERY, "gal-jansen"),
  "samba-2": pick(GALLERY, "gal-cuxa"),
  "orla-1": pick(GALLERY, "gal-espigao"),
  "feirinha-1": pick(GALLERY, "gal-feirinha"),
  "cinema-1": pick(GALLERY, "gal-cinema"),
  "notif-1": pick(SCENE_PHOTOS, "cena-sarau"),
  "notif-2": pick(SCENE_PHOTOS, "cena-tambor"),
  "notif-3": pick(SCENE_PHOTOS, "cena-ocupacao"),
  "festival-1": pick(SIGNATURE_ITEMS, "role-bumba"),
  "festival-2": pick(SIGNATURE_ITEMS, "role-reggae"),
  "festival-3": pick(GALLERY, "gal-tulhas"),
  "festival-4": pick(GALLERY, "gal-azulejos"),
  "festival-5": pick(SCENE_PHOTOS, "cena-sarau"),
  "festival-6": pick(SIGNATURE_ITEMS, "role-teatro"),
  "festival-7": pick(SCENE_PHOTOS, "cena-cinema"),
  "festival-8": pick(CIRCUITS, "circuito-bumba"),
  "festival-9": pick(GALLERY, "gal-litoranea"),
  "festival-10": pick(GALLERY, "gal-farol"),
  // Novos polos da ilha (orla norte, Renascença, Vinhais/Cohama/Turu,
  // Madre Deus, Liberdade, Itaqui-Bacanga e Raposa). Cada evento usa uma foto
  // que não aparece em nenhum outro evento da mesma data ou do mesmo bairro.
  "litoranea-1": pick(SIGNATURE_ITEMS, "role-espigao"),
  "olho-dagua-1": pick(CIRCUITS, "circuito-orla"),
  "farol-1": pick(GALLERY, "gal-farol"),
  "aracagy-1": pick(GALLERY, "gal-merces"),
  "jazz-renascenca-1": pick(CIRCUITS, "circuito-reggae"),
  "jansen-instrumental-1": pick(GALLERY, "gal-jansen"),
  "teatro-sao-francisco-1": pick(SCENE_PHOTOS, "cena-ocupacao"),
  "samba-ponta-sao-francisco-1": pick(GALLERY, "gal-cuxa"),
  "vinhais-1": pick(SIGNATURE_ITEMS, "role-reggae"),
  "museu-cohama-1": pick(CIRCUITS, "circuito-centro"),
  "turu-1": pick(GALLERY, "gal-tambor"),
  "cohatrac-1": pick(GALLERY, "gal-cinema"),
  "madre-deus-2": pick(SCENE_PHOTOS, "cena-tambor"),
  "liberdade-1": pick(CIRCUITS, "circuito-bumba"),
  "teatro-itaqui-1": pick(SIGNATURE_ITEMS, "role-teatro"),
  "raposa-1": pick(GALLERY, "gal-feirinha"),
};

/**
 * Foto editorial do card do feed. Sempre devolve uma imagem existente: usa a
 * foto própria do evento, depois a da categoria e, por último, a do hero.
 */
export function eventPhoto(event: { id?: string; category: string }): SlzPhoto {
  if (event.id && BY_EVENT_ID[event.id]) {
    return BY_EVENT_ID[event.id];
  }

  const category = normalizeCategory(event.category);
  return category ? BY_CATEGORY[category] : HERO_PHOTO;
}

export default eventPhoto;
