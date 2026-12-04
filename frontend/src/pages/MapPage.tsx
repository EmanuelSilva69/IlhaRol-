import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import Toast from "../components/Toast";
import Photo from "../components/editorial/Photo";
import ScrambleMeta from "../components/typography/ScrambleMeta";
import { MapControlDrawer } from "../components/map/MapControlDrawer";
import { neighborhoodOptions } from "../data/mockEvents";
import { categoryLabel, CATEGORY_ORDER } from "../lib/categories";
import { matchesPeriod, type EventPeriod } from "../lib/dateFilters";
import { eventPhoto } from "../lib/eventMedia";
import {
  formatDistance,
  haversineKm,
  type Coordinates,
} from "../lib/geo";
import { normalizeCategory } from "../lib/map";
import { readMapFilters, writeMapFilters } from "../lib/urlFilters";
import { usePulse } from "../lib/usePulse";
import { useSiteTheme } from "../theme/ThemeContext";
import type {
  CulturalEvent,
  EventCategory,
  EventStatus,
  MapTheme,
} from "../types/event";

const EventMap = lazy(() => import("../components/EventMap"));

const STATUS_OPTIONS: Array<{ value: EventStatus; label: string }> = [
  { value: "ATIVO", label: "Ativo" },
  { value: "REALIZADO", label: "Realizado" },
  { value: "CANCELADO", label: "Cancelado" },
];

const STATUS_MODIFIER: Record<EventStatus, string> = {
  ATIVO: "is-open",
  REALIZADO: "is-done",
  CANCELADO: "is-cancelled",
};

const MONTHS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

function prettyDate(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return `${String(date.getDate()).padStart(2, "0")} ${MONTHS[date.getMonth()]}`;
}

function statusLabel(status: EventStatus): string {
  return STATUS_OPTIONS.find((option) => option.value === status)?.label ?? status;
}

interface MapPageProps {
  events: CulturalEvent[];
  onToggleFavorite: (eventId: string) => void;
}

/**
 * Mapa em tela cheia: o Leaflet ocupa a área útil, o painel de camadas fica
 * recolhido à esquerda e o pino selecionado abre um card editorial sem sair
 * da rota. Os filtros permanecem ao fechar o card.
 */
