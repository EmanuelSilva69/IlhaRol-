import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { INITIAL_EVENTS } from "../data/mockEvents";
import { CATEGORY_ORDER } from "../lib/categories";
import { normalizeCategory } from "../lib/map";
import { ThemeProvider } from "../theme/ThemeContext";
import MapPage from "./MapPage";

const TOTAL = INITIAL_EVENTS.length;
const CINEMA = INITIAL_EVENTS.filter(
  (event) => normalizeCategory(event.category) === "cinema",
).length;
const SAVED = INITIAL_EVENTS.filter((event) => event.isFavorite).length;
const ACTIVE = INITIAL_EVENTS.filter((event) => event.status === "ATIVO").length;

function countLabel(value: number) {
  return `${value} ${value === 1 ? "evento" : "eventos"} no mapa`;
}

function renderMap() {
  const onToggleFavorite = vi.fn();

  render(
    <ThemeProvider>
      <MapPage events={INITIAL_EVENTS} onToggleFavorite={onToggleFavorite} />
    </ThemeProvider>,
  );

  return { onToggleFavorite };
}

describe("MapPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = "cordel";
    window.history.replaceState(null, "", "/");
  });

  it("monta o mapa em tela cheia com todos os eventos", async () => {
    renderMap();

    expect(
      await screen.findByRole("region", {
        name: /mapa de eventos culturais/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(countLabel(TOTAL));
  });

  it("expande a aba de camadas ao passar o mouse e fecha com Esc", () => {
    renderMap();

    const drawer = screen.getByRole("complementary", {
      name: /camadas e filtros do mapa/i,
    });

    fireEvent.mouseEnter(drawer);

    expect(drawer).toHaveClass("is-open");
    expect(
      screen.getByRole("button", { name: /camadas e filtros/i }),
    ).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(drawer, { key: "Escape" });

    expect(drawer).not.toHaveClass("is-open");
  });

  it("remove uma categoria do mapa", () => {
    renderMap();

    const categories = screen.getByRole("group", {
      name: /categorias visíveis/i,
    });
    fireEvent.click(within(categories).getByRole("button", { name: "Cinema" }));

    expect(screen.getByRole("status")).toHaveTextContent(
      countLabel(TOTAL - CINEMA),
    );
  });

  it("mostra apenas os eventos salvos", () => {
    renderMap();

    fireEvent.click(
      screen.getByRole("checkbox", {
        name: /apenas salvos na minha agenda/i,
      }),
    );

    expect(screen.getByRole("status")).toHaveTextContent(countLabel(SAVED));
  });

  it("esconde realizados e cancelados quando o toggle é desligado", () => {
    renderMap();

    fireEvent.click(
      screen.getByRole("checkbox", {
        name: /mostrar eventos realizados e cancelados/i,
      }),
    );

    expect(screen.getByRole("status")).toHaveTextContent(countLabel(ACTIVE));
  });

  it("filtra por bairro", () => {
    renderMap();

    const center = INITIAL_EVENTS.filter(
      (event) => event.neighborhood === "Centro Histórico",
    ).length;

    fireEvent.change(screen.getByLabelText(/^Bairro$/), {
      target: { value: "Centro Histórico" },
    });

    expect(screen.getByRole("status")).toHaveTextContent(countLabel(center));
  });

  it("restaura as categorias visíveis a partir da URL", () => {
    const withoutCinema = CATEGORY_ORDER.filter(
      (category) => category !== "cinema",
    ).join(",");
    window.history.replaceState(null, "", `/mapa?categorias=${withoutCinema}`);

    renderMap();

    expect(screen.getByRole("status")).toHaveTextContent(
      countLabel(TOTAL - CINEMA),
    );
  });

  it("grava as categorias visíveis na query string", () => {
    renderMap();

    const categories = screen.getByRole("group", {
      name: /categorias visíveis/i,
    });
    fireEvent.click(within(categories).getByRole("button", { name: "Cinema" }));

    expect(window.location.search).toContain("categorias=");
  });

  it("restaura todos os eventos ao limpar os filtros", () => {
    renderMap();

    fireEvent.click(
      screen.getByRole("checkbox", {
        name: /apenas salvos na minha agenda/i,
      }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /centralizar ilha/i }),
    );

    expect(screen.getByRole("status")).toHaveTextContent(countLabel(TOTAL));
    expect(
      screen.getByRole("checkbox", {
        name: /apenas salvos na minha agenda/i,
      }),
    ).not.toBeChecked();
  });

  it("troca o estilo do mapa", async () => {
    renderMap();

    const map = await screen.findByRole("region", {
      name: /mapa de eventos culturais/i,
    });

    fireEvent.click(
      within(screen.getByRole("group", { name: /estilo do mapa/i })).getByRole(
        "button",
        { name: "Noturno" },
      ),
    );

    await waitFor(() => expect(map).toHaveAttribute("data-theme", "dark"));
  });

  it("abre o card de preview ao selecionar um pino", async () => {
    const { onToggleFavorite } = renderMap();

    await screen.findByRole("region", {
      name: /mapa de eventos culturais/i,
    });

    await waitFor(() => {
      expect(document.querySelector(".event-marker")).not.toBeNull();
    });

    fireEvent.click(document.querySelector(".event-marker") as HTMLElement);

    const preview = await screen.findByRole("article", {
      name: /prévia do evento/i,
    });
    expect(preview).toBeInTheDocument();

    fireEvent.click(
      within(preview).getByRole("button", {
        name: /salvo|salvar na agenda/i,
      }),
    );
    expect(onToggleFavorite).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: "Escape" });

    expect(
      screen.queryByRole("article", { name: /prévia do evento/i }),
    ).not.toBeInTheDocument();
  });

  it("usa Perto de mim e mostra a distância no card", async () => {
    const getCurrentPosition = vi.fn(
      (success: PositionCallback) =>
        success({
          coords: {
            latitude: -2.5297,
            longitude: -44.3028,
          } as GeolocationCoordinates,
        } as GeolocationPosition),
    );

    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition },
    });

    renderMap();

    await screen.findByRole("region", {
      name: /mapa de eventos culturais/i,
    });

    fireEvent.click(
      document.querySelector(".map-page__locate") as HTMLButtonElement,
    );

    expect(getCurrentPosition).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(document.querySelector(".user-location-marker")).not.toBeNull();
    });

    fireEvent.click(document.querySelector(".event-marker") as HTMLElement);

    const preview = await screen.findByRole("article", {
      name: /prévia do evento/i,
    });

    expect(within(preview).getByText(/de você/i)).toBeInTheDocument();
  });

  it("oferece a volta para o feed", () => {
    renderMap();

    expect(
      screen.getByRole("link", { name: /voltar ao feed/i }),
    ).toHaveAttribute("href", "/feed");
  });
});
