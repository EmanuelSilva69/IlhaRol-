import { HERO_PHOTO } from "../../data/slzMedia";
import IslandStampSvg from "../svg/IslandStampSvg";
import RollingText from "../typography/RollingText";
import ScrambleMeta from "../typography/ScrambleMeta";
import SplitText from "../typography/SplitText";
import Photo from "./Photo";

export function Hero() {
  return (
    <section className="hero hero--split" aria-labelledby="hero-title">
      <div className="hero-copy-col">
        <div className="hero-inner">
          <p className="eyebrow">Agenda cultural · São Luís do Maranhão</p>

          <SplitText
            as="h1"
            id="hero-title"
            className="hero-title"
            text="IlhaRolê"
            split="chars"
            delay={140}
            stagger={28}
          />

          <p className="hero-lede">
            <strong>A ilha tem pulso.</strong> Ele bate no azulejo do Centro
            Histórico, na matraca do bumba e no grave das radiolas. Descubra os
            rolês de São Luís e marque presença.
          </p>

          <div className="hero-actions">
            <a className="hero-cta" href="#/feed">
              <RollingText hover="Ver a agenda">Explorar a ilha</RollingText>
              <span aria-hidden="true">↗</span>
            </a>
            <a className="hero-map-link" href="#/mapa">
              Ver mapa
            </a>
            <IslandStampSvg />
          </div>
        </div>

        <div className="hero-foot mono">
          <span>01 · São Luís, MA</span>
          <ScrambleMeta text="Mapa ao vivo · 10 categorias" />
          <span>Role para descobrir ↓</span>
        </div>
      </div>

      <Photo
        src={HERO_PHOTO.src}
        alt={HERO_PHOTO.alt}
        tone={HERO_PHOTO.tone}
        aspect="auto"
        className="hero-photo"
        priority
      />
    </section>
  );
}

export default Hero;
