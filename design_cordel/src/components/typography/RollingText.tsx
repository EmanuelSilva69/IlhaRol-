import type { ReactNode } from "react";

interface RollingTextProps {
  children: ReactNode;
  /** Texto alternativo que entra no hover (padrão: o mesmo conteúdo). */
  hover?: ReactNode;
  className?: string;
}

/**
 * Efeito de letreiro: duas camadas empilhadas dentro de um recorte. No hover a
 * primeira sobe e a segunda entra por baixo. Só transform é animado.
 */
export function RollingText({ children, hover, className = "" }: RollingTextProps) {
  return (
    <span className={`rolling ${className}`.trim()}>
      <span className="rolling__layer rolling__layer--base">{children}</span>
      <span className="rolling__layer rolling__layer--alt" aria-hidden="true">
        {hover ?? children}
      </span>
    </span>
  );
}

export default RollingText;
