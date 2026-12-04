import L from "leaflet";

import type { MapTheme } from "../types/event";
import { OSM_FALLBACK_TILES, tileConfigFor } from "./map";

/** Três falhas em dez segundos já indicam chave recusada, não um tile isolado. */
const ERROR_WINDOW_MS = 10_000;
const ERROR_THRESHOLD = 3;

/** Tile de referência (z2 cobre Europa/África) para sondar a chave. */
const PROBE_TILE = { z: 2, x: 1, y: 1 };
const PROBE_TIMEOUT_MS = 4_000;
const MIN_PROBE_BYTES = 1_500;

interface TileState {
  fallback: boolean;
  layer: L.TileLayer | null;
  probeStarted: boolean;
}

const states = new WeakMap<L.Map, TileState>();

function stateFor(map: L.Map): TileState {
  const existing = states.get(map);
  if (existing) {
    return existing;
  }

  const created: TileState = {
    fallback: false,
    layer: null,
    probeStarted: false,
  };
  states.set(map, created);
  return created;
}

function probeUrl(template: string): string {
  return template
    .replace("{z}", String(PROBE_TILE.z))
    .replace("{x}", String(PROBE_TILE.x))
    .replace("{y}", String(PROBE_TILE.y))
    .replace("{r}", "");
}

/**
 * O CARTO responde 200 com uma imagem de "API KEY REQUIRED" em vez de falhar.
 * Por isso a checagem não pode depender só do evento `tileerror`: buscamos um
 * tile de referência e tratamos imagem minúscula ou resposta não-2xx como
 * indisponibilidade.
 */
export async function cartoTilesAvailable(url: string): Promise<boolean> {
  if (typeof fetch !== "function") {
    return true;
  }

  const controller =
    typeof AbortController === "undefined" ? null : new AbortController();
  const timer =
    controller === null || typeof window === "undefined"
      ? null
      : window.setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);

  try {
    const response = await fetch(probeUrl(url), {
      signal: controller?.signal ?? undefined,
      cache: "force-cache",
    });

    if (!response.ok) {
      return false;
    }

    const blob = await response.blob();
    return blob.type.startsWith("image/") && blob.size >= MIN_PROBE_BYTES;
  } catch {
    return false;
  } finally {
    if (timer !== null && typeof window !== "undefined") {
      window.clearTimeout(timer);
    }
  }
}

/**
 * Instala a camada de ladrilhos do tema e cai para o OpenStreetMap quando o
 * CARTO falha de forma repetida ou a chave não responde. A queda vale para a
 * instância do mapa: trocar de tema não devolve a camada quebrada.
 */
export function attachTileLayer(
  map: L.Map,
  theme: MapTheme | undefined,
  previous: L.TileLayer | null,
  assign: (layer: L.TileLayer) => void,
): void {
  const state = stateFor(map);

  if (previous) {
    map.removeLayer(previous);
  }

  const config = state.fallback ? OSM_FALLBACK_TILES : tileConfigFor(theme);
  const layer = L.tileLayer(config.url, {
    attribution: config.attribution,
    maxZoom: 19,
  }).addTo(map);

  state.layer = layer;
  assign(layer);

  const swapToFallback = () => {
    if (state.fallback) {
      return;
    }

    state.fallback = true;

    if (state.layer) {
      map.removeLayer(state.layer);
    }

    const fallbackLayer = L.tileLayer(OSM_FALLBACK_TILES.url, {
      attribution: OSM_FALLBACK_TILES.attribution,
      maxZoom: 19,
    }).addTo(map);

    state.layer = fallbackLayer;
    assign(fallbackLayer);
  };

  const errors: number[] = [];

  layer.on("tileerror", () => {
    if (state.fallback) {
      return;
    }

    const now = Date.now();
    errors.push(now);

    while (errors.length > 0 && now - errors[0] > ERROR_WINDOW_MS) {
      errors.shift();
    }

    if (errors.length >= ERROR_THRESHOLD) {
      swapToFallback();
    }
  });

  if (!state.fallback && !state.probeStarted) {
    state.probeStarted = true;
    void cartoTilesAvailable(config.url).then((available) => {
      if (!available) {
        swapToFallback();
      }
    });
  }
}
