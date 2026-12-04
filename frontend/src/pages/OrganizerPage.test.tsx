import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { INITIAL_EVENTS } from "../data/mockEvents";
import { INITIAL_USER_PROFILE } from "../data/mockUser";
import { neighborhoodCenters } from "../lib/geo";
import { ThemeProvider } from "../theme/ThemeContext";
import OrganizerPage from "./OrganizerPage";

function renderOrganizer(
  organizerId: string = INITIAL_USER_PROFILE.organizerId,
) {
  const onPublishEvent = vi.fn();
  const onCancelEvent = vi.fn();

  render(
    <ThemeProvider>
      <OrganizerPage
        events={INITIAL_EVENTS}
        organizerId={organizerId}
        organizerName={INITIAL_USER_PROFILE.name}
        onCancelEvent={onCancelEvent}
        onPublishEvent={onPublishEvent}
      />
    </ThemeProvider>,
  );

  return { onPublishEvent, onCancelEvent };
}

describe("OrganizerPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = "cordel";
    window.history.replaceState(null, "", "/");

    // jsdom não implementa o modal nativo do <dialog>.
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute("open");
    };
  });

  it("persiste as coordenadas do bairro ao publicar", () => {
    const { onPublishEvent } = renderOrganizer();
    const center = neighborhoodCenters(INITIAL_EVENTS)["Centro Histórico"];

    fireEvent.change(screen.getByLabelText(/título do evento/i), {
      target: { value: "Sarau na Praça" },
    });
    fireEvent.change(screen.getByLabelText(/^descrição$/i), {
      target: { value: "Leituras e música ao vivo." },
    });
    fireEvent.change(screen.getByLabelText(/local \/ endereço/i), {
      target: { value: "Praça Benedito Leite" },
    });
    fireEvent.change(screen.getByLabelText(/^bairro$/i), {
      target: { value: "Centro Histórico" },
    });

    fireEvent.click(screen.getByRole("button", { name: /publicar evento/i }));

    expect(onPublishEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        neighborhood: "Centro Histórico",
        latitude: center.lat,
        longitude: center.lng,
      }),
    );
  });

  it("pede confirmação antes de cancelar uma publicação", () => {
    const { onCancelEvent } = renderOrganizer("org-carlos");

    const cancelButton = screen
      .getAllByRole("button", { name: /^cancelar$/i })
      .find((button) => !button.hasAttribute("disabled"));
    expect(cancelButton).toBeDefined();
    fireEvent.click(cancelButton as HTMLElement);

    expect(onCancelEvent).not.toHaveBeenCalled();
    expect(
      screen.getByRole("heading", { name: /cancelar publicação\?/i }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: /sim, cancelar publicação/i }),
    );

    expect(onCancelEvent).toHaveBeenCalledTimes(1);
  });

  it("valida título, descrição, data e local antes de publicar", () => {
    const { onPublishEvent } = renderOrganizer();

    fireEvent.change(screen.getByLabelText(/título do evento/i), {
      target: { value: "ab" },
    });
    fireEvent.click(screen.getByRole("button", { name: /publicar evento/i }));

    expect(onPublishEvent).not.toHaveBeenCalled();
    expect(screen.getByText(/pelo menos 3 caracteres/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/título do evento/i),
    ).toHaveAttribute("aria-invalid", "true");
    expect(
      screen.getByLabelText(/título do evento/i),
    ).toHaveAttribute("aria-describedby", "event-title-error");
  });

  it("mostra o minimapa e as coordenadas formatadas", () => {
    renderOrganizer();

    expect(
      screen.getByRole("region", {
        name: /seletor de localização do evento/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/^Lat /)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /buscar endereço no mapa/i }),
    ).toBeInTheDocument();
  });
});
