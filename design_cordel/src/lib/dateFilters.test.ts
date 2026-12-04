import { afterEach, describe, expect, it, vi } from "vitest";

import { matchesPeriod, weekendWindow, weekendWindowLabel } from "./dateFilters";

function freeze(isoDate: string) {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(`${isoDate}T12:00:00`));
}

afterEach(() => {
  vi.useRealTimers();
});

describe("weekendWindow", () => {
  it("de uma quinta aponta para o sábado e o domingo seguintes", () => {
    freeze("2026-12-03"); // quinta
    expect(weekendWindow()).toEqual({
      saturday: "2026-12-05",
      sunday: "2026-12-06",
    });
  });

  it("de um sábado aponta para o próprio fim de semana", () => {
    freeze("2026-12-05");
    expect(weekendWindow()).toEqual({
      saturday: "2026-12-05",
      sunday: "2026-12-06",
    });
  });

  it("de um domingo aponta para o fim de semana em curso", () => {
    freeze("2026-12-06");
    expect(weekendWindow()).toEqual({
      saturday: "2026-12-05",
      sunday: "2026-12-06",
    });
  });

  it("atravessa a virada de mês e de ano", () => {
    freeze("2026-12-31"); // quinta
    expect(weekendWindow()).toEqual({
      saturday: "2027-01-02",
      sunday: "2027-01-03",
    });
  });
});

describe("matchesPeriod", () => {
  const event = { date: "2026-12-05", status: "ATIVO" };

  it("aceita tudo no período TODOS", () => {
    expect(matchesPeriod(event, "TODOS")).toBe(true);
  });

  it("filtra o fim de semana corrente por data, não por lista fixa", () => {
    freeze("2026-12-03");
    expect(matchesPeriod(event, "FIM_DE_SEMANA")).toBe(true);
    expect(
      matchesPeriod({ date: "2026-12-13", status: "ATIVO" }, "FIM_DE_SEMANA"),
    ).toBe(false);
    expect(
      matchesPeriod({ date: "2026-12-12", status: "ATIVO" }, "FIM_DE_SEMANA"),
    ).toBe(false);
  });

  it("mostra apenas realizados no filtro de passados", () => {
    expect(matchesPeriod({ date: "2026-11-01", status: "REALIZADO" }, "PASSADOS")).toBe(
      true,
    );
    expect(matchesPeriod(event, "PASSADOS")).toBe(false);
  });

  it("filtra somente o dia de hoje", () => {
    freeze("2026-12-03");

    expect(matchesPeriod({ date: "2026-12-03", status: "ATIVO" }, "HOJE")).toBe(
      true,
    );
    expect(matchesPeriod({ date: "2026-12-04", status: "ATIVO" }, "HOJE")).toBe(
      false,
    );
    expect(matchesPeriod({ date: "2026-12-02", status: "ATIVO" }, "HOJE")).toBe(
      false,
    );
  });

  it("inclui hoje e o sétimo dia na janela de próximos 7 dias", () => {
    freeze("2026-12-03");

    expect(
      matchesPeriod({ date: "2026-12-03", status: "ATIVO" }, "PROXIMOS_7_DIAS"),
    ).toBe(true);
    expect(
      matchesPeriod({ date: "2026-12-10", status: "ATIVO" }, "PROXIMOS_7_DIAS"),
    ).toBe(true);
    expect(
      matchesPeriod({ date: "2026-12-11", status: "ATIVO" }, "PROXIMOS_7_DIAS"),
    ).toBe(false);
    expect(
      matchesPeriod({ date: "2026-12-02", status: "ATIVO" }, "PROXIMOS_7_DIAS"),
    ).toBe(false);
  });
});

describe("weekendWindowLabel", () => {
  it("descreve a janela em pt-BR", () => {
    freeze("2026-12-03");
    expect(weekendWindowLabel()).toBe("Fim de semana · 05/12 a 06/12");
  });
});
