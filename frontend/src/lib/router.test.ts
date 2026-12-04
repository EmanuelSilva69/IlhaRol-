import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  legacyHashToPath,
  navigate,
  routeFromPath,
  useRouteLocation,
} from "./router";

afterEach(() => {
  window.history.replaceState(null, "", "/");
  window.location.hash = "";
});

describe("router", () => {
  it("converte URLs antigas com hash para o caminho limpo", () => {
    expect(legacyHashToPath("#/mapa")).toBe("/mapa");
    expect(legacyHashToPath("#/evento/musica-1")).toBe("/evento/musica-1");
    expect(legacyHashToPath("#/redefinir-senha?token=abc")).toBe(
      "/redefinir-senha?token=abc",
    );
    expect(legacyHashToPath("#portal")).toBeNull();
    expect(legacyHashToPath("")).toBeNull();
  });

  it("resolve rotas, eventos e o alias /hoje-na-ilha", () => {
    expect(routeFromPath("/")).toEqual({ route: "home", eventId: undefined });
    expect(routeFromPath("/mapa")).toEqual({
      route: "mapa",
      eventId: undefined,
    });
    expect(routeFromPath("/evento/musica-1")).toEqual({
      route: "evento",
      eventId: "musica-1",
    });
    expect(routeFromPath("/hoje-na-ilha")).toEqual({
      route: "feed",
      eventId: undefined,
    });
  });

  it("converte o hash ao montar e expõe a rota limpa", () => {
    window.history.replaceState(null, "", "/#/mapa");

    const { result } = renderHook(() => useRouteLocation());

    expect(window.location.pathname).toBe("/mapa");
    expect(result.current.route).toBe("mapa");
  });

  it("navega com pushState e atualiza a rota observada", () => {
    const { result } = renderHook(() => useRouteLocation());

    act(() => navigate("/evento/musica-1"));

    expect(window.location.pathname).toBe("/evento/musica-1");
    expect(result.current.route).toBe("evento");
    expect(result.current.eventId).toBe("musica-1");
  });

  it("preserva a âncora (hash) ao navegar para uma seção", () => {
    const { result } = renderHook(() => useRouteLocation());

    act(() => navigate("/home#circuitos"));

    expect(window.location.pathname).toBe("/home");
    expect(window.location.hash).toBe("#circuitos");
    expect(result.current.route).toBe("home");
    expect(result.current.hash).toBe("#circuitos");
  });
});
