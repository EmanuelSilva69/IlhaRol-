import type { EventCategory } from "../types/event";
import { CATEGORY_ORDER } from "./categories";
import type { EventPeriod } from "./dateFilters";

/**
 * Filtros do feed e do mapa vivem na query string. Isso torna o estado
 * compartilhável e sobrevive ao recarregamento, sem levar os filtros para o
 * histórico do navegador a cada tecla digitada.
 */
const PERIODS: EventPeriod[] = [
  "TODOS",
  "HOJE",
  "FIM_DE_SEMANA",
  "PROXIMOS_7_DIAS",
  "PASSADOS",
];

function currentSearch(): string {
  return typeof window === "undefined" ? "" : window.location.search;
}

function parsePeriod(value: string | null): EventPeriod {
  return value && (PERIODS as string[]).includes(value)
    ? (value as EventPeriod)
    : "TODOS";
}

/** Atualiza apenas as chaves informadas, preservando o resto da URL. */
export function setQueryParams(values: Record<string, string | null>): void {
  if (typeof window === "undefined") {
    return;
  }

  const params = new URLSearchParams(window.location.search);

  for (const [key, value] of Object.entries(values)) {
    if (value === null || value === "") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
  }

  const query = params.toString();
  const url = `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (url === current) {
    return;
  }

  window.history.replaceState(window.history.state, "", url);
}

export interface FeedFilters {
  query: string;
  neighborhood: string;
  category: string;
  period: EventPeriod;
}

export function readFeedFilters(search: string = currentSearch()): FeedFilters {
  const params = new URLSearchParams(search);
  const category = params.get("categoria");

  return {
    query: params.get("q") ?? "",
    neighborhood: params.get("bairro") ?? "TODOS",
    category:
      category && (CATEGORY_ORDER as string[]).includes(category)
        ? category
        : "TODAS",
    period: parsePeriod(params.get("periodo")),
  };
}

export function writeFeedFilters(filters: FeedFilters): void {
  setQueryParams({
    q: filters.query.trim() || null,
    bairro: filters.neighborhood !== "TODOS" ? filters.neighborhood : null,
    categoria: filters.category !== "TODAS" ? filters.category : null,
    periodo: filters.period !== "TODOS" ? filters.period : null,
  });
}

export interface MapFilters {
  query: string;
  /** `null` significa todas as categorias; lista vazia significa nenhuma. */
  categories: EventCategory[] | null;
  neighborhood: string;
  period: EventPeriod;
  onlyFavorites: boolean;
  showPast: boolean;
}

function parseCategories(value: string | null): EventCategory[] | null {
  if (value === null) {
    return null;
  }

  const valid = value
    .split(",")
    .map((item) => item.trim())
    .filter((item): item is EventCategory =>
      (CATEGORY_ORDER as string[]).includes(item),
    );

  return valid;
}

export function readMapFilters(search: string = currentSearch()): MapFilters {
  const params = new URLSearchParams(search);

  return {
    query: params.get("q") ?? "",
    categories: parseCategories(params.get("categorias")),
    neighborhood: params.get("bairro") ?? "TODOS",
    period: parsePeriod(params.get("periodo")),
    onlyFavorites: params.get("salvos") === "1",
    showPast: params.get("passados") !== "0",
  };
}

export function writeMapFilters(filters: MapFilters): void {
  setQueryParams({
    q: filters.query.trim() || null,
    categorias:
      filters.categories === null ? null : filters.categories.join(","),
    bairro: filters.neighborhood !== "TODOS" ? filters.neighborhood : null,
    periodo: filters.period !== "TODOS" ? filters.period : null,
    salvos: filters.onlyFavorites ? "1" : null,
    passados: filters.showPast ? null : "0",
  });
}
