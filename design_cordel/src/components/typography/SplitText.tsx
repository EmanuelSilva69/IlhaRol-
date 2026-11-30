import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

interface SplitTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  split?: "chars" | "words";
  /** Atraso base em ms antes do primeiro fragmento. */
  delay?: number;
  /** Stagger entre fragmentos em ms. */
  stagger?: number;
  id?: string;
  children?: ReactNode;
}

/**
 * Título com revelação mascarada: cada letra/palavra sobe de dentro de um
 * wrapper com overflow hidden. Anima apenas transform e opacity.
 */
export function SplitText({
  text,
  as: Tag = "span",
  className = "",
  split = "words",
  delay = 0,
  stagger = 28,
  id,
  children,
}: SplitTextProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) {
      return;
    }

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reduced) {
      setVisible(true);
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );

    observer.observe(node);
    // O hero já nasce visível; o observer só cobre o restante.
    const fallback = window.setTimeout(() => setVisible(true), 120);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  const pieces =
    split === "chars"
      ? Array.from(text)
      : text.split(/(\s+)/).filter((part) => part.length > 0);

  let pieceIndex = 0;

  return (
    <Tag
      ref={rootRef as never}
      id={id}
      className={`split-text ${visible ? "is-in" : ""} ${className}`.trim()}
      aria-label={text}
    >
      {pieces.map((piece, index) => {
        if (/^\s+$/.test(piece)) {
          return <span key={`space-${index}`}> </span>;
        }

        const order = pieceIndex;
        pieceIndex += 1;

        return (
          <span className="split-mask" aria-hidden="true" key={`${piece}-${index}`}>
            <span
              className="split-piece"
              style={
                {
                  "--i": order,
                  transitionDelay: `${delay + order * stagger}ms`,
                } as CSSProperties
              }
            >
              {piece}
            </span>
          </span>
        );
      })}
      {children}
    </Tag>
  );
}

export default SplitText;
