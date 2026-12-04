import { describe, expect, it } from "vitest";

import { INITIAL_EVENTS, SAO_LUIS_NEIGHBORHOODS, neighborhoodOptions } from "./mockEvents";
import { eventPhoto } from "../lib/eventMedia";
import { normalizeCategory } from "../lib/map";
import type { EventCategory } from "../types/event";

const ISLAND_BOUNDS = {
  minLat: -2.68,
  maxLat: -2.4,
  minLng: -44.42,
  maxLng: -44.05,
};

const CATEGORIES: EventCategory[] = [
  "bumba",
  "musica",
  "teatro",
  "gastronomia",
  "museu",
  "tambor",
  "samba",
  "orla",
  "feirinha",
  "cinema",
];

describe("semente de eventos", () => {
  it("tem entre 38 e 40 eventos, sem ids repetidos", () => {
    expect(INITIAL_EVENTS.length).toBeGreaterThanOrEqual(38);
    expect(INITIAL_EVENTS.length).toBeLessThanOrEqual(40);

    const ids = new Set(INITIAL_EVENTS.map((event) => event.id));
    expect(ids.size).toBe(INITIAL_EVENTS.length);
  });

  it("cobre todas as categorias culturais", () => {
    const used = new Set(
      INITIAL_EVENTS.map((event) => normalizeCategory(event.category)),
    );

    CATEGORIES.forEach((category) => {
      expect(used).toContain(category);
    });
  });

  it("mantém coordenadas válidas dentro da ilha", () => {
    INITIAL_EVENTS.forEach((event) => {
      expect(Number.isFinite(event.latitude)).toBe(true);
      expect(Number.isFinite(event.longitude)).toBe(true);
      expect(event.latitude).toBeGreaterThan(ISLAND_BOUNDS.minLat);
      expect(event.latitude).toBeLessThan(ISLAND_BOUNDS.maxLat);
      expect(event.longitude).toBeGreaterThan(ISLAND_BOUNDS.minLng);
      expect(event.longitude).toBeLessThan(ISLAND_BOUNDS.maxLng);
    });
  });

  it("usa datas ISO válidas", () => {
    INITIAL_EVENTS.forEach((event) => {
      expect(event.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(new Date(`${event.date}T12:00:00`).getTime())).toBe(
        false,
      );
    });
  });

  it("descentraliza a agenda para além do Centro Histórico", () => {
    const center = INITIAL_EVENTS.filter(
      (event) => event.neighborhood === "Centro Histórico",
    ).length;

    expect(center).toBeLessThan(INITIAL_EVENTS.length / 3);
    expect(new Set(INITIAL_EVENTS.map((event) => event.neighborhood)).size).toBe(
      SAO_LUIS_NEIGHBORHOODS.length,
    );
  });

  it("inclui os polos obrigatórios da ilha", () => {
    const neighborhoods = new Set(
      INITIAL_EVENTS.map((event) => event.neighborhood),
    );

    [
      "Calhau",
      "Olho d'Água",
      "Ponta do Farol",
      "Araçagy",
      "Jardim Renascença",
      "Lagoa da Jansen",
      "São Francisco",
      "Ponta do São Francisco",
      "Vinhais",
      "Cohama",
      "Turu",
      "Cohatrac",
      "Madre Deus",
      "Liberdade",
      "Itaqui-Bacanga",
      "Raposa",
    ].forEach((neighborhood) => {
      expect(neighborhoods).toContain(neighborhood);
    });
  });

  it("mantém um ou dois eventos realizados com avaliações coerentes", () => {
    const done = INITIAL_EVENTS.filter((event) => event.status === "REALIZADO");

    expect(done.length).toBeGreaterThanOrEqual(1);
    expect(done.length).toBeLessThanOrEqual(2);

    done.forEach((event) => {
      expect(event.reviews.length).toBeGreaterThan(0);
      event.reviews.forEach((review) => {
        expect(review.rating).toBeGreaterThanOrEqual(1);
        expect(review.rating).toBeLessThanOrEqual(5);
        expect(review.comment.length).toBeGreaterThan(10);
      });
    });
  });

  it("não repete a mesma foto em eventos da mesma data ou do mesmo bairro", () => {
    const byDate = new Map<string, string>();
    const byNeighborhood = new Map<string, string>();

    INITIAL_EVENTS.forEach((event) => {
      const photo = eventPhoto(event);

      const sameDate = byDate.get(`${event.date}:${photo.id}`);
      expect(sameDate).toBeUndefined();
      byDate.set(`${event.date}:${photo.id}`, event.id);

      const sameNeighborhood = byNeighborhood.get(
        `${event.neighborhood}:${photo.id}`,
      );
      expect(sameNeighborhood).toBeUndefined();
      byNeighborhood.set(`${event.neighborhood}:${photo.id}`, event.id);
    });
  });
});

describe("neighborhoodOptions", () => {
  it("lista o registro canônico em ordem alfabética", () => {
    const options = neighborhoodOptions([]);
    expect(options).toHaveLength(SAO_LUIS_NEIGHBORHOODS.length);
    expect([...options].sort((a, b) => a.localeCompare(b, "pt-BR"))).toEqual(
      options,
    );
  });

  it("inclui automaticamente um bairro novo vindo de evento publicado", () => {
    const options = neighborhoodOptions([
      { neighborhood: "Cidade Operária" },
      { neighborhood: "Calhau" },
    ]);

    expect(options).toContain("Cidade Operária");
    expect(options.filter((item) => item === "Calhau")).toHaveLength(1);
  });
});
