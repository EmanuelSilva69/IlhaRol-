import type { ElementType, ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: ElementType;
}

/**
 * Wrapper sem animação de entrada. O conteúdo nasce visível — sem
 * observers, sem deslocamento e sem o efeito de "reveal" de template.
 */
export function Reveal({
  children,
  className = "",
  as: Tag = "div",
}: RevealProps) {
  return <Tag className={className}>{children}</Tag>;
}

export default Reveal;
