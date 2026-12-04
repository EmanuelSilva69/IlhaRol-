import type {
  CulturalEvent,
  UserNotification,
  UserProfile,
  UserReport,
  AuthMode,
} from "../types/event";

export const APP_STATE_KEY = "ilharole:state:v1";

export interface AuthSession {
  token: string;
  mode: AuthMode;
}

export interface PersistedAppState {
  version: 1;
  events: CulturalEvent[];
  notifications: UserNotification[];
  reports: UserReport[];
  profile: UserProfile;
  session: AuthSession | null;
}

function isSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== "object") {
    return false;
  }
  const session = value as Partial<AuthSession>;
  return (
    typeof session.token === "string" &&
    (session.mode === "remote" ||
      session.mode === "local" ||
      session.mode === "demo")
  );
}

/**
 * Lê o estado versionado do navegador. Qualquer falha (modo privado, JSON
 * corrompido, versão antiga) devolve a semente, nunca quebra a aplicação.
 */
export function loadAppState(fallback: PersistedAppState): PersistedAppState {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(APP_STATE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    if (!parsed || parsed.version !== 1) {
      return fallback;
    }

    const savedEvents = Array.isArray(parsed.events)
      ? parsed.events
      : fallback.events;

    // Semeia só o que falta: um estado antigo não esconde eventos novos da
    // agenda, e as marcações do usuário (favoritos, cancelamentos) ficam.
    const savedIds = new Set(savedEvents.map((event) => event.id));
    const events = [
      ...savedEvents,
      ...fallback.events.filter((event) => !savedIds.has(event.id)),
    ];

    return {
      version: 1,
      events,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
      reports: Array.isArray(parsed.reports)
        ? parsed.reports
        : fallback.reports,
      profile:
        parsed.profile && typeof parsed.profile === "object"
          ? parsed.profile
          : fallback.profile,
      session: isSession(parsed.session) ? parsed.session : null,
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: PersistedAppState): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
  } catch {
    // Modo privado ou cota cheia: a sessão segue em memória.
  }
}
