import { categoryLabel } from "../../lib/categories";
import type { CulturalEvent } from "../../types/event";
import {
  ProfileEmptyState,
  ProfileSectionHeader,
  ProfileStatusBadge,
} from "./ProfileBlocks";
import { formatProfileDate } from "./profileCatalog";

interface ProfileEventsTabProps {
  myEvents: CulturalEvent[];
}

/** Aba "Meus eventos": publicações do produtor com atalho ao organizador. */
export function ProfileEventsTab({ myEvents }: ProfileEventsTabProps) {
  return (
    <div>
      <ProfileSectionHeader
        title={`Meus eventos (${myEvents.length})`}
        description="Publicações vinculadas ao seu perfil de produtor. A edição e o cancelamento ficam na área do organizador."
      />

      {myEvents.length === 0 ? (
        <ProfileEmptyState
          title="Nenhum evento publicado"
          description="Publique sua primeira atração cultural e acompanhe o status na área do organizador."
          actionHref="#/organizador"
          actionLabel="Publicar evento"
        />
      ) : (
        <div className="profile-list">
          {myEvents.map((event) => (
            <article key={event.id} className="profile-card">
              <div className="profile-card__head">
                <span className="profile-card__stamp">
                  {formatProfileDate(event.date)} · {event.time}
                </span>
                <ProfileStatusBadge status={event.status} />
              </div>

              <h3 className="profile-card__title">
                <a href={`#/evento/${event.id}`}>{event.title}</a>
              </h3>

              <p className="profile-card__meta">
                {categoryLabel(event.category)} · {event.neighborhood} ·{" "}
                {event.location}
              </p>

              <div className="profile-card__actions">
                <a
                  href={`#/evento/${event.id}`}
                  className="profile-btn profile-btn--ghost profile-btn--sm"
                >
                  Ver ficha
                </a>
                <a
                  href="#/organizador"
                  className="profile-btn profile-btn--primary profile-btn--sm"
                >
                  Gerenciar
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProfileEventsTab;
