import L from "leaflet";
import { useEffect, useRef, useState } from "react";

import "leaflet/dist/leaflet.css";
import "./LocationPicker.css";

import type { Coordinates } from "../../lib/geo";
import { resolveTheme, tileConfigFor } from "../../lib/map";
import { useSiteTheme } from "../../theme/ThemeContext";

interface LocationPickerProps {
  latitude: number;
  longitude: number;
  neighborhood: string;
  neighborhoodCenter: Coordinates;
  addressQuery: string;
  onCoordinatesChange: (coordinates: Coordinates) => void;
  onAddressResolved?: (address: string) => void;
}

const SAO_LUIS_VIEWBOX = "-44.42,-2.45,-44.18,-2.63";
const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";

function formatCoordinate(value: number): string {
  return value.toFixed(6).replace(".", ",");
}

/**
 * Minimapa do organizador: clique ou arraste o pino para gravar latitude e
 * longitude exatas. O bairro reposiciona a câmera e a busca no Nominatim é
 * opcional, com falha silenciosa.
 */
export function LocationPicker({
  latitude,
  longitude,
  neighborhood,
  neighborhoodCenter,
  addressQuery,
  onCoordinatesChange,
  onAddressResolved,
}: LocationPickerProps) {
  const { mapTheme } = useSiteTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);
  const onChangeRef = useRef(onCoordinatesChange);
  const onAddressRef = useRef(onAddressResolved);
  const [searchState, setSearchState] = useState<"idle" | "loading" | "empty">(
    "idle",
  );

  onChangeRef.current = onCoordinatesChange;
  onAddressRef.current = onAddressResolved;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) {
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const map = L.map(container, {
      center: [latitude, longitude],
      zoom: 14,
      zoomControl: false,
      scrollWheelZoom: false,
      zoomAnimation: !prefersReducedMotion,
      fadeAnimation: !prefersReducedMotion,
    });

    mapRef.current = map;
    L.control.zoom({ position: "bottomright" }).addTo(map);

    const config = tileConfigFor(mapTheme);
    tileRef.current = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: 19,
    }).addTo(map);
    container.dataset.theme = resolveTheme(mapTheme);

    const marker = L.marker([latitude, longitude], {
      draggable: true,
      keyboard: false,
      title: "Arraste para ajustar o ponto do evento",
    }).addTo(map);
    markerRef.current = marker;

    const publish = (latlng: L.LatLng) => {
      onChangeRef.current({ lat: latlng.lat, lng: latlng.lng });
    };

    marker.on("dragend", () => publish(marker.getLatLng()));
    map.on("click", (event: L.LeafletMouseEvent) => {
      marker.setLatLng(event.latlng);
      publish(event.latlng);
    });

    const invalidate = () => map.invalidateSize({ animate: false });
    invalidate();
    map.whenReady(invalidate);
    const timer = window.setTimeout(invalidate, 300);
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(invalidate);
    observer?.observe(container);

    return () => {
      window.clearTimeout(timer);
      observer?.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      tileRef.current = null;
    };
    // O mapa nasce uma vez; os valores seguintes são aplicados por efeitos.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    const config = tileConfigFor(mapTheme);
    if (tileRef.current) {
      map.removeLayer(tileRef.current);
    }
    tileRef.current = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: 19,
    }).addTo(map);
    map.getContainer().dataset.theme = resolveTheme(mapTheme);
  }, [mapTheme]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker) {
      return;
    }

    const current = marker.getLatLng();
    if (
      Math.abs(current.lat - latitude) > 1e-7 ||
      Math.abs(current.lng - longitude) > 1e-7
    ) {
      marker.setLatLng([latitude, longitude]);
    }
  }, [latitude, longitude]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target: L.LatLngExpression = [
      neighborhoodCenter.lat,
      neighborhoodCenter.lng,
    ];

    if (reduced) {
      map.setView(target, 14, { animate: false });
    } else {
      map.flyTo(target, 14, { duration: 0.65 });
    }
    // Só recentraliza quando o bairro muda, não a cada ajuste fino do pino.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [neighborhood]);

  const handleSearch = async () => {
    const query = [addressQuery, neighborhood, "São Luís", "Maranhão"]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(", ");

    if (!query) {
      setSearchState("empty");
      return;
    }

    setSearchState("loading");

    try {
      const url = `${NOMINATIM_URL}?format=jsonv2&limit=1&countrycodes=br&bounded=1&viewbox=${SAO_LUIS_VIEWBOX}&accept-language=pt-BR&q=${encodeURIComponent(
        query,
      )}`;
      const response = await fetch(url, {
        headers: { Accept: "application/json" },
      });

      if (!response.ok) {
        throw new Error("busca indisponível");
      }

      const results = (await response.json()) as Array<{
        lat: string;
        lon: string;
        display_name?: string;
      }>;

      const first = results[0];
      if (!first) {
        setSearchState("empty");
        return;
      }

      const coordinates: Coordinates = {
        lat: Number(first.lat),
        lng: Number(first.lon),
      };

      if (!Number.isFinite(coordinates.lat) || !Number.isFinite(coordinates.lng)) {
        setSearchState("empty");
        return;
      }

      markerRef.current?.setLatLng([coordinates.lat, coordinates.lng]);
      mapRef.current?.flyTo([coordinates.lat, coordinates.lng], 16, {
        duration: 0.7,
      });
      onChangeRef.current(coordinates);
      if (first.display_name) {
        onAddressRef.current?.(first.display_name);
      }
      setSearchState("idle");
    } catch {
      // Fallback silencioso: o usuário continua podendo ajustar o pino.
      setSearchState("empty");
    }
  };

  return (
    <div className="location-picker">
      <div className="location-picker__head">
        <span>Ponto exato no mapa</span>
        <button
          type="button"
          className="location-picker__search"
          onClick={() => void handleSearch()}
          disabled={searchState === "loading"}
        >
          {searchState === "loading"
            ? "Buscando endereço…"
            : "Buscar endereço no mapa"}
        </button>
      </div>

      <div
        ref={containerRef}
        className="location-picker__map"
        role="region"
        aria-label="Seletor de localização do evento"
      />

      <p className="location-picker__coords">
        Lat {formatCoordinate(latitude)} · Lng {formatCoordinate(longitude)}
      </p>

      {searchState === "empty" && (
        <p className="location-picker__hint" role="status">
          Endereço não encontrado. Clique ou arraste o pino para ajustar.
        </p>
      )}
    </div>
  );
}

export default LocationPicker;
