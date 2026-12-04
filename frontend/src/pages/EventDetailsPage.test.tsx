import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { INITIAL_EVENTS } from "../data/mockEvents";
import { INITIAL_USER_PROFILE } from "../data/mockUser";
import { ThemeProvider } from "../theme/ThemeContext";
import type { CulturalEvent } from "../types/event";
import EventDetailsPage from "./EventDetailsPage";

const REALIZED_EVENT = INITIAL_EVENTS.find(
  (event) => event.id === "gastronomia-2",
) as CulturalEvent;
const ACTIVE_EVENT = INITIAL_EVENTS.find(
  (event) => event.id === "musica-1",
) as CulturalEvent;

function renderEvent(
  event: CulturalEvent,
  overrides: Partial<{
    isAuthenticated: boolean;
    currentUserId: string | null;
  }> = {},
) {
  const onToggleFavorite = vi.fn();
  const onAddReview = vi.fn();
  const onReport = vi.fn();

  render(
    <ThemeProvider>
      <EventDetailsPage
        event={event}
        isAuthenticated={overrides.isAuthenticated ?? false}
        currentUserId={overrides.currentUserId ?? null}
        onToggleFavorite={onToggleFavorite}
        onAddReview={onAddReview}
        onReport={onReport}
      />
    </ThemeProvider>,
  );

  return { onToggleFavorite, onAddReview, onReport };
}

describe("EventDetailsPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = "cordel";

    // jsdom não implementa o modal nativo do <dialog>.
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute("open");
    };
  });

  it("compõe o cabeçalho, os fatos e a barra de ações", () => {
    renderEvent(ACTIVE_EVENT);

    expect(
      screen.getByRole("heading", { level: 1, name: ACTIVE_EVENT.title }),
    ).toBeInTheDocument();
    expect(screen.getByText("Organizador Responsável")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /tenho interesse|salvo na minha agenda/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /denunciar conteúdo/i }),
    ).toBeInTheDocument();
  });

  it("avisa quando o evento foi cancelado", () => {
    const cancelled: CulturalEvent = {
      ...ACTIVE_EVENT,
      status: "CANCELADO",
    };

    renderEvent(cancelled);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByText(/evento cancelado pelo organizador/i),
    ).toBeInTheDocument();
  });

  it("dispara o favorito ao salvar na agenda", () => {
    const { onToggleFavorite } = renderEvent({
      ...ACTIVE_EVENT,
      isFavorite: false,
    });

    fireEvent.click(
      screen.getByRole("button", { name: /tenho interesse/i }),
    );

    expect(onToggleFavorite).toHaveBeenCalledWith(ACTIVE_EVENT.id);
  });

  it("abre a denúncia e fecha pelo backdrop", () => {
    renderEvent(ACTIVE_EVENT);

    fireEvent.click(
      screen.getByRole("button", { name: /denunciar conteúdo/i }),
    );

    const dialog = document.querySelector("dialog");
    expect(dialog?.open).toBe(true);

    fireEvent.click(dialog as HTMLDialogElement);

    expect(dialog?.open).toBe(false);
  });

  it("libera avaliações apenas em eventos realizados", () => {
    renderEvent(ACTIVE_EVENT, {
      isAuthenticated: true,
      currentUserId: INITIAL_USER_PROFILE.id,
    });

    expect(
      screen.getByText(/avaliações abrem após a realização do evento/i),
    ).toBeInTheDocument();
  });

  it("bloqueia o formulário depois da primeira avaliação do usuário", () => {
    const reviewed: CulturalEvent = {
      ...REALIZED_EVENT,
      reviews: [
        {
          id: "review-test",
          author: INITIAL_USER_PROFILE.name,
          authorId: INITIAL_USER_PROFILE.id,
          rating: 5,
          comment: "Excelente.",
          createdAt: "2026-11-09",
        },
      ],
    };

    renderEvent(reviewed, {
      isAuthenticated: true,
      currentUserId: INITIAL_USER_PROFILE.id,
    });

    expect(
      screen.getByText(/você já avaliou este evento/i),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /publicar avaliação/i }),
    ).not.toBeInTheDocument();
  });

  it("registra uma avaliação em evento realizado", () => {
    const reviewed = {
      ...REALIZED_EVENT,
      reviews: [],
    };
    const { onAddReview } = renderEvent(reviewed, {
      isAuthenticated: true,
      currentUserId: INITIAL_USER_PROFILE.id,
    });

    fireEvent.change(screen.getByLabelText(/comentário sobre a experiência/i), {
      target: { value: "Estrutura impecável." },
    });
    fireEvent.click(screen.getByRole("button", { name: /publicar avaliação/i }));

    expect(onAddReview).toHaveBeenCalledWith(
      REALIZED_EVENT.id,
      5,
      "Estrutura impecável.",
    );
  });
});
