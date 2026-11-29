import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { INITIAL_EVENTS } from "../data/mockEvents";
import { listEvents as apiListEvents } from "../lib/api";
import type { CulturalEvent } from "../types/event";
import FeedPage, { isCurrentWeekend } from "./FeedPage";

vi.mock("../components/EventMap", () => ({
  default: () => <div data-testid="mock-event-map" />,
}));

vi.mock("../lib/api", () => ({
  listEvents: vi.fn(),
}));

function makeEvent(id: string, overrides: Partial<CulturalEvent> = {}): CulturalEvent {
  return {
    ...INITIAL_EVENTS[0],
    id,
    title: `Evento ${id}`,
    ...overrides,
  };
}

describe("FeedPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("exibe skeletons enquanto eventsStatus é loading", () => {
    render(
      <FeedPage
        events={INITIAL_EVENTS}
        eventsStatus="loading"
        onToggleFavorite={vi.fn()}
      />,
    );

    expect(screen.getByLabelText("Carregando eventos")).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });

  it("exibe aviso de modo offline e permite tentar novamente quando eventsStatus é error", () => {
    const onRetry = vi.fn();
    render(
      <FeedPage
        events={INITIAL_EVENTS}
        eventsStatus="error"
        onRetryEvents={onRetry}
        onToggleFavorite={vi.fn()}
      />,
    );

    expect(screen.getByText(/modo offline \/ demonstração/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /tentar novamente/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("consulta a API ao filtrar e pagina com Carregar mais eventos", async () => {
    const pageOne = Array.from({ length: 20 }, (_, i) => makeEvent(`p1-${i}`));
    const pageTwo = [makeEvent("p2-0")];

    vi.mocked(apiListEvents)
      .mockResolvedValueOnce(pageOne)
      .mockResolvedValueOnce(pageTwo);

    render(
      <FeedPage
        events={INITIAL_EVENTS}
        eventsStatus="ready"
        apiToken="jwt-token"
        onToggleFavorite={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(apiListEvents).toHaveBeenCalledWith(
        expect.objectContaining({ limit: 20, offset: 0, token: "jwt-token" }),
      );
    });

    const loadMoreButton = await screen.findByRole("button", {
      name: /carregar mais eventos/i,
    });
    fireEvent.click(loadMoreButton);

    await waitFor(() => {
      expect(apiListEvents).toHaveBeenCalledWith(
        expect.objectContaining({ limit: 20, offset: 20, token: "jwt-token" }),
      );
    });

    expect(await screen.findByText("Evento p2-0")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /carregar mais eventos/i }),
    ).not.toBeInTheDocument();
  });

  it("calcula o fim de semana dinamicamente sem datas fixas", () => {
    // Quarta-feira 2026-11-25 -> fim de semana é 28 (sáb) e 29 (dom)
    const wednesday = new Date(2026, 10, 25, 12, 0, 0);
    expect(isCurrentWeekend("2026-11-28", wednesday)).toBe(true);
    expect(isCurrentWeekend("2026-11-29", wednesday)).toBe(true);
    expect(isCurrentWeekend("2026-11-21", wednesday)).toBe(false);
  });
});
