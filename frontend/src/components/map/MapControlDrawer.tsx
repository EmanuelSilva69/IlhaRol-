import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
} from "react";

import CultureEmblem, {
  emblemForCategory,
} from "../svg/CultureEmblems";
import { CATEGORY_OPTIONS } from "../../lib/categories";
import { MAP_THEME_OPTIONS } from "../../lib/map";
import { weekendWindowLabel, type EventPeriod } from "../../lib/dateFilters";
import type {
  EventCategory,
  MapTheme,
} from "../../types/event";

interface MapControlDrawerProps {
  total: number;
  visibleCount: number;
  query: string;
  onQueryChange: (value: string) => void;
  categories: Set<EventCategory>;
  onToggleCategory: (value: EventCategory) => void;
  onAllCategories: () => void;
  onClearCategories: () => void;
  neighborhoods: string[];
  neighborhood: string;
  onNeighborhoodChange: (value: string) => void;
  period: EventPeriod;
  onPeriodChange: (value: EventPeriod) => void;
  onlyFavorites: boolean;
  onOnlyFavoritesChange: (value: boolean) => void;
  showPast: boolean;
  onShowPastChange: (value: boolean) => void;
  mapTheme: MapTheme;
  onMapThemeChange: (value: MapTheme) => void;
  onCentralize: () => void;
  onLocate: () => void;
  locating: boolean;
  hasLocation: boolean;
}

const PERIOD_OPTIONS: Array<{ value: EventPeriod; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "HOJE", label: "Hoje" },
  { value: "FIM_DE_SEMANA", label: "Este fim de semana" },
  { value: "PROXIMOS_7_DIAS", label: "Próximos 7 dias" },
];

/**
 * Painel de camadas do mapa: recolhido numa aba vertical de 46 px, expande no
 * hover/foco (desktop) e no toque (mobile). O fechamento por mouse tem atraso
 * para o usuário atravessar a borda sem perder o painel.
 */
