import { lazy, Suspense, type FormEvent, useEffect, useState } from "react";
import Photo from "../components/editorial/Photo";
import ScrambleMeta from "../components/typography/ScrambleMeta";
import { categoryLabel } from "../lib/categories";
import { useSiteTheme } from "../theme/ThemeContext";
import type { CulturalEvent } from "../types/event";

const EventMap = lazy(() => import("../components/EventMap"));

interface EventDetailsPageProps {
  event: CulturalEvent | undefined;
  isAuthenticated: boolean;
  currentUserId?: string | null;
  onToggleFavorite: (eventId: string) => void;
  onAddReview: (
    eventId: string,
    rating: 1 | 2 | 3 | 4 | 5,
    comment: string,
  ) => void;
  onReport: (input: {
    eventId: string;
    eventTitle: string;
    targetType: "EVENTO" | "AVALIACAO";
    reviewId?: string;
    reason: string;
    description: string;
  }) => void;
}

export function EventDetailsPage({
  event,
  isAuthenticated,
  currentUserId,
  onToggleFavorite,
  onAddReview,
  onReport,
}: EventDetailsPageProps) {
  const { mapTheme } = useSiteTheme();
  const alreadyReviewed = Boolean(
    event && currentUserId
      ? event.reviews.some((review) => review.authorId === currentUserId)
      : false,
  );
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState("");
  const [reviewFeedback, setReviewFeedback] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("INFORMACAO_FALSA");
  const [reportTarget, setReportTarget] = useState("EVENTO");
  const [reportReviewId, setReportReviewId] = useState("");
  const [reportDescription, setReportDescription] = useState("");
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [ratingFlash, setRatingFlash] = useState(0);

  useEffect(() => {
    if (!ratingFlash) {
      return;
    }

    const timer = window.setTimeout(() => setRatingFlash(0), 1600);
    return () => window.clearTimeout(timer);
  }, [ratingFlash]);

  if (!event) {
    return (
      <div className="space-y-6">

        <div
          role="alert"
          className="border border-[var(--line)] bg-[var(--bg-elev)] p-8 text-center"
        >
          <p className="text-xs font-black uppercase tracking-widest text-red-900">
            Evento não encontrado
          </p>
          <h2 className="mt-2 text-2xl font-black uppercase text-[var(--ink)]">
            Ops! Evento não encontrado
          </h2>
          <p className="mt-2 text-xs text-[var(--muted)]">
            O identificador consultado não corresponde a nenhuma publicação ativa,
            realizada ou cancelada no IlhaRolê.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href="#/feed"
              className="border border-[var(--line)] bg-[var(--ink)] px-4 py-2 text-xs font-black uppercase text-[var(--bg)]"
            >
              Voltar ao Feed de Eventos
            </a>
          </div>
        </div>
      </div>
    );
  }

  const handleShare = async () => {
    const publicCanonicalUrl = `${window.location.origin}${window.location.pathname}#/evento/${event.id}`;
    let copied = false;

    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(publicCanonicalUrl);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      try {
        const field = document.createElement("textarea");
        field.value = publicCanonicalUrl;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        copied = document.execCommand("copy");
        document.body.removeChild(field);
      } catch {
        copied = false;
      }
    }

    setShareFeedback(
      copied
        ? `Link público copiado: ${publicCanonicalUrl}`
        : `Não foi possível copiar automaticamente. Copie o endereço: ${publicCanonicalUrl}`,
    );
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (event.status!== "REALIZADO") {
      return;
    }
    if (!isAuthenticated) {
      setReviewFeedback("Entre na sua conta para avaliar este evento.");
      return;
    }
    if (alreadyReviewed) {
      setReviewFeedback("Você já avaliou este evento.");
      return;
    }
    if (!comment.trim()) {
      setReviewFeedback("Informe um comentário textual para registrar sua avaliação.");
      return;
    }
    onAddReview(event.id, rating, comment.trim());
    setComment("");
    setReviewFeedback(
      "Avaliação registrada com sucesso!",
    );
  };

  const handleReportSubmit = (e: FormEvent) => {
    e.preventDefault();
    onReport({
      eventId: event.id,
      eventTitle: event.title,
      targetType: reportTarget as "EVENTO" | "AVALIACAO",
      reviewId:
        reportTarget === "AVALIACAO"? reportReviewId || event.reviews[0]?.id: undefined,
      reason: reportReason,
      description: reportDescription.trim(),
    });
    setReportSubmitted(true);
    setReportDescription("");
    setReportReviewId("");
  };

  return (
    <div className="event-page">
      <a className="event-back" href="#/feed">
        ← Voltar ao feed
      </a>

      {event.status === "CANCELADO" && (
        <div
          role="alert"
          className="border border-[var(--line)] bg-red-200 p-4 text-red-950"
        >
          <p className="text-sm font-black uppercase">
            ⚠ Evento cancelado pelo organizador
          </p>
          <p className="mt-1 text-xs">
            Este evento foi cancelado, mas sua ficha permanece disponível para
            consulta dos usuários que o haviam salvo na agenda pessoal.
          </p>
        </div>
      )}

      <header>
        <div className="event-hero">
          <Photo
            src={event.bannerUrl}
            alt={`Foto do evento ${event.title}`}
            tone="night"
            aspect="21/9"
            priority
          />
        </div>

        <p className="event-hero__caption">
          <span>{categoryLabel(event.category)}</span>
          <span>
            {event.date} · {event.time} · {event.neighborhood}, São Luís
          </span>
        </p>

        <div className="event-meta">
          <span>{categoryLabel(event.category)}</span>
          <span>{event.neighborhood}</span>
          <span className={event.status === "CANCELADO" ? "is-cancelled" : ""}>
            {event.status}
          </span>
        </div>

        <h1 className="event-title">{event.title}</h1>

        <p className="event-lede">{event.description}</p>
      </header>

      <div className="event-grid">
        <article className="event-main">
          <dl className="event-facts">
            <div>
                <dt className="font-black uppercase text-[var(--muted)]">
                  Data e Horário
                </dt>
                <dd className="mt-0.5 font-bold text-[var(--ink)]">
                  {event.date} · {event.time}
                </dd>
              </div>
              <div>
                <dt className="font-black uppercase text-[var(--muted)]">
                  Organizador Responsável
                </dt>
                <dd className="mt-0.5 font-bold text-[var(--ink)]">
                  {event.organizer}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-black uppercase text-[var(--muted)]">
                  Endereço / Localização
                </dt>
                <dd className="mt-0.5 font-bold text-[var(--ink)]">
                  {event.location} · {event.neighborhood}, São Luís - MA
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(event.id)}
                aria-pressed={event.isFavorite}
                className={`cursor-pointer border border-[var(--line)] px-4 py-2 text-xs font-black uppercase ${
                  event.isFavorite
                    ? "bg-[var(--ink)] text-[var(--bg)]"
                    : "bg-amber-200 text-black hover:bg-amber-300"
                }`}
              >
                {event.isFavorite
                  ? "★ Salvo na Minha Agenda"
                  : "☆ Tenho Interesse / Salvar"}
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="cursor-pointer border border-[var(--line)] bg-[var(--bg-elev)] px-4 py-2 text-xs font-black uppercase text-[var(--ink)] hover:bg-[var(--bg-soft)]"
              >
                Compartilhar Link
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowReportModal((prev) =>!prev);
                  setReportSubmitted(false);
                }}
                className="cursor-pointer border border-[var(--line)] bg-red-100 px-4 py-2 text-xs font-black uppercase text-red-950 hover:bg-red-200"
              >
                Denunciar Conteúdo
              </button>
            </div>

            {shareFeedback && (
              <p
                role="status"
                className="mt-3 border border-[var(--line)] bg-emerald-100 p-2 text-xs font-bold text-black"
              >
                {shareFeedback}
              </p>
            )}

      {showReportModal && (
        <section
          aria-label="Formulário de denúncia de conteúdo"
          className="anim-fade-scale border border-[var(--line)] bg-[var(--bg-elev)] p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-black uppercase">
              Registrar Denúncia para Moderação
            </h2>
            <button
              type="button"
              onClick={() => setShowReportModal(false)}
              className="cursor-pointer border border-[var(--line)] bg-[var(--bg-elev)] px-2 py-0.5 text-xs font-bold"
            >
              Fechar
            </button>
          </div>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Sua denúncia vai direto para a moderação. Sua identidade não é
            exibida publicamente.
          </p>

          {reportSubmitted? (
            <div
              role="status"
              className="mt-3 border border-[var(--line)] bg-[var(--bg-elev)] p-3 text-xs font-bold text-emerald-900"
            >
              ✓ Denúncia protocolada com sucesso junto à equipe de moderação! O
              conteúdo segue visível até revisão e sua identidade permanece
              protegida.
            </div>
          ): (
            <form onSubmit={handleReportSubmit} className="mt-3 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="report-target"
                    className="block text-xs font-bold uppercase"
                  >
                    O que você quer denunciar?
                  </label>
                  <select
                    id="report-target"
                    value={reportTarget}
                    onChange={(e) => setReportTarget(e.target.value)}
                    className="mt-1 w-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="EVENTO">Publicação do Evento</option>
                    <option value="AVALIACAO">Comentário / Avaliação</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="report-reason"
                    className="block text-xs font-bold uppercase"
                  >
                    Motivo Principal
                  </label>
                  <select
                    id="report-reason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="mt-1 w-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1.5 text-xs"
                  >
                    <option value="INFORMACAO_FALSA">
                      Informação fraudulenta / Evento falso
                    </option>
                    <option value="DISCURSO_OFENSIVO">
                      Conteúdo ofensivo ou inadequado
                    </option>
                    <option value="SPAM">Spam / Propaganda enganosa</option>
                  </select>
                </div>
              </div>

              {reportTarget === "AVALIACAO" && (
                <div>
                  <label
                    htmlFor="report-review"
                    className="block text-xs font-bold uppercase"
                  >
                    Comentário / Avaliação denunciada
                  </label>
                  {event.reviews.length === 0? (
                    <p className="mt-1 border border-[var(--line)] bg-[var(--bg-elev)] p-2 text-[11px]">
                      Este evento ainda não possui avaliações. Selecione
                      “Publicação do Evento” ou avalie o evento primeiro.
                    </p>
                  ): (
                    <select
                      id="report-review"
                      value={reportReviewId || event.reviews[0]?.id}
                      onChange={(e) => setReportReviewId(e.target.value)}
                      className="mt-1 w-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1.5 text-xs"
                    >
                      {event.reviews.map((review) => (
                        <option key={review.id} value={review.id}>
                          {review.author} · {review.rating}/5 ·{" "}
                          {review.comment.slice(0, 60)}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="report-description"
                  className="block text-xs font-bold uppercase"
                >
                  Descrição Adicional (Opcional)
                </label>
                <textarea
                  id="report-description"
                  rows={2}
                  value={reportDescription}
                  onChange={(e) => setReportDescription(e.target.value)}
                  placeholder="Descreva detalhes para auxiliar a moderação..."
                  className="mt-1 w-full border border-[var(--line)] bg-[var(--bg-elev)] p-2 text-xs"
                />
              </div>

              <button
                type="submit"
                className="cursor-pointer border border-[var(--line)] bg-[var(--ink)] px-4 py-2 text-xs font-black uppercase text-[var(--bg)]"
              >
                Enviar Denúncia
              </button>
            </form>
          )}
        </section>
      )}

      <section
        aria-label="Avaliações e comentários do evento"
        className="event-reviews"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
          <h2 className="text-sm font-black uppercase">
            Avaliações e Comentários
          </h2>
        </div>

        {event.status!== "REALIZADO" ? (
          <p className="mt-4 text-xs text-[var(--muted)]">
            Avaliações abrem após a realização do evento.
          </p>
        ) : !isAuthenticated ? (
          <p className="mt-4 text-xs text-[var(--muted)]">
            Entre na sua conta para avaliar este evento.{" "}
            <a className="font-bold text-[var(--accent)] underline" href="#/login">
              Entrar
            </a>
            .
          </p>
        ) : alreadyReviewed ? (
          <p className="mt-4 border border-[var(--line)] bg-[var(--bg-soft)] p-3 text-xs font-bold">
            Você já avaliou este evento. Cada pessoa pode registrar uma avaliação
            por evento.
          </p>
        ) : (
          <form
            onSubmit={handleReviewSubmit}
            className="mt-4 space-y-3 border border-[var(--line)] bg-[var(--bg-soft)] p-4"
          >
            <h3 className="text-xs font-black uppercase">
              Deixe sua avaliação sobre este evento realizado
            </h3>
            <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
              <div>
                <label
                  htmlFor="review-rating"
                  className="block text-xs font-bold uppercase"
                >
                  Nota (1 a 5 estrelas)
                </label>
                <select
                  id="review-rating"
                  value={rating}
                  onChange={(e) => {
                    setRating(Number(e.target.value) as 1 | 2 | 3 | 4 | 5);
                    setRatingFlash((current) => current + 1);
                  }}
                  className="mt-1 w-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1.5 text-xs font-bold"
                >
                  <option value={5}>5 ★ · Excelente</option>
                  <option value={4}>4 ★ · Muito bom</option>
                  <option value={3}>3 ★ · Regular</option>
                  <option value={2}>2 ★ · Fraco</option>
                  <option value={1}>1 ★ · Ruim</option>
                </select>
                {ratingFlash > 0 && (
                  <div
                    aria-hidden="true"
                    className="mt-1 flex gap-0.5 text-base leading-none"
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <span
                        key={`${ratingFlash}-${value}`}
                        className={`anim-star ${
                          value <= rating? "text-amber-500": "text-[var(--line)]"
                        }`}
                        style={{ animationDelay: `${(value - 1) * 60}ms` }}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block text-xs font-bold uppercase"
                >
                  Comentário sobre a experiência
                </label>
                <input
                  id="review-comment"
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Conte como foi a estrutura, horário e atrações..."
                  className="mt-1 w-full border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              className="cursor-pointer border border-[var(--line)] bg-[var(--ink)] px-4 py-2 text-xs font-black uppercase text-[var(--bg)]"
            >
              Publicar Avaliação
            </button>

            {reviewFeedback && (
              <p
                role="status"
                className="anim-rise border border-[var(--line)] bg-emerald-100 p-2 text-xs font-bold text-black"
              >
                {reviewFeedback}
              </p>
            )}
          </form>
        )}

        <div className="mt-4 space-y-3">
          {event.reviews.length === 0? (
            <p className="text-xs text-[var(--muted)]">
              Nenhuma avaliação registrada até o momento para este evento.
            </p>
          ): (
            event.reviews.map((rev) => (
              <div
                key={rev.id}
                className="border border-[var(--line)] bg-[var(--bg-soft)] p-3 text-xs"
              >
                <div className="flex items-center justify-between font-bold">
                  <span>{rev.author}</span>
                  <span className="bg-[var(--ink)] px-2 py-0.5 text-[var(--bg)]">
                    Nota: {rev.rating}/5 ★
                  </span>
                </div>
                <p className="mt-1.5 text-[var(--muted)]">{rev.comment}</p>
                <p className="mt-1 text-[10px] text-[var(--muted)]">
                  Registrado em {rev.createdAt}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
        </article>

        <aside className="event-aside">
          <div className="event-map-card">
            <div className="event-map-card__head">
              <h2>Localização no mapa</h2>
              <span className="mono" style={{ fontSize: "0.55rem" }}>
                São Luís · MA
              </span>
            </div>
            <div style={{ position: "relative" }}>
              <Suspense
                fallback={
                  <p className="event-map-loading" role="status">
                    Carregando mapa…
                  </p>
                }
              >
                <EventMap
                  events={[event]}
                  center={[event.latitude, event.longitude]}
                  zoom={15}
                  theme={mapTheme}
                />
              </Suspense>
              <p className="event-map-stamp">
                <ScrambleMeta text="02°31'S · 44°18'W" trigger="hover" />
              </p>
            </div>
          </div>

          <div className="event-actions">
            <button
              type="button"
              onClick={() => onToggleFavorite(event.id)}
              aria-pressed={event.isFavorite}
              className={`btn-line ${event.isFavorite ? "is-saved" : ""}`}
              style={
                event.isFavorite
                  ? { background: "var(--ink)", color: "var(--bg)" }
                  : undefined
              }
            >
              {event.isFavorite ? "★ Salvo na agenda" : "☆ Salvar na agenda"}
            </button>
            <button type="button" onClick={handleShare} className="btn-line">
              Compartilhar
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default EventDetailsPage;