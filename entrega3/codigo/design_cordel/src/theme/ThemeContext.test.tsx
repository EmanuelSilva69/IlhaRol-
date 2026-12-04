import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { SITE_THEMES, ThemeProvider, useSiteTheme } from "./ThemeContext";

function Probe() {
  const { theme, setTheme } = useSiteTheme();

  return (
    <div>
      <span data-testid="tema">{theme}</span>
      <button type="button" onClick={() => setTheme("tinta")}>
        Trocar tema
      </button>
    </div>
  );
}

describe("ThemeContext", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = "cordel";
  });

  afterEach(() => {
    document.documentElement.dataset.theme = "cordel";
  });

  it("oferece apenas os dois modos da xilogravura", () => {
    expect(SITE_THEMES.map((item) => item.id)).toEqual(["cordel", "tinta"]);
  });

  it("aplica o tema no <html> e persiste no localStorage", () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Trocar tema" }));

    expect(screen.getByTestId("tema")).toHaveTextContent("tinta");
    expect(document.documentElement.dataset.theme).toBe("tinta");
    expect(window.localStorage.getItem("ilharole:site-theme")).toBe("tinta");
  });
});
