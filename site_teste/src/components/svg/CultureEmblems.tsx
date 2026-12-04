import type { ReactNode } from "react";

import { normalizeCategory } from "../../lib/map";
import type { EventCategory } from "../../types/event";

export type EmblemVariant =
  | "reviver"
  | "espigao"
  | "bumba"
  | "reggae"
  | "teatro"
  | "museu"
  | "gastronomia"
  | "tambor"
  | "samba"
  | "feirinha"
  | "cinema";

const DRAW = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.3,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Reviver() {
  return (
    <g className="emblem-draw" {...DRAW}>
      <path
        pathLength="100"
        d="M60 8 L72 34 L98 22 L86 48 L112 60 L86 72 L98 98 L72 86 L60 112 L48 86 L22 98 L34 72 L8 60 L34 48 L22 22 L48 34 Z"
      />
      <circle cx="60" cy="60" r="18" pathLength="100" />
      <path pathLength="100" d="M60 42 V78 M42 60 H78" />
      <path pathLength="100" opacity="0.55" d="M48 48 L72 72 M72 48 L48 72" />
    </g>
  );
}

function Espigao() {
  return (
    <>
      <g className="emblem-sun" {...DRAW}>
        <circle cx="60" cy="52" r="16" />
        <path d="M60 24 V14 M60 90 V80 M32 52 H22 M98 52 H88" />
        <path d="M40 32 L33 25 M80 72 L87 79 M80 32 L87 25 M40 72 L33 79" />
      </g>
      <g className="emblem-horizon" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
        <path d="M14 78 H106" />
        <path d="M20 88 H100" />
        <path d="M28 98 H92" />
      </g>
    </>
  );
}

function Bumba() {
  return (
    <g {...DRAW} strokeWidth="1.5">
      <path className="ribbon ribbon-1" pathLength="100" d="M18 44 C38 26 52 62 70 44 C88 26 102 62 120 44" />
      <path className="ribbon ribbon-2" pathLength="100" d="M18 62 C38 44 52 80 70 62 C88 44 102 80 120 62" />
      <path className="ribbon ribbon-3" pathLength="100" d="M18 80 C38 62 52 98 70 80 C88 62 102 98 120 80" />
    </g>
  );
}

function Reggae() {
  const bars = [
    { x: 26, height: 22 },
    { x: 40, height: 44 },
    { x: 54, height: 30 },
    { x: 68, height: 58 },
    { x: 82, height: 36 },
  ];

  return (
    <g className="emblem-eq" fill="currentColor">
      {bars.map((bar, index) => (
        <rect
          key={bar.x}
          className={`eq-bar eq-bar-${index + 1}`}
          x={bar.x}
          y={96 - bar.height}
          width="6"
          height={bar.height}
          rx="1"
        />
      ))}
      <rect x="22" y="98" width="74" height="1.5" opacity="0.5" />
    </g>
  );
}

function Teatro() {
  return (
    <g {...DRAW}>
      <path
        className="emblem-arch"
        pathLength="100"
        d="M24 100 V54 C24 34 40 20 60 20 C80 20 96 34 96 54 V100"
      />
      <path className="curtain curtain-left" pathLength="100" d="M33 100 V52 C33 42 39 33 47 28 V100" />
      <path className="curtain curtain-right" pathLength="100" d="M87 100 V52 C87 42 81 33 73 28 V100" />
      <path className="stage-line" pathLength="100" d="M16 100 H104" />
    </g>
  );
}

/** Fachada de museu: frontão, colunas e escada. */
function Museu() {
  return (
    <g className="emblem-trace" {...DRAW}>
      <path pathLength="100" d="M60 14 L104 40 H16 Z" />
      <path pathLength="100" d="M24 46 V92 M48 46 V92 M72 46 V92 M96 46 V92" />
      <path pathLength="100" d="M16 44 H104 M12 100 H108" />
      <path pathLength="100" opacity="0.55" d="M34 60 H86 M34 74 H86" />
    </g>
  );
}

/** Panela com vapor: gastronomia de rua. */
function Gastronomia() {
  return (
    <g className="emblem-trace" {...DRAW}>
      <path pathLength="100" d="M22 66 H98 L90 100 H30 Z" />
      <path pathLength="100" d="M18 60 H102" />
      <path pathLength="100" d="M40 40 C34 32 46 26 40 18 M60 40 C54 32 66 26 60 18 M80 40 C74 32 86 26 80 18" />
    </g>
  );
}

