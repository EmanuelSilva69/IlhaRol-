export interface Coordinates {
  lat: number;
  lng: number;
}

export const DEFAULT_COORDINATES: Coordinates = {
  lat: -2.5307,
  lng: -44.3068,
};

const EARTH_RADIUS_KM = 6371;

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

/** Distância em quilômetros pela fórmula de Haversine. */
export function haversineKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const latA = toRadians(a.lat);
  const latB = toRadians(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(latA) * Math.cos(latB) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Texto curto em pt-BR: "850 m" ou "1,8 km". */
export function formatDistance(km: number): string {
  if (!Number.isFinite(km) || km < 0) {
    return "distância indisponível";
  }

  if (km < 1) {
    return `${Math.max(10, Math.round((km * 1000) / 10) * 10)} m`;
  }

  return `${km.toFixed(1).replace(".", ",")} km`;
}

/** Centro médio dos eventos de cada bairro, usado como referência no mapa. */
export function neighborhoodCenters(
  events: ReadonlyArray<{
    neighborhood: string;
    latitude: number;
    longitude: number;
  }>,
): Record<string, Coordinates> {
  const sums = new Map<
    string,
    { lat: number; lng: number; count: number }
  >();

  for (const event of events) {
    if (
      !event.neighborhood ||
      !Number.isFinite(event.latitude) ||
      !Number.isFinite(event.longitude)
    ) {
      continue;
    }

    const current = sums.get(event.neighborhood) ?? {
      lat: 0,
      lng: 0,
      count: 0,
    };
    current.lat += event.latitude;
    current.lng += event.longitude;
    current.count += 1;
    sums.set(event.neighborhood, current);
  }

  const centers: Record<string, Coordinates> = {};

  for (const [neighborhood, sum] of sums) {
    centers[neighborhood] = {
      lat: sum.lat / sum.count,
      lng: sum.lng / sum.count,
    };
  }

  return centers;
}
