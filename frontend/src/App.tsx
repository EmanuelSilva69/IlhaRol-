import { lazy, Suspense, useEffect, useState } from "react";

import Footer from "./components/Footer";
import SiteHeader from "./components/editorial/SiteHeader";
import PreloaderSvg from "./components/svg/PreloaderSvg";
import { INITIAL_EVENTS, INITIAL_NOTIFICATIONS } from "./data/mockEvents";
import {
  INITIAL_USER_PROFILE,
  INITIAL_USER_REPORTS,
} from "./data/mockUser";
import {
  addReview as apiAddReview,
  cancelEvent as apiCancelEvent,
  changePassword as apiChangePassword,
  createEvent as apiCreateEvent,
  createReport as apiCreateReport,
  favoriteEvent as apiFavoriteEvent,
  getProfile as apiGetProfile,
  isApiError,
  listEvents as apiListEvents,
  listNotifications as apiListNotifications,
  listReports as apiListReports,
  markNotificationsRead as apiMarkNotificationsRead,
  unfavoriteEvent as apiUnfavoriteEvent,
  updatePreferences as apiUpdatePreferences,
  updateProfile as apiUpdateProfile,
  type AuthResult,
} from "./lib/api";
import {
  changeLocalPassword,
  demoLogin,
  syncLocalAccountProfile,
} from "./lib/localAuth";
import {
  loadAppState,
  saveAppState,
  type AuthSession,
  type PersistedAppState,
} from "./lib/persistence";
import { navigate, useLinkInterceptor, useRouteLocation } from "./lib/router";
import GuestProfilePage from "./pages/GuestProfilePage";
import HomePage from "./pages/HomePage";
import type {
  CulturalEvent,
  EventReview,
  NewEventInput,
  UserNotification,
  UserProfile,
  UserReport,
} from "./types/event";

