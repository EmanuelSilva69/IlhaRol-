import { useEffect, useRef, useState } from "react";

import { ThemeSwitcher } from "./ThemeSwitcher";

interface NavbarProps {
  currentHash: string;
  favoritesCount: number;
  unreadAlertsCount: number;
  isAuthenticated: boolean;
  userName: string;
  onToggleAuth: () => void;
}

/**
 * Marca por alguns instantes um contador que acabou de mudar, para que a
 * animação de "pulo" rode apenas na alteração e não no primeiro carregamento.
 */
function useChangedFlag(value: number, duration = 420): boolean {
  const previous = useRef(value);
  const [changed, setChanged] = useState(false);

  useEffect(() => {
    if (previous.current === value) {
      return;
    }

    previous.current = value;
    setChanged(true);

    const timer = window.setTimeout(() => setChanged(false), duration);
    return () => window.clearTimeout(timer);
  }, [value, duration]);

  return changed;
}

const NAV_LINKS = [
  { href: "#/feed", label: "Feed & mapa", match: "#/feed" },
  { href: "#/minha-agenda", label: "Minha agenda", match: "#/minha-agenda" },
  { href: "#/organizador", label: "Organizador", match: "#/organizador" },
  { href: "#/perfil", label: "Perfil", match: "#/perfil" },
];

export function Navbar({
  currentHash,
  favoritesCount,
  unreadAlertsCount,
  isAuthenticated,
  userName,
  onToggleAuth,
}: NavbarProps) {
  const normalizedHash = currentHash || "#/feed";
  const favoritesChanged = useChangedFlag(favoritesCount);
  const alertsChanged = useChangedFlag(unreadAlertsCount);

  return (
    <header className="site-header">
      <div className="site-masthead">
        <div>
          <a href="#/feed" className="wordmark">
            IlhaRolê <span>SLZ</span>
          </a>
          <p className="tagline">
            Agenda cultural e rolês em São Luís do Maranhão
          </p>
        </div>

        <div className="masthead-session">
          <span className="session-chip">
            Sessão: <strong>{isAuthenticated ? userName : "Visitante"}</strong>
          </span>
          <button
            type="button"
            onClick={onToggleAuth}
            className="btn-primary"
          >
            {isAuthenticated ? "Sair" : "Entrar"}
          </button>
        </div>
      </div>

      <div className="site-nav-bar">
        <nav aria-label="Navegação principal" className="site-nav">
          <div className="nav-links">
            {NAV_LINKS.map((item) => {
              const isActive =
                normalizedHash === item.match ||
                (item.match !== "#/feed" &&
                  normalizedHash.startsWith(item.match));

              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className="nav-link"
                >
                  {item.label}
                  {item.href === "#/minha-agenda" && (
                    <span className="nav-count">
                      <span
                        className={`inline-block ${
                          favoritesChanged ? "anim-bump" : ""
                        }`}
                      >
                        {favoritesCount}
                      </span>{" "}
                      salvos ·{" "}
                      <span
                        className={`inline-block ${
                          alertsChanged ? "anim-ping anim-bump" : ""
                        }`}
                      >
                        {unreadAlertsCount}
                      </span>{" "}
                      alertas
                    </span>
                  )}
                </a>
              );
            })}
          </div>

          <ThemeSwitcher />
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
