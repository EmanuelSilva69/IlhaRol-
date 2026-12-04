import { describe, expect, it } from "vitest";

import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  MAP_THEME_OPTIONS,
  normalizeCategory,
  OSM_FALLBACK_TILES,
  resolveTheme,
  tileConfigFor,
} from "./map";

describe("normalizeCategory", () => {
  it("normaliza acentos, maiúsculas e aliases", () => {
    expect(normalizeCategory("Bumba Meu Boi")).toBe("bumba");
    expect(normalizeCategory("Música")).toBe("musica");
    expect(normalizeCategory("Casas de Reggae")).toBe("musica");
    expect(normalizeCategory("TEATRO")).toBe("teatro");
    expect(normalizeCategory("gastronomia")).toBe("gastronomia");
    expect(normalizeCategory("Museus")).toBe("museu");
    expect(normalizeCategory("Tambor de Crioula")).toBe("tambor");
    expect(normalizeCategory("Pagode")).toBe("samba");
    expect(normalizeCategory("Praia")).toBe("orla");
    expect(normalizeCategory("Artesanato")).toBe("feirinha");
    expect(normalizeCategory("Audiovisual")).toBe("cinema");
  });

  it("retorna null para categoria desconhecida ou ausente", () => {
    expect(normalizeCategory("literatura")).toBeNull();
    expect(normalizeCategory("")).toBeNull();
    expect(normalizeCategory(undefined)).toBeNull();
  });
});

describe("resolveTheme", () => {
  it("usa o modo claro como padrão", () => {
    expect(resolveTheme()).toBe("light");
    expect(resolveTheme("dark")).toBe("dark");
    expect(resolveTheme("thematic")).toBe("thematic");
    expect(resolveTheme("sepia")).toBe("sepia");
    expect(resolveTheme("azulejo")).toBe("azulejo");
  });
});

describe("tileConfigFor", () => {
  it("usa os basemaps raster do CARTO em todos os temas", () => {
    for (const option of MAP_THEME_OPTIONS) {
      const config = tileConfigFor(option.value);
      expect(config.url).toContain("basemaps.cartocdn.com");
      expect(config.attribution).toContain("OpenStreetMap");
      expect(config.attribution).toContain("CARTO");
    }
    expect(tileConfigFor("light").url).toContain("rastertiles/voyager");
    expect(tileConfigFor("dark").url).toContain("dark_all");
    expect(tileConfigFor("thematic").url).toContain("light_all");
    expect(tileConfigFor("sepia").url).toContain("rastertiles/voyager");
    expect(tileConfigFor("azulejo").url).toContain("light_all");
  });
});

describe("OSM_FALLBACK_TILES", () => {
  it("aponta para o basemap público sem chave", () => {
    expect(OSM_FALLBACK_TILES.url).toBe(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    );
    expect(OSM_FALLBACK_TILES.url).not.toContain("key=");
    expect(OSM_FALLBACK_TILES.attribution).toContain("OpenStreetMap");
  });
});

describe("padrões do mapa", () => {
  it("centraliza em São Luís com zoom de cidade", () => {
    expect(DEFAULT_CENTER).toEqual([-2.5307, -44.3068]);
    expect(DEFAULT_ZOOM).toBe(13);
  });
});