/** Tambor de Crioula: parelha de tambores. */
function Tambor() {
  return (
    <g className="emblem-trace" {...DRAW}>
      <path pathLength="100" d="M38 30 H82 L74 96 H46 Z" />
      <ellipse cx="60" cy="30" rx="22" ry="7" pathLength="100" />
      <path pathLength="100" d="M38 44 C48 50 72 50 82 44 M40 76 C50 82 70 82 80 76" />
      <path pathLength="100" opacity="0.55" d="M22 100 H98" />
    </g>
  );
}

/** Pandeiro: samba e pagode. */
function Samba() {
  return (
    <g className="emblem-trace" {...DRAW}>
      <circle cx="60" cy="60" r="36" pathLength="100" />
      <circle cx="60" cy="60" r="11" pathLength="100" />
      <path pathLength="100" d="M31 44 L23 40 M89 44 L97 40 M31 76 L23 80 M89 76 L97 80 M40 26 L36 18 M80 26 L84 18 M40 94 L36 102 M80 94 L84 102" />
    </g>
  );
}

/** Feirinha: barraca com toldo e banquinho. */
function Feirinha() {
  return (
    <g className="emblem-trace" {...DRAW}>
      <path pathLength="100" d="M16 46 L28 24 H92 L104 46 Z" />
      <path pathLength="100" d="M28 46 V96 M92 46 V96" />
      <path pathLength="100" d="M52 46 V70 H80 V46" />
      <path pathLength="100" opacity="0.55" d="M20 100 H100" />
      <path pathLength="100" d="M34 46 L38 24 M62 46 L60 24 M88 46 L82 24" />
    </g>
  );
}

/** Cinema: latas de filme e tela. */
function Cinema() {
  return (
    <g className="emblem-trace" {...DRAW}>
      <rect x="18" y="34" width="84" height="54" pathLength="100" />
      <path pathLength="100" d="M18 50 H102" />
      <circle cx="52" cy="72" r="9" pathLength="100" />
      <circle cx="78" cy="72" r="9" pathLength="100" />
      <path pathLength="100" d="M34 34 L28 20 M52 34 L46 20 M70 34 L64 20 M88 34 L82 20" />
    </g>
  );
}

const VARIANTS: Record<EmblemVariant, ReactNode> = {
  reviver: <Reviver />,
  espigao: <Espigao />,
  bumba: <Bumba />,
  reggae: <Reggae />,
  teatro: <Teatro />,
  museu: <Museu />,
  gastronomia: <Gastronomia />,
  tambor: <Tambor />,
  samba: <Samba />,
  feirinha: <Feirinha />,
  cinema: <Cinema />,
};

/** Emblema compacto de cada categoria, usado em chips e selos de card. */
const BY_CATEGORY: Record<EventCategory, EmblemVariant> = {
  bumba: "bumba",
  musica: "reggae",
  teatro: "teatro",
  gastronomia: "gastronomia",
  museu: "museu",
  tambor: "tambor",
  samba: "samba",
  orla: "espigao",
  feirinha: "feirinha",
  cinema: "cinema",
};

export function emblemForCategory(
  category: string | null | undefined,
): EmblemVariant {
  const normalized = normalizeCategory(category);
  return normalized ? BY_CATEGORY[normalized] : "reviver";
}

interface CultureEmblemProps {
  variant: EmblemVariant;
  active?: boolean;
  className?: string;
  /** `sm` = 22px, para chips e selos de card. */
  size?: "sm" | "md";
}

/**
 * Micro-ilustração de traço para cada rolê em destaque. A animação só roda
 * quando o item está ativo (hover/focus) ou quando o CSS do card/chip marca
 * o emblema, então não há custo parado.
 */
export function CultureEmblem({
  variant,
  active = false,
  className = "",
  size = "md",
}: CultureEmblemProps) {
  return (
    <span
      className={`emblem emblem--${variant}${size === "sm" ? " emblem--sm" : ""} ${
        active ? "is-active" : ""
      } ${className}`.trim()}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120">{VARIANTS[variant]}</svg>
    </span>
  );
}

export default CultureEmblem;
