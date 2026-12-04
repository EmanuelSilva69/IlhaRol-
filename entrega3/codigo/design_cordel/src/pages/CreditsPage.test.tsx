import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PHOTO_CREDITS } from "../data/photoCredits";
import CreditsPage from "./CreditsPage";

describe("CreditsPage", () => {
  it("lista todos os créditos e seus links de origem", () => {
    render(<CreditsPage />);

    expect(screen.getAllByRole("listitem")).toHaveLength(PHOTO_CREDITS.length);
    expect(
      screen.getAllByRole("link", { name: /original/i }).length,
    ).toBe(PHOTO_CREDITS.length);
    expect(
      screen.getByRole("heading", { level: 1, name: /fotos da ilha/i }),
    ).toBeInTheDocument();
  });
});
