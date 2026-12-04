import { useEffect, useRef } from "react";

const NODE_COUNT = 5;

interface ScrollRouteSvgProps {
  sections: string[];
}

/**
 * Fio de percurso na lateral da Home. O progresso usa stroke-dashoffset
 * (pathLength=1) e os nós acendem quando a seção cruza 55% da viewport.
 * Tudo é atualizado dentro de requestAnimationFrame, sem re-render React.
 */
export function ScrollRouteSvg({ sections }: ScrollRouteSvgProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const nodeRefs = useRef<Array<SVGCircleElement | null>>([]);

  useEffect(() => {
    let frame = 0;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      if (pathRef.current) {
        pathRef.current.style.strokeDashoffset = "0";
      }
      nodeRefs.current.forEach((node) => node?.classList.add("is-on"));
      return;
    }

    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

      if (pathRef.current) {
        pathRef.current.style.strokeDashoffset = String(1 - progress);
      }

      const line = window.innerHeight * 0.55;
      sections.forEach((id, index) => {
        const target = document.getElementById(id);
        const active = target ? target.getBoundingClientRect().top < line : false;
        nodeRefs.current[index]?.classList.toggle("is-on", active);
      });
    };

    const onScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, [sections]);

  return (
    <div className="scroll-route" aria-hidden="true">
      <svg viewBox="0 0 24 600" preserveAspectRatio="none">
        <path className="route-base" d="M12 0 V600" />
        <path
          ref={pathRef}
          className="route-progress"
          d="M12 0 V600"
          pathLength="1"
        />
        {Array.from({ length: NODE_COUNT }).map((_, index) => (
          <circle
            key={index}
            ref={(node) => {
              nodeRefs.current[index] = node;
            }}
            className="route-node"
            cx="12"
            cy={60 + index * 120}
            r="4"
          />
        ))}
      </svg>
    </div>
  );
}

export default ScrollRouteSvg;
