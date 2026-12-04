import { lazy, Suspense, useEffect, useMemo, useState } from "react";

import Reveal from "../components/editorial/Reveal";
import Photo from "../components/editorial/Photo";
import MapThemePicker from "../components/MapThemePicker";
import CultureEmblem, {
  emblemForCategory,
} from "../components/svg/CultureEmblems";
import ScrambleMeta from "../components/typography/ScrambleMeta";
import { neighborhoodOptions } from "../data/mockEvents";
import { CATEGORY_OPTIONS, categoryShortLabel } from "../lib/categories";
import {
  matchesPeriod,
  weekendWindowLabel,
  type EventPeriod,
} from "../lib/dateFilters";
import { eventPhoto } from "../lib/eventMedia";
import { normalizeCategory } from "../lib/map";
import { navigate } from "../lib/router";
import { readFeedFilters, writeFeedFilters } from "../lib/urlFilters";
import { usePulse } from "../lib/usePulse";
import { useSiteTheme } from "../theme/ThemeContext";
import type { CulturalEvent, MapTheme } from "../types/event";

const EventMap = lazy(() => import("../components/EventMap"));

interface FeedPageProps {
  events: CulturalEvent[];
  onToggleFavorite: (eventId: string) => void;
}

const CHIPS: Array<{ value: string; label: string }> = [
  { value: "TODAS", label: "Todas" },
  ...CATEGORY_OPTIONS.map((option) => ({
    value: option.value,
    label: option.short,
  })),
];

const MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
const WEEKDAYS = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];

function dateParts(isoDate: string) {
  const date = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) {
    return { day: "--", month: "---", weekday: "---" };
  }
  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: MONTHS[date.getMonth()],
    weekday: WEEKDAYS[date.getDay()],
  };
}

function prettyDate(isoDate: string) {
  const date = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  })
    .format(date)
    .replace(".", "");
}

