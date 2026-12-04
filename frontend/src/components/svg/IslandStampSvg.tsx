import { useEffect, useId, useRef } from "react";

interface IslandStampSvgProps {
  className?: string;
  label?: string;
}

const MAX_SHIFT = 5;

/**
 * Selo circular editorial. O texto gira devagar por CSS e a seta interna
 * responde ao cursor com um deslocamento magnético curto (máx. 5px).
 */
export function IslandStampSvg({
  className = "",
  label = "São Luís, ilha do amor, agenda cultural",
}: IslandStampSvgProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const arrowRef = useRef<SVGGElement>(null);
  const rawId = useId();
  const pathId = `stamp-path-${rawId.replace(/[:]/g, "")}`;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (
      !wrapper ||
      (typeof window.matchMedia === "function" &&
        (window.matchMedia("(pointer: coarse)").matches ||
          window.matchMedia("(prefers-reduced-motion: reduce)").matches))
    ) {
      return;
    }

    const move = (event: PointerEvent) => {
      const rect = wrapper.getBoundingClientRect();
      const x = ((event.clientX - (rect.left + rect.width / 2)) / rect.width) * 14;
      const y = ((event.clientY - (rect.top + rect.height / 2)) / rect.height) * 14;
      const clamp = (value: number) =>
        Math.max(-MAX_SHIFT, Math.min(MAX_SHIFT, value));
      arrowRef.current?.style.setProperty(
        "transform",
        `translate(${clamp(x)}px, ${clamp(y)}px)`,
      );
    };

    const leave = () => {
      arrowRef.current?.style.setProperty("transform", "translate(0, 0)");
    };

    wrapper.addEventListener("pointermove", move);
    wrapper.addEventListener("pointerleave", leave);
    return () => {
      wrapper.removeEventListener("pointermove", move);
      wrapper.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div className={`island-stamp ${className}`.trim()} ref={wrapperRef}>
      <svg viewBox="0 0 120 120" role="img" aria-label={label}>
        <defs>
          <path
            id={pathId}
            d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0"
          />
        </defs>

        <g className="stamp-ring" aria-hidden="true">
          <text>
            <textPath href={`#${pathId}`} startOffset="0">
              SÃO LUÍS · ILHA DO AMOR · AGENDA CULTURAL ·
            </textPath>
          </text>
        </g>

        <circle className="stamp-orbit" cx="60" cy="60" r="27" />
        <g className="stamp-arrow" ref={arrowRef} aria-hidden="true">
          <path d="M60 42 L70 68 L60 63 L50 68 Z" />
        </g>
      </svg>
    </div>
  );
}

export default IslandStampSvg;
