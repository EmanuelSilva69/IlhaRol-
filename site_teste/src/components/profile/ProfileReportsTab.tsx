import type { UserReport } from "../../types/event";
import { ProfileEmptyState, ProfileSectionHeader } from "./ProfileBlocks";
import { REPORT_REASON_LABELS, REVIEW_STATUS_LABELS } from "./profileCatalog";

interface ProfileReportsTabProps {
  reports: UserReport[];
}

const STATUS_LABELS: Record<string, string> = REVIEW_STATUS_LABELS;

/** Aba "Denúncias": protocolos enviados para a moderação. */
export function ProfileReportsTab({ reports }: ProfileReportsTabProps) {
  return (
    <div>
      <ProfileSectionHeader
        title={`Minhas denúncias (${reports.length})`}
        description="Registros enviados para moderação. Sua identidade não é exibida publicamente e o conteúdo permanece visível até a análise."
      />

      {reports.length === 0 ? (
        <ProfileEmptyState
          title="Nenhuma denúncia registrada"
          description="Você pode denunciar um evento ou comentário diretamente na ficha do evento."
          actionHref="#/feed"
          actionLabel="Explorar eventos"
        />
      ) : (
        <div className="profile-list">
          {reports.map((report) => (
            <article key={report.id} className="profile-card">
              <div className="profile-card__head">
                <span className="profile-card__stamp">
                  {report.targetType === "EVENTO"
                    ? "Evento denunciado"
                    : "Avaliação denunciada"}
                </span>
                <span className="profile-chip profile-chip--warm">
                  {STATUS_LABELS[report.status] ?? report.status}
                </span>
              </div>

              <h3 className="profile-card__title profile-card__title--tight">
                <a
                  href={`#/evento/${report.eventId}`}
                  className="profile-card__underline"
                >
                  {report.eventTitle}
                </a>
              </h3>

              <p className="profile-card__reason">
                Motivo: {REPORT_REASON_LABELS[report.reason] ?? report.reason}
              </p>

              {report.description && (
                <p className="profile-card__note">{report.description}</p>
              )}

              <p className="profile-card__stamp">
                Registrada em {report.createdAt}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProfileReportsTab;