export function MapControlDrawer({
  total,
  visibleCount,
  query,
  onQueryChange,
  categories,
  onToggleCategory,
  onAllCategories,
  onClearCategories,
  neighborhoods,
  neighborhood,
  onNeighborhoodChange,
  period,
  onPeriodChange,
  onlyFavorites,
  onOnlyFavoritesChange,
  showPast,
  onShowPastChange,
  mapTheme,
  onMapThemeChange,
  onCentralize,
  onLocate,
  locating,
  hasLocation,
}: MapControlDrawerProps) {
  const [open, setOpen] = useState(false);
  const [canHover, setCanHover] = useState(true);
  const rootRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const tabRef = useRef<HTMLButtonElement | null>(null);
  const closeTimer = useRef<number | null>(null);
  const suppressFocusOpen = useRef(false);
  const pointerFocus = useRef(false);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") {
      return;
    }

    const media = window.matchMedia("(hover: hover)");
    const sync = () => setCanHover(media.matches);
    sync();
    media.addEventListener?.("change", sync);
    return () => media.removeEventListener?.("change", sync);
  }, []);

  useEffect(
    () => () => {
      if (closeTimer.current) {
        window.clearTimeout(closeTimer.current);
      }
    },
    [],
  );

  const cancelClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openPanel = () => {
    cancelClose();
    setOpen(true);
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => {
      const active = document.activeElement;
      const editing =
        active instanceof HTMLElement &&
        panelRef.current?.contains(active) &&
        active.matches("input, select, textarea");

      if (!editing) {
        setOpen(false);
      }
    }, 160);
  };

  const handleTabClick = () => {
    if (canHover) {
      openPanel();
      return;
    }
    setOpen((value) => !value);
  };

  const closePanel = (event?: MouseEvent<HTMLButtonElement>) => {
    event?.stopPropagation();
    cancelClose();
    suppressFocusOpen.current = true;
    setOpen(false);
    tabRef.current?.focus();
  };

  const handleTabFocus = () => {
    if (suppressFocusOpen.current) {
      suppressFocusOpen.current = false;
      return;
    }
    if (pointerFocus.current) {
      pointerFocus.current = false;
      return;
    }
    openPanel();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape") {
      return;
    }

    event.stopPropagation();
    closePanel();
  };

  return (
    <aside
      ref={rootRef}
      className={`map-settings ${open ? "is-open" : ""}`}
      aria-label="Camadas e filtros do mapa"
      onMouseEnter={canHover ? openPanel : undefined}
      onMouseLeave={canHover ? scheduleClose : undefined}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={tabRef}
        type="button"
        className="map-settings__tab"
        aria-expanded={open}
        aria-controls="map-settings-panel"
        onClick={handleTabClick}
        onFocus={handleTabFocus}
        onPointerDown={() => {
          pointerFocus.current = true;
        }}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <path d="M12 3.5 21 8l-9 4.5L3 8l9-4.5Z" />
          <path d="m3 12 9 4.5 9-4.5" />
          <path d="m3 16 9 4.5 9-4.5" />
        </svg>
        <span>Camadas e filtros</span>
        <span className="map-settings__badge" aria-hidden="true">
          {visibleCount}
        </span>
      </button>

      <div className="map-settings__panel">
        <div
          ref={panelRef}
          id="map-settings-panel"
          className="map-settings__inner"
        >
          <header className="map-settings__head">
            <p className="map-settings__eyebrow">Mapa dos rolês</p>
            <h2 className="map-settings__title">O que mostrar</h2>
            <button
              type="button"
              className="map-settings__close"
              onClick={closePanel}
              aria-label="Recolher painel de camadas"
            >
              ×
            </button>
          </header>

          <div className="map-settings__group">
            <label className="map-settings__label" htmlFor="map-search">
              Busca rápida
            </label>
            <input
              id="map-search"
              type="search"
              className="map-settings__input"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Evento, local ou organizador"
            />
          </div>

          <button
            type="button"
            className={`map-settings__locate ${
              hasLocation ? "is-active" : ""
            }`}
            onClick={onLocate}
            disabled={locating}
            aria-pressed={hasLocation}
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            >
              <circle cx="12" cy="12" r="7" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
            </svg>
            {locating
              ? "Buscando sua posição…"
              : hasLocation
                ? "Atualizar minha posição"
                : "Perto de mim"}
          </button>

          <fieldset className="map-settings__group">
            <legend className="map-settings__label">Categorias culturais</legend>
            <div
              className="map-settings__chips"
              role="group"
              aria-label="Categorias visíveis"
            >
              {CATEGORY_OPTIONS.map((option) => {
                const isActive = categories.has(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    className={`map-settings__chip ${
                      isActive ? "is-active" : ""
                    }`}
                    onClick={() => onToggleCategory(option.value)}
                  >
                    <CultureEmblem
                      variant={emblemForCategory(option.value)}
                      size="sm"
                      active={isActive}
                    />
                    {option.short}
                  </button>
                );
              })}
            </div>
            <div className="map-settings__quick">
              <button type="button" onClick={onAllCategories}>
                Todas
              </button>
              <button type="button" onClick={onClearCategories}>
                Limpar
              </button>
            </div>
          </fieldset>

          <div className="map-settings__grid">
            <div className="map-settings__group">
              <label className="map-settings__label" htmlFor="map-neighborhood">
                Bairro
              </label>
              <select
                id="map-neighborhood"
                className="map-settings__select"
                value={neighborhood}
                onChange={(event) => onNeighborhoodChange(event.target.value)}
              >
                <option value="TODOS">Todos os bairros</option>
                {neighborhoods.map((bairro) => (
                  <option key={bairro} value={bairro}>
                    {bairro}
                  </option>
                ))}
              </select>
            </div>

            <div className="map-settings__group">
              <label className="map-settings__label" htmlFor="map-period">
                Período
              </label>
              <select
                id="map-period"
                className="map-settings__select"
                value={period}
                onChange={(event) =>
                  onPeriodChange(event.target.value as EventPeriod)
                }
              >
                {PERIOD_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.value === "FIM_DE_SEMANA"
                      ? weekendWindowLabel()
                      : option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="map-settings__toggles">
            <label className="map-settings__toggle" htmlFor="map-only-saved">
              <input
                id="map-only-saved"
                type="checkbox"
                checked={onlyFavorites}
                onChange={(event) =>
                  onOnlyFavoritesChange(event.target.checked)
                }
              />
              <span>Apenas salvos na minha agenda</span>
            </label>

            <label className="map-settings__toggle" htmlFor="map-show-past">
              <input
                id="map-show-past"
                type="checkbox"
                checked={showPast}
                onChange={(event) => onShowPastChange(event.target.checked)}
              />
              <span>Mostrar eventos realizados e cancelados</span>
            </label>
          </div>

          <fieldset className="map-settings__group">
            <legend className="map-settings__label">Estilo do mapa</legend>
            <div className="map-settings__theme-grid">
              {MAP_THEME_OPTIONS.map((option) => {
                const isActive = mapTheme === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    className={`map-settings__theme ${
                      isActive ? "is-active" : ""
                    }`}
                    onClick={() => onMapThemeChange(option.value)}
                  >
                    <span
                      className="map-settings__swatch"
                      style={
                        {
                          "--swatch-a": option.colors[0],
                          "--swatch-b": option.colors[1],
                        } as CSSProperties
                      }
                      aria-hidden="true"
                    />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="map-settings__foot">
            <p className="map-settings__footer-count" aria-live="polite">
              {visibleCount} de {total} rolês no mapa
            </p>
            <button type="button" onClick={onCentralize}>
              Centralizar Ilha
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default MapControlDrawer;
