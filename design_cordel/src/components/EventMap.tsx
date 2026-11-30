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
import { createEventIcon, eventLabel } from "../lib/markers";
import type { MapEvent, MapTheme } from "../types/event";

interface EventMapProps {
  events?: MapEvent[];
  theme?: MapTheme;
  center?: [number, number];
  zoom?: number;
  /** Pino destacado quando o card correspondente está em hover/foco. */
  activeEventId?: string | null;
}

export function EventMap({
  events = [],
  theme,
  center = DEFAULT_CENTER,
  zoom = DEFAULT_ZOOM,
  activeEventId = null,
}: EventMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markersByIdRef = useRef<Map<string, L.Marker>>(new Map());
  const seenIdsRef = useRef<Set<string>>(new Set());
  const lastSignatureRef = useRef<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) {
      return;
    }

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const map = L.map(container, {
      center,
      zoom,
      zoomControl: true,
      zoomAnimation: !prefersReducedMotion,
      fadeAnimation: !prefersReducedMotion,
      markerZoomAnimation: !prefersReducedMotion,
    });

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
      observer?.disconnect();
      window.removeEventListener("resize", invalidate);
      window.removeEventListener("orientationchange", invalidate);
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
      markersByIdRef.current.clear();
      lastSignatureRef.current = null;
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

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    tileLayerRef.current = L.tileLayer(config.url, {
      attribution: config.attribution,
      maxZoom: 19,
    }).addTo(map);

    map.getContainer().dataset.theme = resolveTheme(theme);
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
