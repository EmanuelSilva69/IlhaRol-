import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import NotFoundPage from "./NotFoundPage";

describe("NotFoundPage", () => {
  it("exibe o caminho desconhecido e links de retorno", () => {
    render(<NotFoundPage pathname="/rota-inexistente" />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /esse caminho não existe na ilha/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("/rota-inexistente")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /explorar o feed/i }),
    ).toHaveAttribute("href", "/feed");
    expect(
      screen.getByRole("link", { name: /voltar ao início/i }),
    ).toHaveAttribute("href", "/home");
  });
});
