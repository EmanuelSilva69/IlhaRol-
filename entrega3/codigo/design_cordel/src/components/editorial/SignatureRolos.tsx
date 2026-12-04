import { useState } from "react";

import { SIGNATURE_ITEMS } from "../../data/slzMedia";
import CultureEmblem, {
  type EmblemVariant,
} from "../svg/CultureEmblems";
import Photo from "./Photo";
import Reveal from "./Reveal";

const EMBLEM_BY_ID: Record<string, EmblemVariant> = {
  "role-reviver": "reviver",
  "role-espigao": "espigao",
  "role-bumba": "bumba",
  "role-reggae": "reggae",
  "role-teatro": "teatro",
};

export function SignatureRolos() {
  const [active, setActive] = useState(0);

  return (
    <section className="section signature" id="roles" aria-labelledby="roles-title">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">02 · Rolês em destaque</p>
          <h2 id="roles-title" className="section-title">
            Cinco jeitos de sentir a ilha
          </h2>
          <p className="section-sub">
            Uma seleção editorial do que faz São Luís acontecer: patrimônio,
            mar, tradição e a noite que inventa o próximo encontro.
          </p>
        </Reveal>

        <div className="signature-grid">
          <ol className="signature-list">
            {SIGNATURE_ITEMS.map((item, index) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={`signature-item ${
                    active === index ? "is-active" : ""
                  }`}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                >
                  <span className="signature-index mono">{item.index}</span>

                  <span className="signature-body">
                    <span className="signature-title">{item.title}</span>
                    <span className="signature-meta mono">
                      {item.meta.join(" · ")}
                    </span>
                    <span className="signature-desc">{item.description}</span>
                  </span>

                  <span className="signature-arrow" aria-hidden="true">
                    ↗
                  </span>

                  <Photo
                    src={item.src}
                    alt={item.alt}
                    tone={item.tone}
                    aspect="16/10"
                    className="signature-thumb"
                    caption={item.caption}
                  />
                </a>
              </li>
            ))}
          </ol>

          <aside className="signature-preview" aria-hidden="true">
            <div className="signature-preview-frame">
              {SIGNATURE_ITEMS.map((item, index) => (
                <Photo
                  key={item.id}
                  src={item.src}
                  alt=""
                  tone={item.tone}
                  aspect="4/5"
                  className={`signature-preview-photo ${
                    active === index ? "is-active" : ""
                  }`}
                />
              ))}

              {SIGNATURE_ITEMS.map((item, index) => (
                <span
                  key={`emblem-${item.id}`}
                  className={`signature-preview-emblem ${
                    active === index ? "is-shown" : ""
                  }`}
                >
                  <CultureEmblem
                    variant={EMBLEM_BY_ID[item.id]}
                    active={active === index}
                  />
                </span>
              ))}
            </div>

            <p className="signature-preview-caption">
              {SIGNATURE_ITEMS[active].meta.join(" · ")}
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default SignatureRolos;
