import { useEffect, useRef, useState, type ReactNode } from "react";

import type { PhotoTone } from "../../data/slzMedia";

interface PhotoProps {
  src: string;
  alt: string;
  tone?: PhotoTone;
  aspect?: string;
  className?: string;
  priority?: boolean;
  caption?: string;
  children?: ReactNode;
}

/** Última rede de segurança: sempre existe no repositório. */
const FALLBACK_SRC = "/assets/images/slz/hero-centro-historico.webp";

/**
 * Foto com proporção fixa e carregamento garantido.
 *
 * Estratégia:
 * 1. Hero e banner do evento carregam imediatamente; o restante usa lazy,
 *    para não baixar 5 MB de fotos antes da primeira dobra.
 * 2. Se o arquivo falhar, tenta uma única vez o fallback local antes de
 *    desenhar o placeholder temático.
 * 3. O estado de erro é reiniciado quando `src` muda, então um card que troca
 *    de foto nunca fica preso no placeholder.
 */
export function Photo({
  src,
  alt,
  tone = "night",
  aspect = "4/3",
  className = "",
  priority = false,
  caption,
  children,
}: PhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [useFallback, setUseFallback] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setFailedSrc(null);
    setUseFallback(false);
  }, [src]);

  // Se a imagem já estiver em cache antes do React montar, o onLoad não dispara;
  // nada depende dele, mas conferimos para não manter estado de erro antigo.
  useEffect(() => {
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth > 0 && failedSrc) {
      setFailedSrc(null);
    }
  }, [failedSrc]);

  const primary = src || FALLBACK_SRC;
  const resolved = useFallback || !src ? FALLBACK_SRC : primary;
  const showImage = failedSrc !== resolved;

  return (
    <figure
      className={`photo ${className}`.trim()}
      data-tone={tone}
      style={{ aspectRatio: aspect }}
      role={showImage ? undefined : "img"}
      aria-label={showImage ? undefined : alt}
    >
      {showImage ? (
        <img
          ref={imgRef}
          src={resolved}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onLoad={(event) => {
            // Decodifica já no carregamento. Sem isso, navegadores adiam a
            // decodificação de imagens fora da viewport e uma rolagem rápida
            // (ou um screenshot de página inteira) mostra o quadro vazio.
            void event.currentTarget.decode?.().catch(() => {});
          }}
          onError={() => {
            if (!useFallback) {
              setUseFallback(true);
              return;
            }
            setFailedSrc(resolved);
          }}
        />
      ) : (
        <span className="photo-placeholder" aria-hidden="true" />
      )}

      {!showImage && caption ? (
        <span className="photo-caption" aria-hidden="true">
          {caption}
        </span>
      ) : null}

      {children}
    </figure>
  );
}

export default Photo;
