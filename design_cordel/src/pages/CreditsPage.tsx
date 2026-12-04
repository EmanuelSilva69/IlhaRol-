import {
  CIRCUITS,
  GALLERY,
  HERO_PHOTO,
  PORTAL_PHOTO,
  SCENE_PHOTOS,
  SIGNATURE_ITEMS,
  type SlzPhoto,
} from "../data/slzMedia";
import Reveal from "../components/editorial/Reveal";
import { PHOTO_CREDITS } from "../data/photoCredits";

const CREDIT_FALLBACK = "/assets/images/slz/hero-centro-historico.webp";

/** Miniatura com fallback local: nenhum crédito fica com quadro vazio. */
function CreditThumb({ id, alt }: { id: string; alt: string }) {
  return (
    <img
      className="credits-thumb"
      src={`/assets/images/slz/${id}.webp`}
      alt={alt}
      loading="lazy"
      decoding="async"
      fetchPriority="auto"
      onError={(event) => {
        const img = event.currentTarget;
        if (!img.dataset.fallback) {
          img.dataset.fallback = "1";
          img.src = CREDIT_FALLBACK;
        }
      }}
    />
  );
}

const ALL_PHOTOS: SlzPhoto[] = [
  HERO_PHOTO,
  ...SIGNATURE_ITEMS,
  ...CIRCUITS,
  ...SCENE_PHOTOS,
  ...GALLERY,
  PORTAL_PHOTO,
];

const CAPTION_BY_ID = new Map(
  ALL_PHOTOS.map((photo) => [photo.id, photo.caption]),
);

function placeName(id: string, fallback: string): string {
  const caption = CAPTION_BY_ID.get(id);
  if (!caption) {
    return fallback.replace(/\.[^.]+$/, "");
  }
  return caption.split(" · ")[0];
}

export function CreditsPage() {
  return (
    <section className="credits-page" aria-labelledby="credits-title">
      <p className="eyebrow">Créditos</p>
      <h1 id="credits-title" className="credits-title">
        Fotos da ilha
      </h1>
      <p className="credits-intro">
        As {PHOTO_CREDITS.length} fotos deste site vêm do Wikimedia Commons
        sob licenças livres. Cada imagem mantém o crédito do autor e o link
        para a página original; consulte a licença antes de reutilizar.
      </p>

      <Reveal as="ul" className="credits-grid" stagger={30}>
        {PHOTO_CREDITS.map((photo) => (
          <li key={photo.id} className="credits-card">
            <CreditThumb id={photo.id} alt={placeName(photo.id, photo.title)} />

            <div className="credits-body">
              <p className="credits-place">
                {placeName(photo.id, photo.title)}
              </p>
              <p className="credits-author">{photo.author}</p>

              <div className="credits-meta">
                {photo.licenseUrl ? (
                  <a
                    className="credits-license"
                    href={photo.licenseUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    {photo.license}
                  </a>
                ) : (
                  <span className="credits-license">{photo.license}</span>
                )}

                <a
                  className="credits-source"
                  href={photo.source}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  Original ↗
                </a>
              </div>
            </div>
          </li>
        ))}
      </Reveal>
    </section>
  );
}

export default CreditsPage;
