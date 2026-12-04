import { useEffect, useState } from "react";

const SESSION_KEY = "ilharole:preloaded";
const COUNT_MS = 700;
const EXIT_MS = 380;

type Phase = "idle" | "count" | "exit" | "done";

function shouldRun(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return false;
  }

  try {
    return window.sessionStorage.getItem(SESSION_KEY) !== "1";
  } catch {
    return true;
  }
}

/**
 * Preloader de primeira visita: contorno de azulejo desenhado por
 * stroke-dashoffset + contador de 0 a 100 em ~700 ms, saindo com cortina
 * clip-path. Nas visitas seguintes da sessão nem monta.
 */
export function PreloaderSvg() {
  const [phase, setPhase] = useState<Phase>(() =>
    shouldRun() ? "count" : "done",
  );
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (phase !== "count") {
      return;
    }

    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / COUNT_MS);
      setCount(Math.round(progress * 100));

      if (progress < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }

      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* modo privado: mostra de novo na próxima visita */
      }

      setPhase("exit");
      window.setTimeout(() => setPhase("done"), EXIT_MS);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      className={`preloader ${phase === "exit" ? "is-exit" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Carregando o IlhaRolê"
    >
      <svg viewBox="0 0 200 200" className="preloader-mark" aria-hidden="true">
        <circle className="preloader-orbit" cx="100" cy="100" r="78" />
        <path
          className="preloader-trace"
          pathLength="100"
          style={{ strokeDashoffset: 100 - count }}
          d="M100 24 L116 60 L154 44 L138 82 L176 100 L138 118 L154 156 L116 140 L100 176 L84 140 L46 156 L62 118 L24 100 L62 82 L46 44 L84 60 Z"
        />
        <path
          className="preloader-island"
          pathLength="100"
          style={{ strokeDashoffset: 100 - count }}
          d="M56 108 C50 92 62 78 78 80 C88 62 112 62 120 82 C138 80 150 96 142 110 C152 124 136 138 120 132 C110 146 88 146 78 134 C62 138 50 124 56 108 Z"
        />
      </svg>

      <span className="preloader-count mono" aria-hidden="true">
        {String(count).padStart(2, "0")}%
      </span>
    </div>
  );
}

export default PreloaderSvg;