export function MapPage({ events, onToggleFavorite }: MapPageProps) {
  const { mapTheme: siteMapTheme } = useSiteTheme();
  const { pulseId, pulse } = usePulse();

  const neighborhoods = useMemo(() => neighborhoodOptions(events), [events]);
  const [initialFilters] = useState(readMapFilters);

  const [mapTheme, setMapTheme] = useState<MapTheme>(siteMapTheme);
  const [themeTouched, setThemeTouched] = useState(false);
  const [query, setQuery] = useState(initialFilters.query);
  const [selectedCategories, setSelectedCategories] = useState<
    Set<EventCategory>
  >(() =>
    initialFilters.categories === null
      ? new Set(CATEGORY_ORDER)
      : new Set(initialFilters.categories),
  );
  const [neighborhood, setNeighborhood] = useState(() =>
    initialFilters.neighborhood === "TODOS" ||
    neighborhoods.includes(initialFilters.neighborhood)
      ? initialFilters.neighborhood
      : "TODOS",
  );
  const [period, setPeriod] = useState<EventPeriod>(initialFilters.period);
  const [onlyFavorites, setOnlyFavorites] = useState(
    initialFilters.onlyFavorites,
  );
  const [showPast, setShowPast] = useState(initialFilters.showPast);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fitSignal, setFitSignal] = useState(0);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  // A skin do site define o primeiro basemap, mas a escolha manual prevalece.
  useEffect(() => {
    if (!themeTouched) {
      setMapTheme(siteMapTheme);
    }
  }, [siteMapTheme, themeTouched]);

  useEffect(() => {
    writeMapFilters({
      query,
      categories: selectedCategories.size === CATEGORY_ORDER.length &&
        CATEGORY_ORDER.every((value) => selectedCategories.has(value))
        ? null
        : [...selectedCategories],
      neighborhood,
      period,
      onlyFavorites,
      showPast,
    });
  }, [
    query,
    selectedCategories,
    neighborhood,
    period,
    onlyFavorites,
    showPast,
  ]);

  const filteredEvents = useMemo(() => {
    const term = query.trim().toLowerCase();

    return events.filter((event) => {
      const category = normalizeCategory(event.category);
      const matchesCategory =
        category !== null && selectedCategories.has(category);
      const matchesNeighborhood =
        neighborhood === "TODOS" || event.neighborhood === neighborhood;
      const matchesQuery =
        !term ||
        `${event.title} ${event.neighborhood} ${event.location} ${event.organizer}`
          .toLowerCase()
          .includes(term);
      const matchesStatus = showPast ? true : event.status === "ATIVO";

      return (
        matchesCategory &&
        matchesNeighborhood &&
        matchesQuery &&
        matchesStatus &&
        (!onlyFavorites || event.isFavorite) &&
        matchesPeriod(event, period)
      );
    });
  }, [
    events,
    selectedCategories,
    neighborhood,
    query,
    onlyFavorites,
    showPast,
    period,
  ]);

  const selectedEvent =
    filteredEvents.find((event) => event.id === selectedId) ?? null;
  const selectedPhoto = selectedEvent ? eventPhoto(selectedEvent) : null;

  useEffect(() => {
    if (selectedId && !filteredEvents.some((event) => event.id === selectedId)) {
      setSelectedId(null);
    }
  }, [filteredEvents, selectedId]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedId(null);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedId]);

  const resetFilters = () => {
    setSelectedCategories(new Set(CATEGORY_ORDER));
    setQuery("");
    setNeighborhood("TODOS");
    setPeriod("TODOS");
    setOnlyFavorites(false);
    setShowPast(true);
  };

  const handleCentralize = () => {
    resetFilters();
    setSelectedId(null);
    setFitSignal((value) => value + 1);
  };

  const toggleCategory = (value: EventCategory) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(value)) {
        next.delete(value);
      } else {
        next.add(value);
      }
      return next;
    });
  };

  const handleThemeChange = (value: MapTheme) => {
    setThemeTouched(true);
    setMapTheme(value);
  };

  const handleFavorite = (eventId: string) => {
    pulse(eventId);
    onToggleFavorite(eventId);
  };

  const handleLocate = () => {
    if (
      typeof navigator === "undefined" ||
      !navigator.geolocation
    ) {
      setToast(
        "Seu navegador não oferece localização. Use a busca por bairro para encontrar os rolês.",
      );
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocating(false);
        setToast(
          "Localização ativada. O card de cada rolê mostra a distância até você.",
        );
      },
      (error) => {
        setLocating(false);
        setToast(
          error.code === error.PERMISSION_DENIED
            ? "Permissão de localização negada. Libere o GPS no navegador para usar o Perto de mim."
            : "Não foi possível obter o GPS agora. Tente de novo em instantes.",
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 },
    );
  };

  const selectedDistance =
    userLocation && selectedEvent
      ? haversineKm(userLocation, {
          lat: selectedEvent.latitude,
          lng: selectedEvent.longitude,
        })
      : null;

  const countLabel = `${filteredEvents.length} ${
    filteredEvents.length === 1 ? "evento" : "eventos"
  } no mapa`;

  return (
    <div className="map-page">
      <h1 className="sr-only">Mapa dos rolês</h1>
      <Suspense
        fallback={
          <p className="map-page__loading" role="status">
            Carregando mapa…
          </p>
        }
      >
        <EventMap
          events={filteredEvents}
          theme={mapTheme}
          activeEventId={selectedId}
          zoomControlPosition="bottomright"
          fitSignal={fitSignal}
          userLocation={userLocation}
          onSelectEvent={setSelectedId}
          onMapClick={() => setSelectedId(null)}
        />
      </Suspense>

      <MapControlDrawer
        total={events.length}
        visibleCount={filteredEvents.length}
        query={query}
        onQueryChange={setQuery}
        categories={selectedCategories}
        onToggleCategory={toggleCategory}
        onAllCategories={() => setSelectedCategories(new Set(CATEGORY_ORDER))}
        onClearCategories={() => setSelectedCategories(new Set())}
        neighborhoods={neighborhoods}
        neighborhood={neighborhood}
        onNeighborhoodChange={setNeighborhood}
        period={period}
        onPeriodChange={setPeriod}
        onlyFavorites={onlyFavorites}
        onOnlyFavoritesChange={setOnlyFavorites}
        showPast={showPast}
        onShowPastChange={setShowPast}
        mapTheme={mapTheme}
        onMapThemeChange={handleThemeChange}
        onCentralize={handleCentralize}
        onLocate={handleLocate}
        locating={locating}
        hasLocation={Boolean(userLocation)}
      />

      <div className="map-page__hud">
        <p className="map-page__count" role="status" aria-live="polite">
          {countLabel}
        </p>
        <button
          type="button"
          className={`map-page__locate ${
            userLocation ? "is-active" : ""
          }`}
          onClick={handleLocate}
          disabled={locating}
          aria-label="Perto de mim"
          aria-pressed={Boolean(userLocation)}
        >
          <span aria-hidden="true">◎</span>
          <span className="map-page__locate-label">
            {locating ? "Buscando…" : "Perto de mim"}
          </span>
        </button>
        <a className="map-page__feed-link" href="/feed">
          Voltar ao feed
        </a>
      </div>

      {filteredEvents.length === 0 ? (
        <div className="map-page__empty">
          <p className="map-page__empty-title">
            Nenhum evento com esses filtros.
          </p>
          <p className="map-page__empty-text">
            Abra a aba de camadas e ajuste o que aparece no mapa.
          </p>
          <button type="button" onClick={resetFilters}>
            Mostrar todos os eventos
          </button>
        </div>
      ) : null}

      {selectedEvent ? (
        <article
          className="map-preview"
          aria-label={`Prévia do evento ${selectedEvent.title}`}
        >
          <button
            type="button"
            className="map-preview__close"
            onClick={() => setSelectedId(null)}
            aria-label="Fechar prévia do evento"
          >
            ×
          </button>

          <a
            className="map-preview__media"
            href={`/evento/${selectedEvent.id}`}
            tabIndex={-1}
            aria-hidden="true"
          >
            {selectedPhoto ? (
              <Photo
                src={selectedPhoto.src}
                alt={selectedPhoto.alt}
                tone={selectedPhoto.tone}
                aspect="16/10"
              />
            ) : null}
            <span className="map-preview__date">
              {prettyDate(selectedEvent.date)} · {selectedEvent.time}
            </span>
          </a>

          <div className="map-preview__body">
            <p className="map-preview__meta">
              <span>{categoryLabel(selectedEvent.category)}</span>
              <span
                className={`map-preview__status ${
                  STATUS_MODIFIER[selectedEvent.status]
                }`}
              >
                {statusLabel(selectedEvent.status)}
              </span>
            </p>

            <h2 className="map-preview__title">
              <a href={`/evento/${selectedEvent.id}`}>
                {selectedEvent.title}
              </a>
            </h2>

            <p className="map-preview__where">
              {selectedEvent.neighborhood} · {selectedEvent.location}
            </p>

            {selectedDistance !== null ? (
              <p className="map-preview__distance">
                A {formatDistance(selectedDistance)} de você
              </p>
            ) : null}

            <div className="map-preview__actions">
              <button
                type="button"
                onClick={() => handleFavorite(selectedEvent.id)}
                aria-pressed={selectedEvent.isFavorite}
                className={`map-preview__save ${
                  selectedEvent.isFavorite ? "is-saved" : ""
                } ${pulseId === selectedEvent.id ? "is-pulsing" : ""}`}
              >
                {selectedEvent.isFavorite ? "★ Salvo" : "☆ Salvar na agenda"}
              </button>
              <a
                className="map-preview__more"
                href={`/evento/${selectedEvent.id}`}
              >
                Ver detalhes <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </article>
      ) : null}

      <p className="map-page__stamp">
        <ScrambleMeta text="02°31'S · 44°18'W" trigger="hover" />
      </p>

      {toast && <Toast message={toast} onClose={closeToast} />}
    </div>
  );
}

export default MapPage;
