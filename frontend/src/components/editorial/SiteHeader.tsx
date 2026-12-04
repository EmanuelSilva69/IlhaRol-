import { useEffect, useState, type MouseEvent } from "react";

import { navigate } from "../../lib/router";
import RollingText from "../typography/RollingText";
import ThemeSwitcher from "./ThemeSwitcher";

interface SiteHeaderProps {
  currentPath: string;
  isAuthenticated: boolean;
  userName: string;
  onToggleAuth: () => void;
  /** Quantos eventos estão salvos na agenda pessoal (contador animado). */
  favoriteCount?: number;
  /** Na home o header fica sobre o hero e usa texto claro até rolar. */
  overHero?: boolean;
}

interface NavItem {
  label: string;
  to: string;
  match?: string;
  section?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Início", to: "/home", match: "/home" },
  { label: "Hoje na Ilha", to: "/feed", match: "/feed" },
  { label: "Mapa", to: "/mapa", match: "/mapa" },
  { label: "Cultura", to: "/home", section: "circuitos" },
  { label: "Agenda", to: "/minha-agenda", match: "/minha-agenda" },
  { label: "Enviar Rolê", to: "/organizador", match: "/organizador" },
];

export function SiteHeader({
  currentPath,
  isAuthenticated,
  userName,
  onToggleAuth,
  favoriteCount = 0,
  overHero = false,
}: SiteHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const path = currentPath || "/home";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const isActive = (item: NavItem) =>
    Boolean(item.match) &&
    (path === item.match || path.startsWith(`${item.match}/`));

  const handleNav = (event: MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    setOpen(false);

    if (!item.section) {
      return;
    }

    event.preventDefault();

    const targetUrl = `${item.to}#${item.section}`;
    const onHome = path === "/" || path === item.to;

    if (onHome) {
      const target = document.getElementById(item.section);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      navigate(targetUrl, { replace: true });
      return;
    }

    navigate(targetUrl);
  };

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      <header
        className={`site-header ${scrolled ? "is-scrolled" : ""}`.trim()}
        data-over-hero={overHero ? "true" : undefined}
      >
        <a className="brand" href="/home" aria-label="IlhaRolê, início">
          IlhaRolê <small>SLZ</small>
        </a>

        <nav className="site-nav" aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              className="nav-link"
              href={item.section ? `${item.to}#${item.section}` : item.to}
              aria-current={isActive(item) ? "page" : undefined}
              onClick={(event) => handleNav(event, item)}
            >
              <RollingText>{item.label}</RollingText>
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <a
            className="header-saved"
            href="/minha-agenda"
            aria-label={`Minha agenda: ${favoriteCount} ${
              favoriteCount === 1 ? "evento salvo" : "eventos salvos"
            }`}
          >
            <span className="header-saved__star" aria-hidden="true">
              ★
            </span>
            <span className="header-saved__count" key={favoriteCount}>
              {favoriteCount}
            </span>
          </a>
          <ThemeSwitcher />
          <button type="button" className="header-auth" onClick={onToggleAuth}>
            <RollingText hover={isAuthenticated ? "Até logo" : "Sua conta"}>
              {isAuthenticated ? "Sair" : "Entrar"}
            </RollingText>
          </button>
        </div>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {open ? (
        <div
          id="menu-mobile"
          className="drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu principal"
        >
          <nav className="drawer-nav" aria-label="Seções do site">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                className="drawer-link"
                href={item.section ? `${item.to}#${item.section}` : item.to}
                onClick={(event) => handleNav(event, item)}
              >
                {item.label}
                <small aria-hidden="true">↗</small>
              </a>
            ))}
          </nav>

          <div className="drawer-section">
            <p className="eyebrow">Tema visual</p>
            <ThemeSwitcher showLabels />
          </div>

          <button
            type="button"
            className="header-auth"
            onClick={() => {
              setOpen(false);
              onToggleAuth();
            }}
          >
            {isAuthenticated ? `Sair de ${userName}` : "Entrar na conta"}
          </button>
        </div>
      ) : null}
    </>
  );
}

export default SiteHeader;
