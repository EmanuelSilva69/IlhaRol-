import { useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789°·'\"NSEW-/";

interface ScrambleMetaProps {
  text: string;
  className?: string;
  /** Dispara no primeiro reveal (padrão) ou só no hover. */
  trigger?: "view" | "hover";
  duration?: number;
}

/**
 * Embaralhamento curto de metadados técnicos (coordenadas, selos, contadores).
 * Nunca é aplicado a textos longos de leitura.
 */
export function ScrambleMeta({
  text,
  className = "",
  trigger = "view",
  duration = 240,
}: ScrambleMetaProps) {
  const [display, setDisplay] = useState(text);
  const ref = useRef<HTMLSpanElement | null>(null);
  const frameRef = useRef(0);
  const startedRef = useRef(false);

  useEffect(() => {
    setDisplay(text);
    startedRef.current = false;
  }, [text]);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) {
      setDisplay(text);
      return;
    }

    const run = () => {
      if (startedRef.current) {
        return;
      }
      startedRef.current = true;

      const start = performance.now();
      let last = 0;

      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        // Atualiza a cada ~45ms para não martelar o React.
        if (now - last > 45 || progress === 1) {
          last = now;
          setDisplay(
            progress === 1
              ? text
              : text
                  .split("")
                  .map((char) =>
                    char === " " || Math.random() > progress
                      ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
                      : char,
                  )
                  .join(""),
          );
        }
        if (progress < 1) {
          frameRef.current = requestAnimationFrame(tick);
        }
      };

      frameRef.current = requestAnimationFrame(tick);
    };

    if (trigger === "hover") {
      const onEnter = () => run();
      node.addEventListener("mouseenter", onEnter, { once: true });
      node.addEventListener("focus", onEnter, { once: true });
      return () => {
        node.removeEventListener("mouseenter", onEnter);
        node.removeEventListener("focus", onEnter);
        cancelAnimationFrame(frameRef.current);
      };
    }

    if (typeof IntersectionObserver === "undefined") {
      run();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          run();
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frameRef.current);
    };
  }, [text, trigger, duration]);

  return (
    <span ref={ref} className={`scramble ${className}`.trim()}>
      {display}
    </span>
  );
}

export default ScrambleMeta;
