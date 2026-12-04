import { useEffect, useState } from "react";

/**
 * Roteador mínimo baseado em History API. As rotas vivem em `/mapa`,
 * `/evento/:id` e assim por diante; links antigos com `#/` são convertidos
 * uma única vez para o caminho equivalente.
 */
export const NAVIGATION_EVENT = "ilharole:navigate";

const ROUTE_ALIASES: Record<string, string> = {
  "hoje-na-ilha": "feed",
};

export interface RouteLocation {
  pathname: string;
  search: string;
  hash: string;
  route: string;
  eventId?: string;
}

/** Converte `#/mapa?x=1` em `/mapa?x=1`; ignora âncoras de seção (`#portal`). */
export function legacyHashToPath(hash: string): string | null {
  if (!hash.startsWith("#/")) {
    return null;
  }

  const path = hash.slice(1);
  return path.startsWith("/") ? path : `/${path}`;
}

export function routeFromPath(pathname: string): {
  route: string;
  eventId?: string;
} {
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0] ?? "home";

  return {
    route: ROUTE_ALIASES[first] ?? first,
    eventId: segments[1],
  };
}

function readLocation(): { pathname: string; search: string; hash: string } {
  if (typeof window === "undefined") {
    return { pathname: "/home", search: "", hash: "" };
  }

  const legacy = legacyHashToPath(window.location.hash);
  if (legacy) {
    window.history.replaceState(null, "", legacy);
  }

  return {
    pathname: window.location.pathname || "/home",
    search: window.location.search,
    hash: window.location.hash,
  };
}

export function navigate(
  to: string,
  options: { replace?: boolean } = {},
): void {
  if (typeof window === "undefined") {
    return;
  }

  const target = to.startsWith("/") ? to : `/${to}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  if (target === current) {
    return;
  }

  if (options.replace) {
    window.history.replaceState(null, "", target);
  } else {
    window.history.pushState(null, "", target);
  }

  window.dispatchEvent(new Event(NAVIGATION_EVENT));
}

export function useRouteLocation(): RouteLocation {
  const [location, setLocation] = useState(readLocation);

  useEffect(() => {
    const update = () => setLocation(readLocation());

    window.addEventListener("popstate", update);
    window.addEventListener("hashchange", update);
    window.addEventListener(NAVIGATION_EVENT, update);

    return () => {
      window.removeEventListener("popstate", update);
      window.removeEventListener("hashchange", update);
      window.removeEventListener(NAVIGATION_EVENT, update);
    };
  }, []);

  return {
    ...location,
    ...routeFromPath(location.pathname),
  };
}

/**
 * Intercepta cliques em links internos para navegar sem recarregar a página.
 * Modificadores, downloads, `target` e links externos seguem o comportamento
 * normal do navegador.
 */
export function useLinkInterceptor(): void {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor) {
        return;
      }

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        anchor.hasAttribute("download") ||
        (anchor.getAttribute("target") &&
          anchor.getAttribute("target") !== "_self")
      ) {
        return;
      }

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) {
        return;
      }

      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, []);
}
