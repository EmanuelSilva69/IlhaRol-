import { useEffect, useState, type FormEvent } from "react";

import type { CulturalEvent } from "../../types/event";

interface EventReviewsSectionProps {
  event: CulturalEvent;
  isAuthenticated: boolean;
  currentUserId?: string | null;
  onAddReview: (
    eventId: string,
    rating: 1 | 2 | 3 | 4 | 5,
    comment: string,
  ) => void;
}

const RATING_OPTIONS: Array<{ value: 1 | 2 | 3 | 4 | 5; label: string }> = [
  { value: 5, label: "5 ★ · Excelente" },
  { value: 4, label: "4 ★ · Muito bom" },
  { value: 3, label: "3 ★ · Regular" },
  { value: 2, label: "2 ★ · Fraco" },
  { value: 1, label: "1 ★ · Ruim" },
];

/**
 * Avaliações da ficha: formulário disponível apenas para eventos
 * REALIZADOS e bloqueado depois da primeira avaliação do usuário.
 */
export function EventReviewsSection({
  event,
  isAuthenticated,
  currentUserId,
  onAddReview,
}: EventReviewsSectionProps) {
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [ratingFlash, setRatingFlash] = useState(0);

  const alreadyReviewed = Boolean(
    currentUserId
      ? event.reviews.some((review) => review.authorId === currentUserId)
      : false,
  );

  useEffect(() => {
    if (!ratingFlash) {
      return;
    }

    const timer = window.setTimeout(() => setRatingFlash(0), 1600);
    return () => window.clearTimeout(timer);
  }, [ratingFlash]);

  const handleSubmit = (formEvent: FormEvent) => {
    formEvent.preventDefault();

    if (event.status !== "REALIZADO") {
      return;
    }
    if (!isAuthenticated) {
      setFeedback("Entre na sua conta para avaliar este evento.");
      return;
    }
    if (alreadyReviewed) {
      setFeedback("Você já avaliou este evento.");
      return;
    }
    if (!comment.trim()) {
      setFeedback(
        "Informe um comentário textual para registrar sua avaliação.",
      );
      return;
    }

    onAddReview(event.id, rating, comment.trim());
    setComment("");
    setFeedback("Avaliação registrada com sucesso!");
  };

  return (
    <section
      aria-label="Avaliações e comentários do evento"
      className="event-reviews"
    >
      <div className="event-reviews__head">
        <h2 className="event-reviews__title">Avaliações e Comentários</h2>
      </div>

      {event.status !== "REALIZADO" ? (
        <p className="event-note event-note--inline">
          Avaliações abrem após a realização do evento.
        </p>
      ) : !isAuthenticated ? (
        <p className="event-note event-note--inline">
          Entre na sua conta para avaliar este evento.{" "}
          <a className="event-note-link" href="#/login">
            Entrar
          </a>
          .
        </p>
      ) : alreadyReviewed ? (
        <p className="event-note event-note--neutral">
          Você já avaliou este evento. Cada pessoa pode registrar uma avaliação
          por evento.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="event-review-form">
          <h3 className="event-review-form__title">
            Deixe sua avaliação sobre este evento realizado
          </h3>

          <div className="event-review-form__grid">
            <div>
              <label htmlFor="review-rating" className="event-label">
                Nota (1 a 5 estrelas)
              </label>
              <select
                id="review-rating"
                value={rating}
                onChange={(changeEvent) => {
                  setRating(
                    Number(changeEvent.target.value) as 1 | 2 | 3 | 4 | 5,
                  );
                  setRatingFlash((current) => current + 1);
                }}
                className="event-select"
              >
                {RATING_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              {ratingFlash > 0 && (
                <div aria-hidden="true" className="event-rating-stars">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <span
                      key={`${ratingFlash}-${value}`}
                      className={`anim-star ${value <= rating ? "is-filled" : ""}`}
                      style={{ animationDelay: `${(value - 1) * 60}ms` }}
                    >
                      ★
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="review-comment" className="event-label">
                Comentário sobre a experiência
              </label>
              <input
                id="review-comment"
                type="text"
                value={comment}
                onChange={(changeEvent) => setComment(changeEvent.target.value)}
                placeholder="Conte como foi a estrutura, horário e atrações..."
                className="event-input"
              />
            </div>
          </div>

          <button type="submit" className="event-submit">
            Publicar Avaliação
          </button>

          {feedback && (
            <p role="status" className="event-note event-note--success">
              {feedback}
            </p>
          )}
        </form>
      )}

      <div className="event-review-list">
        {event.reviews.length === 0 ? (
          <p className="event-empty">
            Nenhuma avaliação registrada até o momento para este evento.
          </p>
        ) : (
          event.reviews.map((review) => (
            <div key={review.id} className="event-review-card">
              <div className="event-review-card__head">
                <span>{review.author}</span>
                <span className="event-score">Nota: {review.rating}/5 ★</span>
              </div>
              <p className="event-review-card__comment">{review.comment}</p>
              <p className="event-review-card__stamp">
                Registrado em {review.createdAt}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default EventReviewsSection;
