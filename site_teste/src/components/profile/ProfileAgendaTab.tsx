import { categoryLabel } from "../../lib/categories";
import { usePulse } from "../../lib/usePulse";
import type { CulturalEvent } from "../../types/event";
import {
  ProfileEmptyState,
  ProfileSectionHeader,
  ProfileStatusBadge,
} from "./ProfileBlocks";
import { formatProfileDate } from "./profileCatalog";

interface ProfileAgendaTabProps {
  favoriteEvents: CulturalEvent[];
  onToggleFavorite: (eventId: string) => void;
}

/** Aba "Minha agenda": favoritos em ordem cronológica, com remoção animada. */
export function ProfileAgendaTab({
  favoriteEvents,
  onToggleFavorite,
}: ProfileAgendaTabProps) {
  const { pulseId, pulse } = usePulse();

  const handleRemove = (eventId: string) => {
    pulse(eventId);
    onToggleFavorite(eventId);
  };

  return (
    <div>
      <ProfileSectionHeader
        title={`Minha agenda (${favoriteEvents.length})`}
        description="Eventos marcados com “Tenho interesse”, em ordem cronológica."
      />

      {favoriteEvents.length === 0 ? (
        <ProfileEmptyState
          title="Nenhum evento salvo"
          description="Use o botão “Tenho interesse” no feed ou na ficha de um evento para montar sua agenda."
          actionHref="#/feed"
          actionLabel="Explorar eventos"
        />
      ) : (
        <ol className="profile-list">
          {favoriteEvents.map((event) => (
            <li key={event.id} className="profile-card profile-card--filled">
              <div className="profile-card__head">
                <span className="profile-chip profile-chip--date">
                  {formatProfileDate(event.date)} · {event.time}
                </span>
                <ProfileStatusBadge status={event.status} />
              </div>

              <h3 className="profile-card__title">
                <a href={`#/evento/${event.id}`}>{event.title}</a>
              </h3>

              <p className="profile-card__meta">
                {categoryLabel(event.category)} · {event.location} ·{" "}
                {event.neighborhood}
              </p>

              <div className="profile-card__actions">
                <a
                  href={`#/evento/${event.id}`}
                  className="profile-btn profile-btn--ghost profile-btn--sm"
                >
                  Ver detalhes
                </a>
                <button
                  type="button"
                  onClick={() => handleRemove(event.id)}
                  className={`profile-btn profile-btn--danger profile-btn--sm ${
                    pulseId === event.id ? "is-pulsing" : ""
                  }`}
                >
                  Remover da agenda
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default ProfileAgendaTab;
