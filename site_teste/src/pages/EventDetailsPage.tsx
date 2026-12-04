import { lazy, Suspense, useState } from "react";

import ReadingProgress from "../components/editorial/ReadingProgress";
import ScrambleMeta from "../components/typography/ScrambleMeta";
import {
  EventFactsPanel,
  EventHeroAndMeta,
} from "../components/event/EventHeroAndMeta";
import { EventReportModal } from "../components/event/EventReportModal";
import { EventReviewsSection } from "../components/event/EventReviewsSection";
import { copyEventLink } from "../lib/share";
import { usePulse } from "../lib/usePulse";
import { useSiteTheme } from "../theme/ThemeContext";
import type { CulturalEvent, UserReport } from "../types/event";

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
    targetType: UserReport["targetType"];
    reviewId?: string;
    reason: string;
    description: string;
  }) => void;
}

/**
 * Orquestrador da ficha do evento: compõe cabeçalho, fatos, avaliações, mapa
 * e denúncia. Cada bloco vive em `components/event/`.
 */
export function EventDetailsPage({
  event,
  isAuthenticated,
  currentUserId,
  onToggleFavorite,
  onAddReview,
  onReport,
}: EventDetailsPageProps) {
  const { mapTheme } = useSiteTheme();
  const [reportOpen, setReportOpen] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const { pulseId, pulse } = usePulse();

  if (!event) {
    return (
      <div className="event-missing" role="alert">
        <p className="event-missing__eyebrow">Evento não encontrado</p>
        <h2 className="event-missing__title">Ops! Evento não encontrado</h2>
        <p className="event-missing__text">
          O identificador consultado não corresponde a nenhuma publicação ativa,
          realizada ou cancelada no IlhaRolê.
        </p>
        <div className="event-missing__actions">
          <a href="#/feed" className="event-action event-action--primary">
            Voltar ao Feed de Eventos
          </a>
        </div>
      </div>
    );
  }

  const handleAsideFavorite = () => {
    pulse(event.id);
    onToggleFavorite(event.id);
  };

  const handleShare = async () => {
    setShareFeedback(await copyEventLink(event.id));
  };

  return (
    <div className="event-page">
      <ReadingProgress />

      <a className="event-back" href="#/feed">
        ← Voltar ao feed
      </a>

      <EventHeroAndMeta event={event} />

      <div className="event-grid">
        <article className="event-main">
          <EventFactsPanel
            event={event}
            onToggleFavorite={onToggleFavorite}
            onOpenReport={() => setReportOpen(true)}
            onShare={handleShare}
            shareFeedback={shareFeedback}
          />

          <EventReviewsSection
            event={event}
            isAuthenticated={isAuthenticated}
            currentUserId={currentUserId}
            onAddReview={onAddReview}
          />
        </article>

        <aside className="event-aside">
          <div className="event-map-card">
            <div className="event-map-card__head">
              <h2>Localização no mapa</h2>
              <span className="mono event-map-card__tag">São Luís · MA</span>
            </div>
            <div className="event-map-card__frame">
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
              onClick={handleAsideFavorite}
              aria-pressed={event.isFavorite}
              className={`btn-line ${event.isFavorite ? "is-saved" : ""} ${
                pulseId === event.id ? "is-pulsing" : ""
              }`}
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

      <EventReportModal
        event={event}
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        onReport={onReport}
      />
    </div>
  );
}

export default EventDetailsPage;
