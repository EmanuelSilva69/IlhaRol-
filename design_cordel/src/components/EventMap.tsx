import L from "leaflet";
import { useEffect, useRef } from "react";

import "leaflet/dist/leaflet.css";
import "./EventMap.css";

import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  resolveTheme,
  tileConfigFor,
} from "../lib/map";
import type { Coordinates } from "../lib/geo";
import { createEventIcon, eventLabel } from "../lib/markers";
import type { MapEvent, MapTheme } from "../types/event";

interface EventMapProps {
  events?: MapEvent[];
  theme?: MapTheme;
  center?: [number, number];
  zoom?: number;
  /** Pino destacado quando o card correspondente está em hover/foco. */
  activeEventId?: string | null;
  /** Clique no pino: o feed usa para abrir a ficha do evento. */
  onSelectEvent?: (eventId: string) => void;
  /** Clique no fundo do mapa (fora dos pinos). */
  onMapClick?: () => void;
  /** Canto dos controles de zoom. */
  zoomControlPosition?: "topleft" | "topright" | "bottomleft" | "bottomright";
  /** Incremento pede um enquadramento dos eventos visíveis. */
  fitSignal?: number;
  /** Posição do usuário obtida pelo GPS, marcada com um alvo próprio. */
  userLocation?: Coordinates | null;
}

