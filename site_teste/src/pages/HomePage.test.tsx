import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { ThemeProvider } from "../theme/ThemeContext";
import HomePage from "./HomePage";

describe("HomePage cordel", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = "cordel";
  });

  it("renderiza os oito blocos da home", () => {
    render(
      <ThemeProvider>
        <HomePage />
      </ThemeProvider>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /ilharolê/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /cinco jeitos de sentir a ilha/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: /mais do que uma agenda/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /seis circuitos/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /construindo a cena local/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /a ilha em movimento/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /o próximo rolê começa agora/i }),
    ).toBeInTheDocument();
  });

  it("mantém os CTAs apontando para rotas reais", () => {
    render(
      <ThemeProvider>
        <HomePage />
      </ThemeProvider>,
    );

    expect(screen.getByRole("link", { name: /explorar a ilha/i })).toHaveAttribute(
      "href",
      "#/feed",
    );
    expect(
      screen.getByRole("link", { name: /enviar meu rolê/i }),
    ).toHaveAttribute("href", "#/organizador");
    expect(
      screen.getByRole("link", { name: /abrir o mapa da ilha/i }),
    ).toHaveAttribute("href", "#/mapa");
    expect(
      screen.getByRole("link", { name: /ver mapa/i }),
    ).toHaveAttribute("href", "#/mapa");
  });
});
