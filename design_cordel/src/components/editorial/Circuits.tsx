import { CIRCUITS } from "../../data/slzMedia";
import Photo from "./Photo";
import Reveal from "./Reveal";

export function Circuits() {
  return (
    <section className="section circuits" id="circuitos" aria-labelledby="circuits-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">04 · Circuitos da ilha</p>
          <h2 id="circuits-title" className="section-title">
            Seis circuitos para atravessar a cidade
          </h2>
          <p className="section-sub">
            Cada circuito reúne lugares, cenas e eventos que conversam entre si.
            Escolha por onde começar; o mapa mostra o resto.
          </p>
        </Reveal>

        <div className="circuits-grid">
          {CIRCUITS.map((item) => (
            <a key={item.id} className="circuit-card" href={item.href}>
              <Photo
                src={item.src}
                alt={item.alt}
                tone={item.tone}
                aspect="4/5"
              />
              <div className="circuit-body">
                <span className="circuit-tag">{item.tag}</span>
                <h3 className="circuit-title">{item.title}</h3>
                <p className="circuit-desc">{item.description}</p>
              </div>
            </a>
          ))}
        </div>

        <div className="circuits-foot">
          <a className="btn-primary" href="#/mapa">
            Ver todos no mapa <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export default Circuits;
