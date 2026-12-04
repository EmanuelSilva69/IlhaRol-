import type { ReactNode } from "react";

import type { CulturalEvent } from "../../types/event";

interface SectionHeaderProps {
  title: string;
  description: string;
}

/** Cabeçalho padrão de cada aba: título curto + explicação em uma linha. */
export function ProfileSectionHeader({ title, description }: SectionHeaderProps) {
  return (
    <header className="profile-block">
      <h2 className="profile-block__title">{title}</h2>
      <p className="profile-block__desc">{description}</p>
    </header>
  );
}

const STATUS_MODIFIER: Record<CulturalEvent["status"], string> = {
  ATIVO: "profile-chip--calm",
  REALIZADO: "profile-chip--muted",
  CANCELADO: "profile-chip--alert",
};

export function ProfileStatusBadge({
  status,
}: {
  status: CulturalEvent["status"];
}) {
  return (
    <span className={`profile-chip ${STATUS_MODIFIER[status]}`}>{status}</span>
  );
}

interface EmptyStateProps {
  title: string;
  description: string;
  actionHref: string;
  actionLabel: string;
}

export function ProfileEmptyState({
  title,
  description,
  actionHref,
  actionLabel,
}: EmptyStateProps) {
  return (
    <div role="status" className="profile-empty">
      <p className="profile-empty__title">{title}</p>
      <p className="profile-empty__desc">{description}</p>
      <a href={actionHref} className="profile-btn profile-btn--primary">
        {actionLabel}
      </a>
    </div>
  );
}

interface PreferenceToggleProps {
  id: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  description: string;
}

export function ProfilePreferenceToggle({
  id,
  checked,
  onChange,
  title,
  description,
}: PreferenceToggleProps) {
  return (
    <label htmlFor={id} className="profile-toggle">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="profile-toggle__input"
      />
      <span>
        <span className="profile-toggle__title">{title}</span>
        <span className="profile-toggle__desc">{description}</span>
      </span>
    </label>
  );
}

/** Cadeado discreto dos campos travados (e-mail e tipo de conta). */
export function LockedFieldLabel({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={htmlFor} className="profile-label">
      <span className="profile-lock">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <rect x="4.5" y="10" width="15" height="10" />
          <path d="M8 10V7a4 4 0 0 1 8 0v3" />
        </svg>
        {children}
      </span>
    </label>
  );
}
