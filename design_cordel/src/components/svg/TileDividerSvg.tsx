import { useEffect, useId, useRef } from "react";

/**
 * Faixa de azulejaria entre a seção clara e a escura. O padrão desliza na
 * horizontal conforme o scroll, com deslocamento pequeno para não competir
 * com a leitura.
 */
export function TileDividerSvg() {
  const patternRef = useRef<SVGPatternElement>(null);
  const rawId = useId();
  const patternId = `tile-${rawId.replace(/[:]/g, "")}`;

  useEffect(() => {
    let frame = 0;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      patternRef.current?.setAttribute("patternTransform", "translate(0 0)");
      return;
    }

    const update = () => {
      frame = 0;
      const offset = -((window.scrollY * 0.06) % 64);
      patternRef.current?.setAttribute(
        "patternTransform",
        `translate(${offset} 0)`,
      );
    };

    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  return (
    <div className="tile-divider" aria-hidden="true">
      <svg viewBox="0 0 256 56" preserveAspectRatio="none">
        <defs>
          <pattern
            id={patternId}
            ref={patternRef}
            width="64"
            height="56"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              opacity="0.7"
            >
              <path d="M32 4 L40 16 L52 12 L48 24 L60 32 L48 40 L52 52 L40 48 L32 60 L24 48 L12 52 L16 40 L4 32 L16 24 L12 12 L24 16 Z" />
              <circle cx="32" cy="32" r="7" />
              <path d="M0 0 L8 8 M64 0 L56 8 M0 56 L8 48 M64 56 L56 48" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

export default TileDividerSvg;
