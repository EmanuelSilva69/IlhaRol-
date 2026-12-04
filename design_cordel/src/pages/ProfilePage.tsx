import { useState } from "react";

import type {
  CulturalEvent,
  NotificationPreferences,
  UserNotification,
  UserProfile,
  UserReport,
} from "../types/event";
import { ProfileHeader } from "../components/profile/ProfileHeader";
import {
  ProfileTabs,
  profilePanelId,
  profileTabButtonId,
} from "../components/profile/ProfileTabs";
import { ProfileDataTab } from "../components/profile/ProfileDataTab";
import { ProfileAgendaTab } from "../components/profile/ProfileAgendaTab";
import { ProfileReviewsTab } from "../components/profile/ProfileReviewsTab";
import { ProfileEventsTab } from "../components/profile/ProfileEventsTab";
import { ProfileNotificationsTab } from "../components/profile/ProfileNotificationsTab";
import { ProfileReportsTab } from "../components/profile/ProfileReportsTab";
import { ProfileSecurityTab } from "../components/profile/ProfileSecurityTab";
import type {
  ProfileReviewEntry,
  ProfileTabDescriptor,
  ProfileTabId,
} from "../components/profile/profileCatalog";

interface ProfilePageProps {
  profile: UserProfile;
  events: CulturalEvent[];
  notifications: UserNotification[];
  reports: UserReport[];
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onMarkAllAlertsRead: () => void;
  onToggleFavorite: (eventId: string) => void;
  onChangePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>;
  onLogout: () => void;
}

/**
 * Orquestrador do perfil: monta os indicadores, a lista de abas e delega cada
 * aba para um componente coeso em `components/profile/`.
 */
export function ProfilePage({
  profile,
  events,
  notifications,
  reports,
  onUpdateProfile,
  onMarkAllAlertsRead,
  onToggleFavorite,
  onChangePassword,
  onLogout,
}: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState<ProfileTabId>("dados");

  const favoriteEvents = events
    .filter((event) => event.isFavorite)
    .sort((a, b) => a.date.localeCompare(b.date));

  const myReviews: ProfileReviewEntry[] = events.flatMap((event) =>
    event.reviews
      .filter((review) => review.authorId === profile.id)
      .map((review) => ({ event, review })),
  );

  const myEvents = events.filter(
    (event) => event.organizerId === profile.organizerId,
  );

  const unreadAlerts = notifications.filter(
    (notification) => !notification.read,
  );

  const tabs: ProfileTabDescriptor[] = [
    { id: "dados", label: "Meus dados" },
    { id: "agenda", label: "Minha agenda", count: favoriteEvents.length },
    { id: "avaliacoes", label: "Avaliações", count: myReviews.length },
    { id: "eventos", label: "Meus eventos", count: myEvents.length },
    {
      id: "notificacoes",
      label: "Notificações & alertas",
      count: unreadAlerts.length,
    },
    { id: "denuncias", label: "Denúncias", count: reports.length },
    { id: "seguranca", label: "Segurança" },
  ];

  const handlePreferenceToggle = (key: keyof NotificationPreferences) => {
    onUpdateProfile({
      notificationPreferences: {
        ...profile.notificationPreferences,
        [key]: !profile.notificationPreferences[key],
      },
    });
  };

  return (
    <div className="profile-page">
      <ProfileHeader
        profile={profile}
        savedCount={favoriteEvents.length}
        reviewsCount={myReviews.length}
        eventsCount={myEvents.length}
        onEdit={() => setActiveTab("dados")}
        onLogout={onLogout}
      />

      <div className="profile-layout">
        <ProfileTabs
          tabs={tabs}
          activeTab={activeTab}
          onSelect={setActiveTab}
        />

        <section
          id={profilePanelId(activeTab)}
          role="tabpanel"
          aria-labelledby={profileTabButtonId(activeTab)}
          className="profile-panel"
        >
          {activeTab === "dados" && (
            <ProfileDataTab
              profile={profile}
              onUpdateProfile={onUpdateProfile}
            />
          )}

          {activeTab === "agenda" && (
            <ProfileAgendaTab
              favoriteEvents={favoriteEvents}
              onToggleFavorite={onToggleFavorite}
            />
          )}

          {activeTab === "avaliacoes" && (
            <ProfileReviewsTab reviews={myReviews} />
          )}

          {activeTab === "eventos" && <ProfileEventsTab myEvents={myEvents} />}

          {activeTab === "notificacoes" && (
            <ProfileNotificationsTab
              notifications={notifications}
              unreadCount={unreadAlerts.length}
              preferences={profile.notificationPreferences}
              onTogglePreference={handlePreferenceToggle}
              onMarkAllRead={onMarkAllAlertsRead}
            />
          )}

          {activeTab === "denuncias" && <ProfileReportsTab reports={reports} />}

          {activeTab === "seguranca" && (
            <ProfileSecurityTab
              profile={profile}
              onChangePassword={onChangePassword}
              onLogout={onLogout}
            />
          )}
        </section>
      </div>
    </div>
  );
}

export default ProfilePage;
