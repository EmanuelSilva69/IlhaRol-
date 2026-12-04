import { describe, expect, it } from "vitest";

import {
  formatDistance,
  haversineKm,
  neighborhoodCenters,
  type Coordinates,
} from "./geo";

const PONTA_DO_FAROL: Coordinates = { lat: -2.4879, lng: -44.2903 };
const CENTRO: Coordinates = { lat: -2.5297, lng: -44.3028 };

describe("geo", () => {
  it("calcula a distância de Haversine em quilômetros", () => {
    const distance = haversineKm(PONTA_DO_FAROL, CENTRO);

    expect(distance).toBeGreaterThan(4);
    expect(distance).toBeLessThan(6);
    expect(haversineKm(CENTRO, CENTRO)).toBe(0);
  });

  it("formata metros e quilômetros em pt-BR", () => {
    expect(formatDistance(0.85)).toBe("850 m");
    expect(formatDistance(1.84)).toBe("1,8 km");
    expect(formatDistance(Number.NaN)).toBe("distância indisponível");
  });

  it("deriva o centro de cada bairro pela média dos eventos", () => {
    const centers = neighborhoodCenters([
      { neighborhood: "Centro", latitude: -2.52, longitude: -44.3 },
      { neighborhood: "Centro", latitude: -2.54, longitude: -44.32 },
      { neighborhood: "Orla", latitude: -2.48, longitude: -44.28 },
      { neighborhood: "", latitude: -2.4, longitude: -44.2 },
    ]);

    expect(centers.Centro.lat).toBeCloseTo(-2.53);
    expect(centers.Centro.lng).toBeCloseTo(-44.31);
    expect(centers.Orla).toEqual({ lat: -2.48, lng: -44.28 });
    expect(centers[""]).toBeUndefined();
  });
});
