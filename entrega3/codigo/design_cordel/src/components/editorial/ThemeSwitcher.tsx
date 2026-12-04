import { SITE_THEMES, useSiteTheme } from "../../theme/ThemeContext";

interface ThemeSwitcherProps {
  /** No drawer mobile os rótulos ficam visíveis. */
  showLabels?: boolean;
}

export function ThemeSwitcher({ showLabels = false }: ThemeSwitcherProps) {
  const { theme, setTheme } = useSiteTheme();

  return (
    <div
      className="theme-switch"
      role="group"
      aria-label="Tema visual do site"
      data-labels={showLabels ? "true" : undefined}
    >
      {SITE_THEMES.map((option) => (
        <button
          key={option.id}
          type="button"
          className="theme-option"
          aria-pressed={theme === option.id}
          aria-label={option.label}
          title={`${option.label} · ${option.description}`}
          onClick={() => setTheme(option.id)}
        >
          <span
            className="swatch"
            data-swatch={option.id}
            aria-hidden="true"
          />
          <span className="theme-option-label">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

export default ThemeSwitcher;
