import type { ReactNode } from "react";

export type EmblemVariant =
  | "reviver"
  | "espigao"
  | "bumba"
  | "reggae"
  | "teatro";

function Reviver() {
  return (
    <g
      className="emblem-draw"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
    >
      <path
        pathLength="100"
        d="M60 8 L72 34 L98 22 L86 48 L112 60 L86 72 L98 98 L72 86 L60 112 L48 86 L22 98 L34 72 L8 60 L34 48 L22 22 L48 34 Z"
      />
      <circle cx="60" cy="60" r="18" pathLength="100" />
      <path pathLength="100" d="M60 42 V78 M42 60 H78" />
      <path
        pathLength="100"
        opacity="0.55"
        d="M48 48 L72 72 M72 48 L48 72"
      />
    </g>
  );
}

function Espigao() {
  return (
    <>
      <g
        className="emblem-sun"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      >
        <circle cx="60" cy="52" r="16" />
        <path d="M60 24 V14 M60 90 V80 M32 52 H22 M98 52 H88" />
        <path d="M40 32 L33 25 M80 72 L87 79 M80 32 L87 25 M40 72 L33 79" />
      </g>
      <g
        className="emblem-horizon"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      >
        <path d="M14 78 H106" />
        <path d="M20 88 H100" />
        <path d="M28 98 H92" />
      </g>
    </>
  );
}

function Bumba() {
  return (
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path
        className="ribbon ribbon-1"
        d="M18 44 C38 26 52 62 70 44 C88 26 102 62 120 44"
      />
      <path
        className="ribbon ribbon-2"
        d="M18 62 C38 44 52 80 70 62 C88 44 102 80 120 62"
      />
      <path
        className="ribbon ribbon-3"
        d="M18 80 C38 62 52 98 70 80 C88 62 102 98 120 80"
      />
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
    <g
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        className="emblem-arch"
        pathLength="100"
        d="M24 100 V54 C24 34 40 20 60 20 C80 20 96 34 96 54 V100"
      />
      <path
        className="curtain curtain-left"
        d="M33 100 V52 C33 42 39 33 47 28 V100"
      />
      <path
        className="curtain curtain-right"
        d="M87 100 V52 C87 42 81 33 73 28 V100"
      />
      <path className="stage-line" d="M16 100 H104" />
    </g>
  );
}

const VARIANTS: Record<EmblemVariant, ReactNode> = {
  reviver: <Reviver />,
  espigao: <Espigao />,
  bumba: <Bumba />,
  reggae: <Reggae />,
  teatro: <Teatro />,
};

interface CultureEmblemProps {
  variant: EmblemVariant;
  active?: boolean;
  className?: string;
}

/**
 * Micro-ilustração de traço para cada rolê em destaque. A animação só roda
 * quando o item está ativo (hover/focus), então não há custo parado.
 */
export function CultureEmblem({
  variant,
  active = false,
  className = "",
}: CultureEmblemProps) {
  return (
    <span
      className={`emblem emblem--${variant} ${active ? "is-active" : ""} ${className}`.trim()}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120">{VARIANTS[variant]}</svg>
    </span>
  );
}

export default CultureEmblem;
