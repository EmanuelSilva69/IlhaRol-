import type { UserProfile } from "../../types/event";
import { formatProfileDate, initialsFor, ROLE_LABELS } from "./profileCatalog";

interface ProfileHeaderProps {
  profile: UserProfile;
  savedCount: number;
  reviewsCount: number;
  eventsCount: number;
  onEdit: () => void;
  onLogout: () => void;
}

/**
 * Resumo do perfil: identidade, selo de papel, bio curta, contadores da
 * agenda e as duas ações principais. O cabeçalho não guarda estado.
 */
export function ProfileHeader({
  profile,
  savedCount,
  reviewsCount,
  eventsCount,
  onEdit,
  onLogout,
}: ProfileHeaderProps) {
  const stats = [
    { label: "Salvos na agenda", value: savedCount },
    { label: "Avaliações feitas", value: reviewsCount },
    { label: "Eventos publicados", value: eventsCount },
  ];

  return (
    <section aria-label="Resumo do perfil" className="profile-summary">
      <div className="profile-summary__top">
        <div className="profile-summary__identity">
          <div aria-hidden="true" className="profile-avatar">
            {initialsFor(profile.name)}
          </div>

          <div className="profile-summary__copy">
            <div className="profile-summary__heading">
              <h1 className="profile-summary__name">{profile.name}</h1>
              <span className="profile-chip profile-chip--calm">
                {ROLE_LABELS[profile.role]}
              </span>
            </div>

            <p className="profile-summary__email">{profile.email}</p>
            <p className="profile-summary__meta">
              {profile.neighborhood} · Desde{" "}
              {formatProfileDate(profile.memberSince)}
            </p>
            {profile.bio && (
              <p className="profile-summary__bio">{profile.bio}</p>
            )}
          </div>
        </div>

        <div className="profile-summary__actions">
          <button
            type="button"
            onClick={onEdit}
            className="profile-btn profile-btn--primary"
          >
            Editar perfil
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="profile-btn profile-btn--ghost"
          >
            Sair da conta
          </button>
        </div>
      </div>

      <dl className="profile-stats">
        {stats.map((stat) => (
          <div key={stat.label} className="profile-stat">
            <dt className="profile-stat__label">{stat.label}</dt>
            <dd className="profile-stat__value">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default ProfileHeader;
