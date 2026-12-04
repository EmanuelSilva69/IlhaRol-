import { afterEach, describe, expect, it } from "vitest";

import {
  readFeedFilters,
  readMapFilters,
  writeFeedFilters,
  writeMapFilters,
} from "./urlFilters";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("filtros do feed na URL", () => {
  it("usa os padrões quando a query está vazia", () => {
    expect(readFeedFilters("")).toEqual({
      query: "",
      neighborhood: "TODOS",
      category: "TODAS",
      period: "TODOS",
    });
  });

  it("lê e valida os valores da query", () => {
    const filters = readFeedFilters(
      "?q=teatro&bairro=Centro+Hist%C3%B3rico&categoria=teatro&periodo=FIM_DE_SEMANA",
    );

    expect(filters).toEqual({
      query: "teatro",
      neighborhood: "Centro Histórico",
      category: "teatro",
      period: "FIM_DE_SEMANA",
    });
  });

  it("descarta categoria e período desconhecidos", () => {
    const filters = readFeedFilters("?categoria=literatura&periodo=AMANHA");

    expect(filters.category).toBe("TODAS");
    expect(filters.period).toBe("TODOS");
  });

  it("grava apenas os filtros ativos e preserva outras chaves", () => {
    window.history.replaceState(null, "", "/feed?utm=insta");

    writeFeedFilters({
      query: "  samba  ",
      neighborhood: "Liberdade",
      category: "TODAS",
      period: "TODOS",
    });

    const params = new URLSearchParams(window.location.search);
    expect(params.get("q")).toBe("samba");
    expect(params.get("bairro")).toBe("Liberdade");
    expect(params.get("categoria")).toBeNull();
    expect(params.get("periodo")).toBeNull();
    expect(params.get("utm")).toBe("insta");
    expect(window.location.pathname).toBe("/feed");
  });
});

describe("filtros do mapa na URL", () => {
  it("trata categorias ausentes como todas e vazias como nenhuma", () => {
    expect(readMapFilters("").categories).toBeNull();
    expect(readMapFilters("?categorias=").categories).toEqual([]);
  });

  it("lê a lista de categorias, salvos e passados", () => {
    const filters = readMapFilters(
      "?categorias=bumba,teatro&salvos=1&passados=0&bairro=Raposa",
    );

    expect(filters.categories).toEqual(["bumba", "teatro"]);
    expect(filters.onlyFavorites).toBe(true);
    expect(filters.showPast).toBe(false);
    expect(filters.neighborhood).toBe("Raposa");
  });

  it("remove a chave de categorias quando todas estão visíveis", () => {
    window.history.replaceState(null, "", "/mapa?categorias=teatro");

    writeMapFilters({
      query: "",
      categories: null,
      neighborhood: "TODOS",
      period: "TODOS",
      onlyFavorites: false,
      showPast: true,
    });

    expect(window.location.search).toBe("");
  });
});
