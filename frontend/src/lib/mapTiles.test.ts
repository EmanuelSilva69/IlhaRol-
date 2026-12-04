import L from "leaflet";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { attachTileLayer, cartoTilesAvailable } from "./mapTiles";

function layerUrl(layer: L.TileLayer): string {
  return (layer as unknown as { _url: string })._url;
}

function stubFetch(bytes: number, ok = true) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({
      ok,
      blob: async () => new Blob([new Uint8Array(bytes)], { type: "image/png" }),
    })),
  );
}

function flushPromises() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

const cleanup: Array<() => void> = [];

beforeEach(() => {
  stubFetch(4_000);
});

afterEach(() => {
  vi.unstubAllGlobals();
  while (cleanup.length > 0) {
    cleanup.pop()?.();
  }
});

function createMap(): L.Map {
  const container = document.createElement("div");
  container.style.width = "320px";
  container.style.height = "240px";
  document.body.appendChild(container);

  const map = L.map(container, { center: [-2.53, -44.3], zoom: 13 });
  cleanup.push(() => {
    map.remove();
    container.remove();
  });

  return map;
}

describe("attachTileLayer", () => {
  it("usa o CARTO enquanto a chave responde", async () => {
    const map = createMap();
    const layers: L.TileLayer[] = [];

    attachTileLayer(map, "light", null, (next) => {
      layers.push(next);
    });
    await flushPromises();

    expect(layers).toHaveLength(1);
    expect(layerUrl(layers[0])).toContain("basemaps.cartocdn.com");
  });

  it("cai para o OpenStreetMap após falhas repetidas de tile", () => {
    const map = createMap();
    const layers: L.TileLayer[] = [];

    attachTileLayer(map, "light", null, (next) => {
      layers.push(next);
    });

    const carto = layers[0];
    carto.fire("tileerror");
    carto.fire("tileerror");
    expect(layers).toHaveLength(1);

    carto.fire("tileerror");

    expect(layers).toHaveLength(2);
    expect(layerUrl(layers[1])).toContain("tile.openstreetmap.org");
  });

  it("detecta a imagem de erro do CARTO mesmo com HTTP 200", async () => {
    stubFetch(443);

    const map = createMap();
    const layers: L.TileLayer[] = [];

    attachTileLayer(map, "light", null, (next) => {
      layers.push(next);
    });
    await flushPromises();

    expect(layers).toHaveLength(2);
    expect(layerUrl(layers[1])).toContain("tile.openstreetmap.org");
  });

  it("mantém o OpenStreetMap nas trocas de tema seguintes", async () => {
    stubFetch(443);

    const map = createMap();
    const layers: L.TileLayer[] = [];

    attachTileLayer(map, "light", null, (next) => {
      layers.push(next);
    });
    await flushPromises();

    attachTileLayer(map, "dark", layers[layers.length - 1], (next) => {
      layers.push(next);
    });
    await flushPromises();

    expect(layers).toHaveLength(3);
    expect(layerUrl(layers[2])).toContain("tile.openstreetmap.org");
  });
});

describe("cartoTilesAvailable", () => {
  it("aceita um tile de referência com tamanho normal", async () => {
    stubFetch(4_000);
    await expect(cartoTilesAvailable("https://carto/{z}/{x}/{y}.png")).resolves.toBe(
      true,
    );
  });

  it("recusa a imagem de erro de 443 bytes", async () => {
    stubFetch(443);
    await expect(cartoTilesAvailable("https://carto/{z}/{x}/{y}.png")).resolves.toBe(
      false,
    );
  });

  it("recusa resposta não-2xx e falha de rede", async () => {
    stubFetch(4_000, false);

    await expect(
      cartoTilesAvailable("https://carto/{z}/{x}/{y}.png"),
    ).resolves.toBe(false);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network");
      }),
    );

    await expect(
      cartoTilesAvailable("https://carto/{z}/{x}/{y}.png"),
    ).resolves.toBe(false);
  });
});