export function EventMap({
  events = [],
  theme,
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  activeEventId = null,
  onSelectEvent,
  onMapClick,
  zoomControlPosition = "topleft",
  fitSignal = 0,
  userLocation = null,
}: EventMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const userMarkerRef = useRef<L.Marker | null>(null);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const lastSignatureRef = useRef<string | null>(null);
  const lastThemeRef = useRef<MapTheme | null>(null);
  const themeTimerRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);
  const onSelectRef = useRef(onSelectEvent);
  const onMapClickRef = useRef(onMapClick);
  const eventsRef = useRef(events);

  onSelectRef.current = onSelectEvent;
  onMapClickRef.current = onMapClick;
  eventsRef.current = events;

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) {
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    reducedMotionRef.current = prefersReducedMotion;

    const map = L.map(container, {
      center,
      zoom,
      zoomControl: false,
      zoomAnimation: !prefersReducedMotion,
      fadeAnimation: !prefersReducedMotion,
      markerZoomAnimation: !prefersReducedMotion,
    });

    L.control.zoom({ position: zoomControlPosition }).addTo(map);

    map.on("click", () => onMapClickRef.current?.());

    mapRef.current = map;
    markersLayerRef.current = L.layerGroup().addTo(map);

    // O Leaflet mede o container uma única vez. Quando o layout assenta depois
    // (fontes, coluna do grid, barra de endereço do mobile, rotação de tela),
    // os ladrilhos ficam cortados até alguém chamar invalidateSize. Observamos
    // o container para remedir sempre que o tamanho real mudar.
    let frame = 0;
    const invalidate = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        mapRef.current?.invalidateSize({ animate: false });
      });
    };

    invalidate();
    map.whenReady(invalidate);
    const settleTimer = window.setTimeout(invalidate, 450);

    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(invalidate);
    observer?.observe(container);

    window.addEventListener("resize", invalidate);
    window.addEventListener("orientationchange", invalidate);

    return () => {
      window.clearTimeout(settleTimer);
      window.cancelAnimationFrame(frame);
      if (themeTimerRef.current) {
        window.clearTimeout(themeTimerRef.current);
      }
      observer?.disconnect();
      window.removeEventListener("resize", invalidate);
      window.removeEventListener("orientationchange", invalidate);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      markersByIdRef.current.clear();
      lastSignatureRef.current = null;
      lastThemeRef.current = null;
      seenIdsRef.current = new Set();
    };
    // O mapa é criado uma única vez; mudanças de centro/zoom não recriam a instância.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    const config = tileConfigFor(theme);
    const nextTheme = resolveTheme(theme);
    const isSwitch =
      lastThemeRef.current !== null && lastThemeRef.current !== nextTheme;
    const container = map.getContainer();

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    tileLayerRef.current = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: 19,
    }).addTo(map);

    container.dataset.theme = nextTheme;
    lastThemeRef.current = nextTheme;

    // Transição de estilo: o pane de ladrilhos entra com opacity 0.4 -> 1.
    // Só acontece na troca, não na primeira pintura.
    if (isSwitch) {
      container.classList.remove("is-theme-switching");
      // Força o reinício da animação sem depender de reflow medido.
      void container.offsetWidth;
      container.classList.add("is-theme-switching");
      if (themeTimerRef.current) {
        window.clearTimeout(themeTimerRef.current);
      }
      themeTimerRef.current = window.setTimeout(() => {
        container.classList.remove("is-theme-switching");
      }, 320);
    }
  }, [theme]);

  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) {
      return;
    }

    // Assinatura do que é visível: evita reconstruir a camada (e repetir a
    // animação de queda) quando nada que apareça no mapa mudou.
    const signature = events
      .map(
        (event) =>
          `${event.id}:${event.title}:${event.category}:${event.latitude}:${event.longitude}`,
      )
      .join("|");

    if (lastSignatureRef.current === signature) {
      return;
    }
    lastSignatureRef.current = signature;

    layer.clearLayers();
    markersByIdRef.current.clear();

    events.forEach((event, index) => {
      if (!Number.isFinite(event.latitude) || !Number.isFinite(event.longitude)) {
        return;
      }

      // Só anima a "queda" do pino na primeira vez que o evento aparece.
      const isNew = !seenIdsRef.current.has(event.id);
      seenIdsRef.current.add(event.id);

      const marker = L.marker([event.latitude, event.longitude], {
        icon: createEventIcon(event, index, isNew),
        keyboard: true,
        title: eventLabel(event),
      }).addTo(layer);

      marker.on("click", () => onSelectRef.current?.(event.id));

      markersByIdRef.current.set(event.id, marker);
    });
  }, [events]);

  useEffect(() => {
    markersByIdRef.current.forEach((marker, id) => {
      const isActive = id === activeEventId;
      marker.setZIndexOffset(isActive ? 1000 : 0);
      const element = marker.getElement();
      if (element) {
        element.classList.toggle("is-highlighted", isActive);
      }
    });
  }, [activeEventId, events]);

  // Câmera suave: só se move quando o pino ativo está fora da área visível,
  // para o hover no card não sequestrar a navegação de quem está explorando.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activeEventId) {
      return;
    }

    // No mobile o mapa fica fora de tela na aba "Lista". Com largura zero o
    // Leaflet projeta NaN e o flyTo estoura, então só movemos com dimensão.
    const size = map.getSize();
    if (!size || size.x < 40 || size.y < 40) {
      return;
    }

    const marker = markersByIdRef.current.get(activeEventId);
    if (!marker) {
      return;
    }

    const position = marker.getLatLng();
    if (!Number.isFinite(position.lat) || !Number.isFinite(position.lng)) {
      return;
    }

    const bounds = map.getBounds();

    if (bounds.pad(-0.08).contains(position)) {
      return;
    }

    try {
      if (reducedMotionRef.current) {
        map.panTo(position, { animate: false });
        return;
      }

      map.flyTo(position, map.getZoom(), {
        duration: 0.65,
        easeLinearity: 0.25,
      });
    } catch {
      // Layout em transição: a próxima interação reposiciona o mapa.
    }
  }, [activeEventId]);

  // Enquadramento explícito: usado pelo botão "Centralizar Ilha" do mapa.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !fitSignal) {
      return;
    }

    const size = map.getSize();
    if (!size || size.x < 40 || size.y < 40) {
      return;
    }

    const points = eventsRef.current
      .filter(
        (event) =>
          Number.isFinite(event.latitude) && Number.isFinite(event.longitude),
      )
      .map((event) => L.latLng(event.latitude, event.longitude));

    if (points.length === 0) {
      map.setView(DEFAULT_CENTER, DEFAULT_ZOOM, { animate: false });
      return;
    }

    const bounds = L.latLngBounds(points);
    const options = { padding: [48, 48] as [number, number], maxZoom: 15 };

    try {
      if (reducedMotionRef.current) {
        map.fitBounds(bounds, { ...options, animate: false });
        return;
      }

      map.flyToBounds(bounds, {
        ...options,
        duration: 0.85,
        easeLinearity: 0.25,
      });
    } catch {
      // Layout em transição: o próximo gesto reposiciona o mapa.
    }
  }, [fitSignal]);

  // Alvo da posição do usuário: fora da camada de eventos, sem clique.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) {
      return;
    }

    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
      userMarkerRef.current = null;
    }

    if (
      !userLocation ||
      !Number.isFinite(userLocation.lat) ||
      !Number.isFinite(userLocation.lng)
    ) {
      return;
    }

    const icon = L.divIcon({
      className: "user-location-marker",
      html: '<span class="user-location-marker__dot"></span>',
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    userMarkerRef.current = L.marker(
      [userLocation.lat, userLocation.lng],
      {
        icon,
        keyboard: false,
        interactive: false,
        zIndexOffset: 2000,
      },
    ).addTo(map);

    const target: [number, number] = [userLocation.lat, userLocation.lng];

    try {
      if (reducedMotionRef.current) {
        map.panTo(target, { animate: false });
        return;
      }

      map.flyTo(target, Math.max(map.getZoom(), 14), {
        duration: 0.8,
        easeLinearity: 0.25,
      });
    } catch {
      // Layout em transição: o marcador já está posicionado.
    }
  }, [userLocation?.lat, userLocation?.lng]);

  return (
    <div
      ref={containerRef}
      className="event-map"
      role="region"
      aria-label="Mapa de eventos culturais em São Luís"
    />
  );
}

export default EventMap;
