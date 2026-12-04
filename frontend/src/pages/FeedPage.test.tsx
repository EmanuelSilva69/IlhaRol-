import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { INITIAL_EVENTS } from "../data/mockEvents";
import { normalizeCategory } from "../lib/map";
import { ThemeProvider } from "../theme/ThemeContext";
import FeedPage from "./FeedPage";

const CINEMA_EVENTS = INITIAL_EVENTS.filter(
  (event) => normalizeCategory(event.category) === "cinema",
);
const FIRST_UNSAVED = INITIAL_EVENTS.find((event) => !event.isFavorite);

function renderFeed(onToggleFavorite = vi.fn()) {
  render(
    <ThemeProvider>
      <FeedPage events={INITIAL_EVENTS} onToggleFavorite={onToggleFavorite} />
    </ThemeProvider>,
  );

  return { onToggleFavorite };
}

describe("FeedPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = "cordel";
    window.history.replaceState(null, "", "/");
  });

  it("lista os 40 eventos da semente", () => {
    renderFeed();

    expect(
      screen.getByRole("heading", { level: 1, name: /rolês da ilha/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(INITIAL_EVENTS.length);
    expect(
      screen.getByRole("heading", { name: `${INITIAL_EVENTS.length} eventos` }),
    ).toBeInTheDocument();
  });

  it("oferece os bairros novos no seletor de bairro", () => {
    renderFeed();

    const select = screen.getByLabelText(/bairro de são luís/i);

    ["Liberdade", "Itaqui-Bacanga", "Araçagy", "Raposa", "Cohatrac"].forEach(
      (bairro) => {
        expect(
          within(select).getByRole("option", { name: bairro }),
        ).toBeInTheDocument();
      },
    );
  });

  it("filtra por bairro e por categoria dos novos polos", () => {
    renderFeed();
    const neighborhood = screen.getByLabelText(/bairro de são luís/i);

    fireEvent.change(neighborhood, { target: { value: "Liberdade" } });

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", { name: /boi da floresta no terreiro da liberdade/i }),
    ).toBeInTheDocument();

    fireEvent.change(neighborhood, { target: { value: "TODOS" } });
    fireEvent.click(screen.getByRole("button", { name: "Cinema" }));

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(CINEMA_EVENTS.length);
    cards.forEach((card) => {
      expect(within(card).getByText("Cinema")).toBeInTheDocument();
    });
  });

  it("restaura os filtros a partir da URL", () => {
    window.history.replaceState(null, "", "/feed?bairro=Liberdade");

    renderFeed();

    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(
      screen.getByRole("heading", {
        name: /boi da floresta no terreiro da liberdade/i,
      }),
    ).toBeInTheDocument();
  });

  it("grava os filtros na query string para compartilhar", () => {
    renderFeed();

    fireEvent.change(screen.getByLabelText(/bairro de são luís/i), {
      target: { value: "Liberdade" },
    });

    expect(window.location.search).toContain("bairro=Liberdade");
  });

  it("mostra apenas os eventos marcados como realizados", () => {
    renderFeed();

    fireEvent.change(screen.getAllByLabelText(/^período$/i)[0], {
      target: { value: "PASSADOS" },
    });

    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(2);
    expect(within(cards[0]).getByText("Realizado")).toBeInTheDocument();
  });

  it("salva um evento da lista", () => {
    const onToggleFavorite = vi.fn();
    renderFeed(onToggleFavorite);

    fireEvent.click(screen.getAllByRole("button", { name: "Salvar" })[0]);

    expect(onToggleFavorite).toHaveBeenCalledTimes(1);
    expect(onToggleFavorite).toHaveBeenCalledWith(FIRST_UNSAVED?.id);
  });
});
