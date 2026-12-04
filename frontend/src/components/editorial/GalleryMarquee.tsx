import { useEffect, useRef, useState } from "react";

import {
  GALLERY,
  TICKER_NEIGHBORHOODS,
  TICKER_PLACES,
  type GalleryItem,
} from "../../data/slzMedia";
import Modal from "./Modal";
import Photo from "./Photo";

const REEL_GROUPS = [GALLERY, GALLERY];

export function GalleryMarquee() {
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const rootRef = useRef<HTMLElement | null>(null);
  const close = () => setSelected(null);

  // Inclinação reativa ao scroll nas duas faixas, com damping. O valor vai
  // para uma variável CSS que entra no keyframes do ticker, limitado a ±4°.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) {
      return;
    }

    let lastY = window.scrollY;
    let skew = 0;
    let target = 0;
    let frame = 0;
    let running = false;

    const tick = () => {
      skew += (target - skew) * 0.14;
      target *= 0.9;

      if (Math.abs(skew) < 0.02 && Math.abs(target) < 0.02) {
        skew = 0;
        target = 0;
        root.style.setProperty("--ticker-skew", "0deg");
        running = false;
        return;
      }

      root.style.setProperty("--ticker-skew", `${skew.toFixed(2)}deg`);
      frame = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastY;
      lastY = currentY;
      target = Math.max(-4, Math.min(4, delta * 0.16));

      if (!running) {
        running = true;
        frame = requestAnimationFrame(tick);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      root.style.removeProperty("--ticker-skew");
    };
  }, []);

  return (
    <section
      ref={rootRef}
      className="section gallery"
      id="galeria"
      aria-labelledby="gallery-title"
    >
      <div className="container">
        <div className="section-head">
          <p className="eyebrow">06 · Galeria</p>
          <h2 id="gallery-title" className="section-title">
            A ilha em movimento
          </h2>
          <p className="section-sub">
            Um giro por lugares que explicam São Luís: o casarão, a rua, o
            porto e a festa. Passe o mouse para pausar e clique para abrir o
            detalhe.
          </p>
        </div>
      </div>

      <div className="reel" aria-label="Galeria de fotos da ilha">
        <div className="reel-track">
          {REEL_GROUPS.map((group, groupIndex) => (
            <ul
              className="reel-group"
              key={`reel-${groupIndex}`}
              aria-hidden={groupIndex === 1 ? true : undefined}
            >
              {group.map((item) => (
                <li className="reel-item" key={`${groupIndex}-${item.id}`}>
                  <button
                    type="button"
                    className="reel-card"
                    onClick={() => setSelected(item)}
                    tabIndex={groupIndex === 1 ? -1 : 0}
                    aria-label={`Abrir ${item.title}`}
                  >
                    <Photo
                      src={item.src}
                      alt={item.alt}
                      tone={item.tone}
                      aspect="3/4"
                    />
                    <span className="reel-caption">{item.caption}</span>
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...TICKER_NEIGHBORHOODS, ...TICKER_NEIGHBORHOODS].map(
            (neighborhood, index) => (
              <span key={`bairro-${index}`}>{neighborhood}</span>
            ),
          )}
        </div>
      </div>

      <div className="ticker ticker--right" aria-hidden="true">
        <div className="ticker-track">
          {[...TICKER_PLACES, ...TICKER_PLACES].map((place, index) => (
            <span key={`ponto-${index}`}>{place}</span>
          ))}
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={close}
        label={selected ? selected.title : "Detalhes da galeria"}
      >
        {selected ? (
          <div className="modal-body">
            <Photo
              src={selected.src}
              alt={selected.alt}
              tone={selected.tone}
              aspect="4/3"
              priority
            />

            <div className="modal-text">
              <p className="modal-meta">{selected.place}</p>
              <h3 className="modal-title">{selected.title}</h3>
              <p className="modal-desc">{selected.description}</p>

              {selected.href ? (
                <a className="btn-primary" href={selected.href} onClick={close}>
                  Ver evento <span aria-hidden="true">↗</span>
                </a>
              ) : null}

              <button type="button" className="modal-close" onClick={close}>
                Fechar
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </section>
  );
}

export default GalleryMarquee;
