import type {
  NotificationPreferences,
  UserNotification,
} from "../../types/event";
import { ProfilePreferenceToggle, ProfileSectionHeader } from "./ProfileBlocks";

interface ProfileNotificationsTabProps {
  notifications: UserNotification[];
  unreadCount: number;
  preferences: NotificationPreferences;
  onTogglePreference: (key: keyof NotificationPreferences) => void;
  onMarkAllRead: () => void;
}

const NOTIFICATION_LABELS: Record<UserNotification["type"], string> = {
  NOVO_EVENTO_COMPATIVEL: "Novo evento compatível",
  ALTERACAO_EVENTO: "Alteração",
  CANCELAMENTO_EVENTO: "Cancelamento",
};

/** Aba "Notificações & alertas": preferências, histórico e marcar como lidas. */
export function ProfileNotificationsTab({
  notifications,
  unreadCount,
  preferences,
  onTogglePreference,
  onMarkAllRead,
}: ProfileNotificationsTabProps) {
  return (
    <div>
      <ProfileSectionHeader
        title={`Notificações & alertas (${unreadCount} não lidas)`}
        description="Usamos suas preferências para destacar eventos do seu interesse."
      />

      <div className="profile-toggle-group">
        <ProfilePreferenceToggle
          id="pref-new-events"
          checked={preferences.newEvents}
          onChange={() => onTogglePreference("newEvents")}
          title="Novos eventos compatíveis"
          description="Avisos de eventos no seu bairro ou nas categorias de interesse."
        />
        <ProfilePreferenceToggle
          id="pref-event-changes"
          checked={preferences.eventChanges}
          onChange={() => onTogglePreference("eventChanges")}
          title="Alterações e cancelamentos"
          description="Avisos sobre eventos que você salvou na agenda."
        />
        <ProfilePreferenceToggle
          id="pref-weekly-summary"
          checked={preferences.weeklySummary}
          onChange={() => onTogglePreference("weeklySummary")}
          title="Resumo semanal (opcional)"
          description="Um e-mail semanal com os destaques culturais do seu bairro."
        />
      </div>

      <section className="profile-notices">
        <div className="profile-notices__head">
          <h3 className="profile-notices__title">Histórico de notificações</h3>
          <button
            type="button"
            onClick={onMarkAllRead}
            disabled={unreadCount === 0}
            className="profile-btn profile-btn--ghost profile-btn--sm"
          >
            Marcar todas como lidas
          </button>
        </div>

        {notifications.length === 0 ? (
          <p className="profile-notices__empty">
            Nenhuma notificação recebida até o momento.
          </p>
        ) : (
          <div className="profile-notices__list">
            {notifications.map((notification) => (
              <article
                key={notification.id}
                className={`profile-notice ${
                  notification.read ? "" : "profile-notice--unread"
                }`}
              >
                <div className="profile-notice__head">
                  <span className="profile-notice__type">
                    {NOTIFICATION_LABELS[notification.type]}
                  </span>
                  <span className="profile-notice__date">
                    {notification.createdAt}
                  </span>
                </div>
                <p className="profile-notice__event">
                  {notification.eventTitle}
                </p>
                <p className="profile-notice__content">
                  {notification.content}
                </p>
                <a
                  href={`#/evento/${notification.eventId}`}
                  className="profile-notice__link"
                >
                  Abrir detalhes
                </a>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default ProfileNotificationsTab;