const FeedPage = lazy(() => import("./pages/FeedPage"));
const MapPage = lazy(() => import("./pages/MapPage"));
const EventDetailsPage = lazy(() => import("./pages/EventDetailsPage"));
const AgendaPage = lazy(() => import("./pages/AgendaPage"));
const OrganizerPage = lazy(() => import("./pages/OrganizerPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const CreditsPage = lazy(() => import("./pages/CreditsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

function seedState(): PersistedAppState {
  const profile = INITIAL_USER_PROFILE;
  return {
    version: 1,
    events: INITIAL_EVENTS.map((event) =>
      event.organizerId === profile.organizerId
        ? { ...event, organizer: profile.name }
        : event,
    ),
    notifications: INITIAL_NOTIFICATIONS,
    reports: INITIAL_USER_REPORTS,
    profile,
    session: null,
  };
}

function App() {
  const [initial] = useState(() => loadAppState(seedState()));
  const [profile, setProfile] = useState<UserProfile>(initial.profile);
  const [events, setEvents] = useState<CulturalEvent[]>(initial.events);
  const [notifications, setNotifications] = useState<UserNotification[]>(
    initial.notifications,
  );
  const [reports, setReports] = useState<UserReport[]>(initial.reports);
  const [session, setSession] = useState<AuthSession | null>(initial.session);

  const apiToken = session?.mode === "remote" ? session.token : null;
  const isAuthenticated = Boolean(session);

  // Estado único e versionado. O perfil, a sessão e todo o conteúdo mutável
  // sobrevivem ao reload; a semente só é usada quando não há nada salvo.
  useEffect(() => {
    saveAppState({
      version: 1,
      events,
      notifications,
      reports,
      profile,
      session,
    });
  }, [events, notifications, reports, profile, session]);

  useEffect(() => {
    let cancelled = false;

    async function loadFromApi() {
      try {
        if (apiToken) {
          const [apiProfile, apiEvents, apiNotifications, apiReports] =
            await Promise.all([
              apiGetProfile(apiToken),
              apiListEvents({ token: apiToken }),
              apiListNotifications(apiToken),
              apiListReports(apiToken),
            ]);

          if (cancelled) {
            return;
          }

          setProfile(apiProfile);
          setEvents(apiEvents);
          setNotifications(apiNotifications);
          setReports(apiReports);
          return;
        }

        // No app oficial o feed vem da API sempre que ela está configurada:
        // o Docker define VITE_API_URL e o dev local pode definir
        // VITE_API_AUTO=true. Sem nenhuma das duas, o protótipo usa o mock.
        const apiConfigured =
          Boolean(import.meta.env.VITE_API_URL) ||
          import.meta.env.VITE_API_AUTO === "true";

        if (!apiConfigured) {
          return;
        }

        const publicEvents = await apiListEvents();
        if (!cancelled) {
          setEvents(publicEvents);
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        if (apiToken && isApiError(error) && error.status === 401) {
          setSession(null);
          return;
        }

        // API indisponível: mantém o estado local para não quebrar o site.
      }
    }

    void loadFromApi();
    return () => {
      cancelled = true;
    };
  }, [apiToken]);

  useLinkInterceptor();
  const { pathname, search, hash, route, eventId } = useRouteLocation();
  const isHome = route === "home";
  const searchParams = new URLSearchParams(search);
  const loginNotice = searchParams.get("redefinida")
    ? "Senha redefinida com sucesso. Entre com a nova senha."
    : null;

  useEffect(() => {
    if (hash) {
      return;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [route, eventId, hash]);

  const favoritesCount = events.filter((event) => event.isFavorite).length;
  const unreadAlertsCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  void unreadAlertsCount;

  const handleToggleFavorite = (targetEventId: string) => {
    const target = events.find((event) => event.id === targetEventId);
    const nextFavorite = !target?.isFavorite;

    setEvents((prev) =>
      prev.map((event) =>
        event.id === targetEventId
          ? { ...event, isFavorite: nextFavorite }
          : event,
      ),
    );

    if (apiToken) {
      const action = nextFavorite ? apiFavoriteEvent : apiUnfavoriteEvent;
      void action(apiToken, targetEventId).catch(() => {
        // Mantém o estado otimista local se a API falhar.
      });
    }
  };

  const appendReview = (targetEventId: string, review: EventReview) => {
    setEvents((prev) =>
      prev.map((event) =>
        event.id === targetEventId
          ? { ...event, reviews: [review, ...event.reviews] }
          : event,
      ),
    );
  };

  const handleAddReview = (
    targetEventId: string,
    rating: 1 | 2 | 3 | 4 | 5,
    comment: string,
  ) => {
    const target = events.find((event) => event.id === targetEventId);
    if (target?.reviews.some((review) => review.authorId === profile.id)) {
      return;
    }

    const localReview: EventReview = {
      id: `rev-${Date.now()}`,
      author: `${profile.name} (Você)`,
      authorId: profile.id,
      rating,
      comment,
      createdAt: new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date()),
    };

    if (apiToken) {
      void apiAddReview(apiToken, targetEventId, rating, comment)
        .then((review) => appendReview(targetEventId, review))
        .catch(() => appendReview(targetEventId, localReview));
      return;
    }

    appendReview(targetEventId, localReview);
  };

  const handleCancelEvent = (targetEventId: string) => {
    setEvents((prev) =>
      prev.map((event) =>
        event.id === targetEventId
          ? { ...event, status: "CANCELADO" }
          : event,
      ),
    );

    if (apiToken) {
      void apiCancelEvent(apiToken, targetEventId).catch(() => {
        // Mantém o estado local; a área do organizador continua funcional.
      });
    }
  };

  const addLocalEvent = (input: NewEventInput) => {
    const newEvent: CulturalEvent = {
      id: `evento-${Date.now()}`,
      title: input.title,
      description: input.description,
      category: input.category,
      date: input.date,
      time: input.time,
      location: input.location,
      neighborhood: input.neighborhood,
      latitude: input.latitude,
      longitude: input.longitude,
      bannerUrl: input.bannerUrl,
      organizer: profile.name,
      organizerId: profile.organizerId,
      status: "ATIVO",
      isFavorite: false,
      reviews: [],
    };

    setEvents((prev) => [newEvent, ...prev]);
  };

  const handlePublishEvent = (input: NewEventInput) => {
    if (apiToken) {
      void apiCreateEvent(apiToken, input)
        .then((event) => setEvents((prev) => [event, ...prev]))
        .catch(() => addLocalEvent(input));
      return;
    }

    addLocalEvent(input);
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    const nextProfile = { ...profile, ...updates };
    setProfile(nextProfile);

    if (session && session.mode !== "remote") {
      syncLocalAccountProfile(nextProfile);
    }

    if (updates.name?.trim()) {
      const nextName = updates.name.trim();
      setEvents((prev) =>
        prev.map((event) =>
          event.organizerId === profile.organizerId
            ? { ...event, organizer: nextName }
            : event,
        ),
      );
    }

    if (!apiToken) {
      return;
    }

    if (updates.notificationPreferences) {
      void apiUpdatePreferences(apiToken, updates.notificationPreferences).catch(
        () => {
          // Preferência permanece aplicada localmente.
        },
      );
    }

    const profilePayload: {
      name?: string;
      neighborhood?: string;
      bio?: string;
      interests?: string[];
    } = {};
    if (updates.name !== undefined) profilePayload.name = updates.name;
    if (updates.neighborhood !== undefined) {
      profilePayload.neighborhood = updates.neighborhood;
    }
    if (updates.bio !== undefined) profilePayload.bio = updates.bio;
    if (updates.interests !== undefined) {
      profilePayload.interests = updates.interests;
    }

    if (Object.keys(profilePayload).length > 0) {
      void apiUpdateProfile(apiToken, profilePayload)
        .then((apiProfile) => setProfile(apiProfile))
        .catch(() => {
          // Mantém a edição local se a API falhar.
        });
    }
  };

  const handleAddReport = (
    input: Omit<UserReport, "id" | "createdAt" | "status">,
  ) => {
    const localReport: UserReport = {
      ...input,
      id: `report-${Date.now()}`,
      createdAt: new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date()),
      status: "EM_ANALISE",
    };

    if (apiToken) {
      void apiCreateReport(apiToken, {
        eventId: input.eventId,
        eventTitle: input.eventTitle,
        targetType: input.targetType,
        reviewId: input.reviewId,
        reason: input.reason,
        description: input.description,
      })
        .then((report) => setReports((prev) => [report, ...prev]))
        .catch(() => setReports((prev) => [localReport, ...prev]));
      return;
    }

    setReports((prev) => [localReport, ...prev]);
  };

  const handleLogin = (result: AuthResult) => {
    setSession({
      token: result.token,
      mode: result.mode ?? "remote",
    });
    setProfile(result.profile);
    navigate("/feed");
  };

  const handleDemoLogin = () => {
    handleLogin(demoLogin());
  };

  const handleToggleAuth = () => {
    if (isAuthenticated) {
      handleLogout();
      return;
    }
    navigate("/login");
  };

  const handleLogout = () => {
    setSession(null);
    setProfile(INITIAL_USER_PROFILE);
    navigate("/login");
  };

  const handleMarkAllAlertsRead = () => {
    setNotifications((prev) =>
      prev.map((notification) => ({ ...notification, read: true })),
    );

    if (apiToken) {
      void apiMarkNotificationsRead(apiToken).catch(() => {
        // Mantém o estado local.
      });
    }
  };

  const handleChangePassword = async (
    currentPassword: string,
    newPassword: string,
  ) => {
    if (session?.mode === "remote" && apiToken) {
      await apiChangePassword(apiToken, currentPassword, newPassword);
      return;
    }

    if (!session) {
      throw new Error("Entre na conta para alterar a senha.");
    }

    changeLocalPassword(profile.email, currentPassword, newPassword);
  };

  const activeEvent =
    route === "evento"
      ? events.find((event) => event.id === eventId)
      : undefined;

  const PAGE_TITLES: Record<string, string> = {
    home: "IlhaRolê · O pulso cultural de São Luís",
    feed: "Rolês da ilha · IlhaRolê",
    mapa: "Mapa dos Rolês · IlhaRolê",
    evento: "Evento · IlhaRolê",
    login: "Entrar · IlhaRolê",
    "minha-agenda": "Minha agenda · IlhaRolê",
    organizador: "Enviar rolê · IlhaRolê",
    perfil: "Seu perfil · IlhaRolê",
    creditos: "Créditos das fotos · IlhaRolê",
    "redefinir-senha": "Redefinir senha · IlhaRolê",
  };

  useEffect(() => {
    const title = activeEvent
      ? `${activeEvent.title} · IlhaRolê`
      : PAGE_TITLES[route] ?? "Página não encontrada · IlhaRolê";
    document.title = title;

    const ogTitle = document.querySelector('meta[property="og:title"]');
    ogTitle?.setAttribute("content", title);

    if (activeEvent) {
      const ogDescription = document.querySelector(
        'meta[property="og:description"]',
      );
      ogDescription?.setAttribute("content", activeEvent.description);
    }
  }, [activeEvent, route]);

  let page;

  switch (route) {
    case "home":
      page = <HomePage />;
      break;
    case "evento":
      page = (
        <EventDetailsPage
          event={activeEvent}
          isAuthenticated={isAuthenticated}
          currentUserId={session ? profile.id : null}
          onToggleFavorite={handleToggleFavorite}
          onAddReview={handleAddReview}
          onReport={handleAddReport}
        />
      );
      break;
    case "login":
      page = <LoginPage onLogin={handleLogin} notice={loginNotice} />;
      break;
    case "redefinir-senha":
      page = (
        <ResetPasswordPage
          initialToken={searchParams.get("token") ?? ""}
          onDone={() => navigate("/login?redefinida=1")}
        />
      );
      break;
    case "minha-agenda":
      page = (
        <AgendaPage
          events={events}
          notifications={notifications}
          onToggleFavorite={handleToggleFavorite}
        />
      );
      break;
    case "organizador":
      page = (
        <OrganizerPage
          events={events}
          organizerId={profile.organizerId}
          organizerName={profile.name}
          onCancelEvent={handleCancelEvent}
          onPublishEvent={handlePublishEvent}
        />
      );
      break;
    case "creditos":
      page = <CreditsPage />;
      break;
    case "perfil":
      page = session ? (
        <ProfilePage
          profile={profile}
          events={events}
          notifications={notifications}
          reports={reports}
          onUpdateProfile={handleUpdateProfile}
          onMarkAllAlertsRead={handleMarkAllAlertsRead}
          onToggleFavorite={handleToggleFavorite}
          onChangePassword={handleChangePassword}
          onLogout={handleLogout}
        />
      ) : (
        <GuestProfilePage onDemoLogin={handleDemoLogin} />
      );
      break;
    case "mapa":
      page = (
        <MapPage events={events} onToggleFavorite={handleToggleFavorite} />
      );
      break;
    case "feed":
      page = (
        <FeedPage events={events} onToggleFavorite={handleToggleFavorite} />
      );
      break;
    default:
      page = <NotFoundPage pathname={pathname} />;
      break;
  }

  return (
    <>
      <PreloaderSvg />

      <SiteHeader
        currentPath={pathname}
        isAuthenticated={isAuthenticated}
        userName={profile.name}
        onToggleAuth={handleToggleAuth}
        favoriteCount={favoritesCount}
        overHero={isHome}
      />

      <main
        id="conteudo"
        className={isHome ? "site-main site-main--home" : "site-main"}
      >
        {isHome ? (
          <HomePage />
        ) : (
          <div
            key={`${route}-${eventId ?? "raiz"}`}
            className={`page-shell page-enter ${
              route === "mapa" ? "page-shell--map" : ""
            }`}
          >
            <Suspense
              fallback={
                <p className="page-loading" role="status">
                  Carregando a ilha…
                </p>
              }
            >
              {page}
            </Suspense>
          </div>
        )}
      </main>

      {route === "mapa" ? null : <Footer />}
    </>
  );
}

export default App;
