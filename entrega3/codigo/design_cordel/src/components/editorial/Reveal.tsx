import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type ReactElement,
  type ReactNode,
} from "react";

/** Tempo máximo escondido: se o observer não responder, o conteúdo aparece. */
const FALLBACK_MS = 900;

type RevealStyle = CSSProperties & Record<`--${string}`, string>;

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Atraso base em ms antes do primeiro item. */
  delay?: number;
  /** Intervalo em ms entre itens revelados em sequência. */
  stagger?: number;
  as?: ElementType;
}

function canAnimate(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  if (typeof IntersectionObserver === "undefined") {
    return false;
  }

  return !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}

/**
 * Revelação no scroll com entrada escalonada. Nasce visível sempre que o
 * navegador não suporta IntersectionObserver, quando o sistema pede movimento
 * reduzido ou se o observer não disparar dentro de 900 ms — nada fica
 * invisível por dependência de scroll.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  stagger = 0,
  as: Tag = "div",
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  // Sem `stagger` o componente é só um wrapper: nada é escondido.
  const animate = stagger > 0;
  const [state, setState] = useState<"armed" | "in">(() =>
    animate && canAnimate() ? "armed" : "in",
  );

  useEffect(() => {
    if (state === "in") {
      return;
    }

    const node = ref.current;
    if (!node) {
      setState("in");
      return;
    }

    const fallback = window.setTimeout(() => setState("in"), FALLBACK_MS);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("in");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 },
    );

    observer.observe(node);

    return () => {
      window.clearTimeout(fallback);
      observer.disconnect();
    };
  }, [state]);

  const items = stagger
    ? Children.map(children, (child, index) => {
        if (!isValidElement(child)) {
          return child;
        }

        const element = child as ReactElement<{ style?: RevealStyle }>;
        const capped = Math.min(index, 11);

        return cloneElement(element, {
          style: {
            ...(element.props.style ?? {}),
            "--reveal-index": String(capped),
          },
        });
      })
    : children;

  return (
    <Tag
      ref={ref}
      data-reveal-state={state}
      className={className ? `reveal ${className}` : "reveal"}
      style={
        {
          "--reveal-step": `${stagger}ms`,
          "--reveal-base": `${delay}ms`,
        } as RevealStyle
      }
    >
      {items}
    </Tag>
  );
}

export default Reveal;
