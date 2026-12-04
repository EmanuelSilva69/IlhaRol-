import type { ProfileReviewEntry } from "./profileCatalog";
import { starsFor } from "./profileCatalog";
import { ProfileEmptyState, ProfileSectionHeader } from "./ProfileBlocks";

interface ProfileReviewsTabProps {
  reviews: ProfileReviewEntry[];
}

/** Aba "Avaliações": histórico do que o usuário já registrou. */
export function ProfileReviewsTab({ reviews }: ProfileReviewsTabProps) {
  return (
    <div>
      <ProfileSectionHeader
        title={`Minhas avaliações (${reviews.length})`}
        description="Notas e comentários que você registrou em eventos já realizados."
      />

      {reviews.length === 0 ? (
        <ProfileEmptyState
          title="Nenhuma avaliação registrada"
          description="A avaliação fica disponível apenas em eventos com situação REALIZADO."
          actionHref="#/evento/gastronomia-2"
          actionLabel="Ver evento realizado"
        />
      ) : (
        <div className="profile-list">
          {reviews.map(({ event, review }) => (
            <article key={review.id} className="profile-card">
              <div className="profile-card__head">
                <a
                  href={`#/evento/${event.id}`}
                  className="profile-card__link"
                >
                  {event.title}
                </a>
                <span className="profile-chip profile-chip--warm">
                  {review.rating}/5 · {starsFor(review.rating)}
                </span>
              </div>

              <p className="profile-card__comment">{review.comment}</p>
              <p className="profile-card__stamp">
                Registrada em {review.createdAt}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProfileReviewsTab;