export function FeedPage({ events, onToggleFavorite }: FeedPageProps) {
  const { mapTheme } = useSiteTheme();
  const [theme, setTheme] = useState<MapTheme>(mapTheme);
  const { pulseId, pulse } = usePulse();

  // O basemap acompanha a skin escolhida no header.
  useEffect(() => {
    setTheme(mapTheme);
  }, [mapTheme]);

  // Bairros vêm dos eventos carregados: um bairro novo entra no filtro sem
  // edição manual, e o select nunca oferece uma opção que retorna vazio.
  const neighborhoods = useMemo(() => neighborhoodOptions(events), [events]);
  const [initialFilters] = useState(readFeedFilters);

  const [searchQuery, setSearchQuery] = useState(initialFilters.query);
  const [selectedNeighborhood, setSelectedNeighborhood] = useState(() =>
    initialFilters.neighborhood === "TODOS" ||
    neighborhoods.includes(initialFilters.neighborhood)
      ? initialFilters.neighborhood
      : "TODOS",
  );
  const [selectedCategory, setSelectedCategory] = useState(
    initialFilters.category,
  );
  const [selectedPeriod, setSelectedPeriod] = useState<EventPeriod>(
    initialFilters.period,
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileView, setMobileView] = useState<"lista" | "mapa">("lista");
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    writeFeedFilters({
      query: searchQuery,
      neighborhood: selectedNeighborhood,
      category: selectedCategory,
      period: selectedPeriod,
    });
  }, [searchQuery, selectedNeighborhood, selectedCategory, selectedPeriod]);

  const activeFilterCount = [
    selectedNeighborhood !== "TODOS",
    selectedCategory !== "TODAS",
    selectedPeriod !== "TODOS",
  ].filter(Boolean).length;

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesQuery =
        !searchQuery.trim() ||
        event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        event.description.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesNeighborhood =
        selectedNeighborhood === "TODOS" ||
        event.neighborhood === selectedNeighborhood;

      const matchesCategory =
        selectedCategory === "TODAS" ||
        normalizeCategory(event.category) === selectedCategory;

      return (
        matchesQuery &&
        matchesNeighborhood &&
        matchesCategory &&
        matchesPeriod(event, selectedPeriod)
      );
    });
  }, [
    events,
    searchQuery,
    selectedNeighborhood,
    selectedCategory,
    selectedPeriod,
  ]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedNeighborhood("TODOS");
    setSelectedCategory("TODAS");
    setSelectedPeriod("TODOS");
  };

  const handleFavorite = (eventId: string) => {
    pulse(eventId);
    onToggleFavorite(eventId);
  };

  const openFromMap = (eventId: string) => {
    navigate(`/evento/${eventId}`);
  };

  return (
    <div className="feed-page">
      <header className="feed-head">
        <div>
          <p className="eyebrow">Agenda cultural · São Luís</p>
          <h1 className="feed-title">Rolês da ilha</h1>
        </div>
        <p className="feed-lede">
          Filtre por bairro, categoria ou data. Passe o mouse em um card para
          acender o pino no mapa.
        </p>
      </header>

      <div className="feed-bar" role="search" aria-label="Filtros do feed">
        <div className="feed-bar__search">
          <label className="sr-only" htmlFor="filter-search">
            Busca por palavra-chave
          </label>
          <input
            id="filter-search"
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Ex.: Samba, Tambor, Teatro..."
          />
        </div>

        <label className="sr-only" htmlFor="filter-neighborhood">
          Bairro de São Luís
        </label>
        <select
          id="filter-neighborhood"
          value={selectedNeighborhood}
          onChange={(event) => setSelectedNeighborhood(event.target.value)}
          className="feed-select feed-select--bar"
        >
          <option value="TODOS">Todos os bairros</option>
          {neighborhoods.map((bairro) => (
            <option key={bairro} value={bairro}>
              {bairro}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="filter-period">
          Período
        </label>
        <select
          id="filter-period"
          value={selectedPeriod}
          onChange={(event) =>
            setSelectedPeriod(event.target.value as EventPeriod)
          }
          className="feed-select feed-select--bar"
        >
          <option value="TODOS">Qualquer data</option>
          <option value="FIM_DE_SEMANA">{weekendWindowLabel()}</option>
          <option value="PASSADOS">Já realizados</option>
        </select>

        <button
          type="button"
          className="feed-clear feed-clear--bar"
          onClick={handleResetFilters}
        >
          Limpar
        </button>

        <button
          type="button"
          className="feed-filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="feed-filters-panel"
          onClick={() => setFiltersOpen((value) => !value)}
        >
          Filtros
          {activeFilterCount > 0 ? (
            <span className="feed-filters-count">{activeFilterCount}</span>
          ) : null}
        </button>

        <div
          id="feed-filters-panel"
          className={`feed-filters-panel ${filtersOpen ? "is-open" : ""}`}
        >
          <label htmlFor="filter-neighborhood-mobile">Bairro</label>
          <select
            id="filter-neighborhood-mobile"
            value={selectedNeighborhood}
            onChange={(event) => setSelectedNeighborhood(event.target.value)}
            className="feed-select"
          >
            <option value="TODOS">Todos os bairros</option>
            {neighborhoods.map((bairro) => (
              <option key={bairro} value={bairro}>
                {bairro}
              </option>
            ))}
          </select>

          <label htmlFor="filter-category-mobile">Categoria</label>
          <select
            id="filter-category-mobile"
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className="feed-select"
          >
            {CHIPS.map((chip) => (
              <option key={chip.value} value={chip.value}>
                {chip.label}
              </option>
            ))}
          </select>

          <label htmlFor="filter-period-mobile">Período</label>
          <select
            id="filter-period-mobile"
            value={selectedPeriod}
            onChange={(event) =>
              setSelectedPeriod(event.target.value as EventPeriod)
            }
            className="feed-select"
          >
            <option value="TODOS">Qualquer data</option>
            <option value="FIM_DE_SEMANA">{weekendWindowLabel()}</option>
            <option value="PASSADOS">Já realizados</option>
          </select>

          <button
            type="button"
            className="feed-clear"
            onClick={handleResetFilters}
          >
            Limpar filtros
          </button>
        </div>

        <div
          className="feed-toggle"
          role="group"
          aria-label="Modo de visualização"
        >
          <button
            type="button"
            aria-pressed={mobileView === "lista"}
            onClick={() => setMobileView("lista")}
          >
            Lista
          </button>
          <button
            type="button"
            aria-pressed={mobileView === "mapa"}
            onClick={() => setMobileView("mapa")}
          >
            Mapa
          </button>
        </div>
      </div>

      <div className="feed-chips" role="group" aria-label="Categorias culturais">
        {CHIPS.map((chip) => {
          const isActive = selectedCategory === chip.value;
          return (
            <button
              key={chip.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSelectedCategory(chip.value)}
              className={`feed-chip ${isActive ? "is-active" : ""}`}
            >
              {chip.value === "TODAS" ? null : (
                <CultureEmblem
                  variant={emblemForCategory(chip.value)}
                  size="sm"
                  active={isActive}
                />
              )}
              {chip.label}
            </button>
          );
        })}
      </div>

      <div
        className={`feed-layout ${
          mobileView === "mapa" ? "is-map-view" : "is-list-view"
        }`}
      >
        <section className="feed-list-col" aria-label="Eventos encontrados">
          <div className="feed-list-head">
            <h2>
              {filteredEvents.length}{" "}
              {filteredEvents.length === 1 ? "evento" : "eventos"}
            </h2>
            <span className="feed-list-order">Por data mais próxima</span>
            <span className="sr-only" role="status" aria-live="polite">
              {filteredEvents.length}{" "}
              {filteredEvents.length === 1
                ? "evento encontrado"
                : "eventos encontrados"}
            </span>
          </div>

          {filteredEvents.length === 0 ? (
            <div role="status" className="feed-empty">
              <p>Nenhum evento com esses filtros.</p>
              <p>Ajuste a busca ou limpe os filtros para ver a agenda toda.</p>
              <button type="button" onClick={handleResetFilters}>
                Mostrar todos os eventos
              </button>
            </div>
          ) : (
            <Reveal className="feed-grid" stagger={45}>
              {filteredEvents.map((event, index) => {
                const photo = eventPhoto(event);
                const date = dateParts(event.date);
                const isCancelled = event.status === "CANCELADO";
                const isPulsing = pulseId === event.id;

                return (
                  <article
                    key={event.id}
                    className={`feed-card2 ${isCancelled ? "is-cancelled" : ""}`}
                    onMouseEnter={() => setActiveId(event.id)}
                    onMouseLeave={() => setActiveId(null)}
                    onFocus={() => setActiveId(event.id)}
                    onBlur={() => setActiveId(null)}
                  >
                    <a
                      className="feed-card2__media"
                      href={`/evento/${event.id}`}
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <Photo
                        src={photo.src}
                        alt={photo.alt}
                        tone={photo.tone}
                        aspect="16/10"
                        className="feed-card-photo"
                        priority={index < 2}
                      />
                      <span className="feed-card2__date">
                        <strong>{date.day}</strong>
                        <span>
                          {date.month} · {date.weekday}
                        </span>
                      </span>
                    </a>

                    <div className="feed-card2__body">
                      <p className="feed-card2__meta">
                        <span className="feed-card2__cat">
                          <CultureEmblem
                            variant={emblemForCategory(event.category)}
                            size="sm"
                          />
                          {categoryShortLabel(event.category)}
                        </span>
                        <span>{event.neighborhood}</span>
                        {event.status !== "ATIVO" && !isCancelled ? (
                          <span className="feed-status is-done">
                            {event.status === "REALIZADO"
                              ? "Realizado"
                              : event.status}
                          </span>
                        ) : null}
                        {isCancelled ? (
                          <span className="feed-status is-cancelled">
                            Cancelado
                          </span>
                        ) : null}
                      </p>

                      <h3 className="feed-card2__title">
                        <a href={`/evento/${event.id}`}>{event.title}</a>
                      </h3>

                      <p className="feed-card2__where">
                        {event.location} · {prettyDate(event.date)} · {event.time}
                      </p>

                      <div className="feed-card2__actions">
                        <a
                          href={`/evento/${event.id}`}
                          className="feed-card2__more"
                        >
                          Ver detalhes <span aria-hidden="true">→</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleFavorite(event.id)}
                          aria-pressed={event.isFavorite}
                          className={`feed-card2__save ${
                            event.isFavorite ? "is-saved" : ""
                          } ${isPulsing ? "is-pulsing" : ""}`}
                        >
                          {event.isFavorite ? "Salvo na agenda" : "Salvar"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </Reveal>
          )}
        </section>

        <aside id="mapa" className="feed-map-col" aria-label="Mapa dos rolês">
          <div className="feed-map-head">
            <h2>Mapa dos rolês</h2>
            <div className="feed-map-head__side">
              <span className="feed-map-count">
                {filteredEvents.length} pinos
              </span>
              <a className="feed-map-expand" href="/mapa">
                Tela cheia
              </a>
            </div>
          </div>

          <div className="feed-map-frame">
            <Suspense
              fallback={
                <p className="feed-map-loading" role="status">
                  Carregando mapa…
                </p>
              }
            >
              <EventMap
                events={filteredEvents}
                theme={theme}
                activeEventId={activeId}
                onSelectEvent={openFromMap}
              />
            </Suspense>
            <p className="feed-map-stamp">
              <ScrambleMeta text="02°31'S · 44°18'W" trigger="hover" />
            </p>
          </div>

          <div className="feed-map-foot">
            <span className="feed-map-legend">Toque em um pino para abrir</span>
            <MapThemePicker value={theme} onChange={setTheme} />
          </div>
        </aside>
      </div>
    </div>
  );
}

export default FeedPage;
