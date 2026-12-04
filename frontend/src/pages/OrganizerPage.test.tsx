import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { INITIAL_EVENTS } from "../data/mockEvents";
import { INITIAL_USER_PROFILE } from "../data/mockUser";
import { neighborhoodCenters } from "../lib/geo";
import { ThemeProvider } from "../theme/ThemeContext";
import OrganizerPage from "./OrganizerPage";

function renderOrganizer() {
  const onPublishEvent = vi.fn();

  render(
    <ThemeProvider>
      <OrganizerPage
        events={INITIAL_EVENTS}
        organizerId={INITIAL_USER_PROFILE.organizerId}
        organizerName={INITIAL_USER_PROFILE.name}
        onCancelEvent={vi.fn()}
        onPublishEvent={onPublishEvent}
      />
    </ThemeProvider>,
  );

  return { onPublishEvent };
}

describe("OrganizerPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = "cordel";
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
