import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import { MAP_THEME_OPTIONS } from "../lib/map";
import type { MapTheme } from "../types/event";
import "./MapThemePicker.css";

interface MapThemePickerProps {
  value: MapTheme;
  onChange: (theme: MapTheme) => void;
}

export function MapThemePicker({ value, onChange }: MapThemePickerProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelId = `map-theme-${useId().replace(/[:]/g, "")}`;

  useEffect(() => {
    if (!open) {
      return;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className={`map-theme-picker ${open ? "is-open" : ""}`} ref={rootRef}>
      <button
        type="button"
        className="map-theme-trigger"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((current) => !current)}
      >
        <svg
          className="theme-glyph"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <circle className="theme-glyph__orbit" cx="12" cy="12" r="8.2" />
          <path className="theme-glyph__fold" d="M4.5 9 L12 5.2 L19.5 9 L12 12.8 Z" />
          <path
            className="theme-glyph__fold theme-glyph__fold--two"
            d="M4.5 15 L12 11.2 L19.5 15 L12 18.8 Z"
          />
          <circle className="theme-glyph__dot" cx="12" cy="12" r="1.6" />
        </svg>
        <span>Selecionar tema</span>
      </button>

      <div
        id={panelId}
        className="map-theme-panel"
        role="listbox"
        aria-label="Tema do mapa"
      >
        {MAP_THEME_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="option"
            aria-selected={value === option.value}
            className={`map-theme-option ${
              value === option.value ? "is-active" : ""
            }`}
            onClick={() => {
              onChange(option.value);
              setOpen(false);
            }}
          >
            <span
              className="map-theme-swatch"
              style={
                {
                  "--swatch-a": option.colors[0],
                  "--swatch-b": option.colors[1],
                } as CSSProperties
              }
              aria-hidden="true"
            >
              <i />
              <i />
            </span>
            <span className="map-theme-option-copy">
              <strong>{option.label}</strong>
              <small>{option.description}</small>
            </span>
            <span className="map-theme-check" aria-hidden="true">
              {value === option.value ? "●" : ""}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default MapThemePicker;
