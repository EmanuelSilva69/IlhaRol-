import type { CulturalEvent, EventReview, UserReport, UserRole } from "../../types/event";

/** Interesses oferecidos no formulário de perfil. */
export const PROFILE_INTERESTS = [
  "Bumba Meu Boi",
  "Música e reggae",
  "Teatro",
  "Gastronomia",
  "Museus",
  "Tambor de Crioula",
  "Samba e pagode",
  "Orla e praia",
  "Feirinhas",
  "Cinema",
] as const;

export const ROLE_LABELS: Record<UserRole, string> = {
  visitor: "Espectador",
  producer: "Produtor cultural",
  admin: "Administrador",
};

export const REPORT_REASON_LABELS: Record<string, string> = {
  INFORMACAO_FALSA: "Informação falsa / evento fraudulento",
  DISCURSO_OFENSIVO: "Conteúdo ofensivo ou inadequado",
  SPAM: "Spam / propaganda enganosa",
};

export const REVIEW_STATUS_LABELS: Record<UserReport["status"], string> = {
  EM_ANALISE: "Em análise",
};

export interface ProfileReviewEntry {
  event: CulturalEvent;
  review: EventReview;
}

export type ProfileTabId =
  | "dados"
  | "agenda"
  | "avaliacoes"
  | "eventos"
  | "notificacoes"
  | "denuncias"
  | "seguranca";

export interface ProfileTabDescriptor {
  id: ProfileTabId;
  label: string;
  count?: number;
}

export function formatProfileDate(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00`);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function initialsFor(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("") || "IR"
  );
}

export function starsFor(rating: number): string {
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}
