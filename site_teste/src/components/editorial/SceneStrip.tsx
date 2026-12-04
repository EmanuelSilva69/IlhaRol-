import { SCENE_PHOTOS } from "../../data/slzMedia";
import Photo from "./Photo";
import Reveal from "./Reveal";

export function SceneStrip() {
  return (
    <section className="section scene" id="cena" aria-labelledby="scene-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">05 · Cena independente</p>
          <h2 id="scene-title" className="section-title">
            Construindo a cena local
          </h2>
          <p className="section-sub">
            Feiras criativas, saraus, rodas de tambor e coletivos que ocupam a
            cidade com cultura gratuita. A ilha se faz no encontro.
          </p>
        </Reveal>
      </div>

      <div
        className="scene-strip"
        tabIndex={0}
        aria-label="Fotos da cena cultural independente de São Luís"
      >
        {SCENE_PHOTOS.map((item) => (
          <Photo
            key={item.id}
            src={item.src}
            alt={item.alt}
            tone={item.tone}
            aspect="4/5"
            className="scene-photo"
            caption={item.caption}
          />
        ))}
      </div>

      <div className="container scene-foot">
        <p className="scene-copy">
          Você organiza um sarau, uma feira, uma roda ou uma ocupação? Publique
          no IlhaRolê e alcance quem está procurando o próximo rolê.
        </p>
        <a className="btn-primary" href="#/organizador">
          Enviar meu rolê <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}

export default SceneStrip;
