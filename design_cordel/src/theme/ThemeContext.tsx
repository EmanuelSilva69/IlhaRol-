import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { MapTheme } from "../types/event";

export type SiteTheme = "cordel" | "tinta";

export interface ThemeOption {
  id: SiteTheme;
  label: string;
  description: string;
  mapTheme: MapTheme;
  colorScheme: "dark" | "light";
}

export const SITE_THEMES: ThemeOption[] = [
  {
    id: "cordel",
    label: "Cordel",
    description: "Papel, tinta preta e vermelho de cordel.",
    mapTheme: "light",
    colorScheme: "light",
  },
  {
    id: "tinta",
    label: "Tinta",
    description: "A mesma xilogravura impressa no escuro.",
    mapTheme: "dark",
    colorScheme: "dark",
  },
];

const STORAGE_KEY = "ilharole:site-theme";
const DEFAULT_THEME: SiteTheme = "cordel";

interface ThemeContextValue {
  theme: SiteTheme;
  option: ThemeOption;
  mapTheme: MapTheme;
  setTheme: (theme: SiteTheme) => void;
}

const fallbackOption = SITE_THEMES[0];

const ThemeContext = createContext<ThemeContextValue>({
  theme: DEFAULT_THEME,
  option: fallbackOption,
  mapTheme: fallbackOption.mapTheme,
  setTheme: () => {
    /* sem provider: mantém o tema padrão */
  },
});

function readStoredTheme(): SiteTheme {
  if (typeof window === "undefined") {
    return DEFAULT_THEME;
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return SITE_THEMES.some((item) => item.id === stored)
      ? (stored as SiteTheme)
      : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<SiteTheme>(readStoredTheme);

  const setTheme = useCallback((next: SiteTheme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // localStorage indisponível em modo privado: o tema segue em memória.
    }
  }, []);

  useEffect(() => {
    const option =
      SITE_THEMES.find((item) => item.id === theme) ?? fallbackOption;

    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = option.colorScheme;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        "content",
        option.colorScheme === "dark" ? "#14100D" : "#F2E8D4",
      );
    }
  }, [theme]);

  const value = useMemo<ThemeContextValue>(() => {
    const option =
      SITE_THEMES.find((item) => item.id === theme) ?? fallbackOption;
    return {
      theme,
      option,
      mapTheme: option.mapTheme,
      setTheme,
    };
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useSiteTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
