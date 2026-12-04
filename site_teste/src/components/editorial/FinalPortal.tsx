import { PORTAL_PHOTO } from "../../data/slzMedia";
import IslandStampSvg from "../svg/IslandStampSvg";
import Photo from "./Photo";

export function FinalPortal() {
  return (
    <section className="portal" id="portal" aria-labelledby="portal-title">
      <Photo
        src={PORTAL_PHOTO.src}
        alt={PORTAL_PHOTO.alt}
        tone={PORTAL_PHOTO.tone}
        aspect="auto"
        className="portal-photo"
        caption={PORTAL_PHOTO.caption}
      />

      <div className="portal-inner">
        <p className="eyebrow">07 · O próximo rolê</p>
        <h2 id="portal-title" className="portal-title">
          O próximo rolê começa agora
        </h2>
        <div className="portal-actions">
          <a className="portal-link" href="#/mapa">
            Abrir o mapa da ilha <span aria-hidden="true">↗</span>
          </a>
          <IslandStampSvg />
        </div>
      </div>
    </section>
  );
}

export default FinalPortal;
