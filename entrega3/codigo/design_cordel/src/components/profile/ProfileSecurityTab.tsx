import { useState, type FormEvent } from "react";

import type { UserProfile } from "../../types/event";
import { ProfileSectionHeader } from "./ProfileBlocks";
import { formatProfileDate, ROLE_LABELS } from "./profileCatalog";

interface ProfileSecurityTabProps {
  profile: UserProfile;
  onChangePassword: (
    currentPassword: string,
    newPassword: string,
  ) => Promise<void>;
  onLogout: () => void;
}

interface PasswordForm {
  current: string;
  next: string;
  confirm: string;
}

const EMPTY_FORM: PasswordForm = { current: "", next: "", confirm: "" };

/** Aba "Segurança": sessão atual, troca de senha e resumo de dados. */
export function ProfileSecurityTab({
  profile,
  onChangePassword,
  onLogout,
}: ProfileSecurityTabProps) {
  const [passwordForm, setPasswordForm] = useState<PasswordForm>(EMPTY_FORM);
  const [feedback, setFeedback] = useState<string | null>(null);

  const updateField = (key: keyof PasswordForm, value: string) => {
    setPasswordForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!passwordForm.current || !passwordForm.next || !passwordForm.confirm) {
      setFeedback("Preencha a senha atual e a nova senha.");
      return;
    }
    if (passwordForm.next.length < 8) {
      setFeedback("A nova senha deve ter pelo menos 8 caracteres.");
      return;
    }
    if (passwordForm.next !== passwordForm.confirm) {
      setFeedback("A confirmação não confere com a nova senha.");
      return;
    }

    try {
      await onChangePassword(passwordForm.current, passwordForm.next);
      setFeedback("Senha atualizada com sucesso.");
      setPasswordForm(EMPTY_FORM);
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : "Não foi possível alterar a senha.",
      );
    }
  };

  return (
    <div>
      <ProfileSectionHeader
        title="Segurança e privacidade"
        description="Sessão protegida, alteração de senha e resumo dos dados pessoais salvos neste navegador."
      />

      <section className="profile-session">
        <h3 className="profile-session__title">Sessão atual</h3>
        <dl className="profile-session__grid">
          <div>
            <dt className="profile-session__label">Conta</dt>
            <dd className="profile-session__value">{profile.email}</dd>
          </div>
          <div>
            <dt className="profile-session__label">Perfil</dt>
            <dd className="profile-session__value">
              {ROLE_LABELS[profile.role]}
            </dd>
          </div>
          <div>
            <dt className="profile-session__label">Autenticação</dt>
            <dd className="profile-session__value">
              Sessão ativa neste navegador
            </dd>
          </div>
          <div>
            <dt className="profile-session__label">Membro desde</dt>
            <dd className="profile-session__value">
              {formatProfileDate(profile.memberSince)}
            </dd>
          </div>
        </dl>
      </section>

      <form onSubmit={handleSubmit} className="profile-password">
        <h3 className="profile-password__title">Alterar senha</h3>

        <div className="profile-password__grid">
          <div>
            <label htmlFor="password-current" className="profile-label">
              Senha atual
            </label>
            <input
              id="password-current"
              type="password"
              autoComplete="current-password"
              value={passwordForm.current}
              onChange={(event) => updateField("current", event.target.value)}
              className="profile-input"
            />
          </div>
          <div>
            <label htmlFor="password-next" className="profile-label">
              Nova senha
            </label>
            <input
              id="password-next"
              type="password"
              autoComplete="new-password"
              value={passwordForm.next}
              onChange={(event) => updateField("next", event.target.value)}
              className="profile-input"
            />
          </div>
          <div>
            <label htmlFor="password-confirm" className="profile-label">
              Confirmar nova senha
            </label>
            <input
              id="password-confirm"
              type="password"
              autoComplete="new-password"
              value={passwordForm.confirm}
              onChange={(event) => updateField("confirm", event.target.value)}
              className="profile-input"
            />
          </div>
        </div>

        <button type="submit" className="profile-btn profile-btn--primary profile-btn--md">
          Alterar senha
        </button>

        {feedback && (
          <p role="status" className="profile-feedback">
            {feedback}
          </p>
        )}
      </form>

      <section className="profile-policy">
        <h3 className="profile-policy__title">Dados guardados e finalidade</h3>
        <ul className="profile-policy__list">
          <li>Nome, e-mail e bairro: identificação e personalização.</li>
          <li>
            Interesses culturais e preferências: seleção de alertas
            compatíveis.
          </li>
          <li>
            Favoritos, avaliações e denúncias: funcionamento da agenda,
            reputação e moderação.
          </li>
          <li>
            Sua senha nunca aparece em texto e fica somente neste navegador.
          </li>
        </ul>
        <button
          type="button"
          onClick={onLogout}
          className="profile-btn profile-btn--danger profile-btn--md"
        >
          Encerrar sessão
        </button>
      </section>
    </div>
  );
}

export default ProfileSecurityTab;
