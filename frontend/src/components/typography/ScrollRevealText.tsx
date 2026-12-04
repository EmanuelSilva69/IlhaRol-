import { useEffect, useRef } from "react";

interface ScrollRevealTextProps {
  text: string;
  /** Trecho que ganha o sublinhado desenhado ao final. */
  highlight?: string;
  id?: string;
  className?: string;
}

/**
 * Manifesto com preenchimento guiado pelo scroll: as palavras nascem em tinta
 * fantasma e acendem conforme a seção atravessa a viewport. O sublinhado SVG é
 * desenhado com stroke-dashoffset quando o texto termina de preencher.
 */
export function ScrollRevealText({
  text,
  highlight,
  id,
  className = "",
}: ScrollRevealTextProps) {
  const rootRef = useRef<HTMLHeadingElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const hasHighlight = Boolean(highlight && text.includes(highlight));
  const [beforeText, afterText] = hasHighlight
    ? text.split(highlight as string)
    : [text, ""];

  const beforeWords = beforeText.split(" ").filter(Boolean);
  const highlightWords = hasHighlight
    ? (highlight as string).split(" ").filter(Boolean)
    : [];
  const afterWords = afterText.split(" ").filter(Boolean);
  const total = beforeWords.length + highlightWords.length + afterWords.length;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const words = wordRefs.current.filter(Boolean) as HTMLSpanElement[];

    if (reduced) {
      words.forEach((word) => {
        word.style.opacity = "1";
        word.style.filter = "none";
      });
      root.dataset.complete = "true";
      return;
    }

    let frame = 0;
    let ticking = false;

    const paint = () => {
      ticking = false;
      const rect = root.getBoundingClientRect();
      const viewport = window.innerHeight;
      // O preenchimento fecha quando o bloco chega perto do centro da tela,
      // não no topo: assim o sublinhado aparece com o manifesto ainda inteiro
      // à vista, em vez de só quando ele já está saindo de cena.
      const start = viewport * 0.9;
      const end = viewport * 0.42;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));

      words.forEach((word, index) => {
        const local = progress * total * 1.08 - index;
        const amount = Math.min(1, Math.max(0, local));
        const opacity = 0.16 + 0.84 * amount;
        if (word.style.opacity !== opacity.toFixed(3)) {
          word.style.opacity = opacity.toFixed(3);
        }
      });

      root.dataset.complete = progress > 0.9 ? "true" : "false";
    };

    const onScroll = () => {
      if (ticking) {
        return;
      }
      ticking = true;
      frame = requestAnimationFrame(paint);
    };

    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [total]);

  let wordIndex = 0;

  const renderWords = (words: string[]) =>
    words.map((word) => {
      const order = wordIndex;
      wordIndex += 1;
      return (
        <span
          key={`${word}-${order}`}
          ref={(node) => {
            wordRefs.current[order] = node;
          }}
          className="reveal-word"
        >
          {word}{" "}
        </span>
      );
    });

  return (
    <h2
      id={id}
      ref={rootRef}
      className={`scroll-reveal-text ${className}`.trim()}
      aria-label={text}
    >
      {renderWords(beforeWords)}
      {highlightWords.length > 0 ? (
        <span className="reveal-highlight" aria-hidden="true">
          {renderWords(highlightWords)}
          <svg
            className="reveal-underline"
            viewBox="0 0 240 12"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M2 8 C 38 2, 72 13, 108 7 S 178 2, 238 8"
              pathLength={1}
            />
          </svg>
        </span>
      ) : null}
      {renderWords(afterWords)}
    </h2>
  );
}

export default ScrollRevealText;
