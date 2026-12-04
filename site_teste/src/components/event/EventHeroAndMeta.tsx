import Photo from "../editorial/Photo";
import { categoryLabel } from "../../lib/categories";
import { usePulse } from "../../lib/usePulse";
import type { CulturalEvent } from "../../types/event";

interface EventHeroAndMetaProps {
  event: CulturalEvent;
}

/**
 * Cabeçalho editorial da ficha: aviso de cancelamento, banner 21/9, faixa de
 * metadados, badges de categoria/bairro/status, título e descrição de abertura.
 */
export function EventHeroAndMeta({ event }: EventHeroAndMetaProps) {
  return (
    <>
      {event.status === "CANCELADO" && (
        <div role="alert" className="event-alert">
          <p className="event-alert__title">
            ⚠ Evento cancelado pelo organizador
          </p>
          <p className="event-alert__text">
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
    </>
  );
}

interface EventFactsPanelProps {
  event: CulturalEvent;
  onToggleFavorite: (eventId: string) => void;
  onOpenReport: () => void;
  onShare: () => void;
  shareFeedback: string | null;
}

/**
 * Dados factuais (data, organizador, endereço) e a barra de ações da ficha.
 * Fica no mesmo módulo do cabeçalho para a página apenas compor o grid 60/40
 * sem mover os fatos de coluna.
 */
export function EventFactsPanel({
  event,
  onToggleFavorite,
  onOpenReport,
  onShare,
  shareFeedback,
}: EventFactsPanelProps) {
  const { pulseId, pulse } = usePulse();

  const handleFavorite = () => {
    pulse(event.id);
    onToggleFavorite(event.id);
  };

  return (
    <>
      <dl className="event-facts">
        <div>
          <dt>Data e Horário</dt>
          <dd>
            {event.date} · {event.time}
          </dd>
        </div>
        <div>
          <dt>Organizador Responsável</dt>
          <dd>{event.organizer}</dd>
        </div>
        <div className="event-facts__item--wide">
          <dt>Endereço / Localização</dt>
          <dd>
            {event.location} · {event.neighborhood}, São Luís - MA
          </dd>
        </div>
      </dl>

      <div className="event-actions-row">
        <button
          type="button"
          onClick={handleFavorite}
          aria-pressed={event.isFavorite}
          className={`event-action ${
            event.isFavorite ? "event-action--primary" : "event-action--warm"
          } ${pulseId === event.id ? "is-pulsing" : ""}`}
        >
          {event.isFavorite
            ? "★ Salvo na Minha Agenda"
            : "☆ Tenho Interesse / Salvar"}
        </button>

        <button
          type="button"
          onClick={onShare}
          className="event-action event-action--ghost"
        >
          Compartilhar Link
        </button>

        <button
          type="button"
          onClick={onOpenReport}
          className="event-action event-action--danger"
        >
          Denunciar Conteúdo
        </button>
      </div>

      {shareFeedback && (
        <p role="status" className="event-note event-note--success">
          {shareFeedback}
        </p>
      )}
    </>
  );
}

export default EventHeroAndMeta;
