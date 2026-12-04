import { useCallback, useEffect, useState, type FormEvent } from "react";

import Toast from "../Toast";
import { SAO_LUIS_NEIGHBORHOODS } from "../../data/mockEvents";
import type { UserProfile } from "../../types/event";
import { LockedFieldLabel, ProfileSectionHeader } from "./ProfileBlocks";
import { PROFILE_INTERESTS, ROLE_LABELS } from "./profileCatalog";

interface ProfileDataTabProps {
  profile: UserProfile;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
}

interface ProfileForm {
  name: string;
  neighborhood: string;
  bio: string;
  interests: string[];
}

function formFromProfile(profile: UserProfile): ProfileForm {
  return {
    name: profile.name,
    neighborhood: profile.neighborhood,
    bio: profile.bio,
    interests: profile.interests,
  };
}

/** Aba "Meus dados": edição dos campos livres e leitura dos travados. */
export function ProfileDataTab({ profile, onUpdateProfile }: ProfileDataTabProps) {
  const [form, setForm] = useState<ProfileForm>(() => formFromProfile(profile));
  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    setForm(formFromProfile(profile));
  }, [profile.name, profile.neighborhood, profile.bio, profile.interests]);

  const toggleInterest = (interest: string) => {
    setForm((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((item) => item !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();

    if (form.name.trim().length < 2) {
      setToast("Informe um nome com pelo menos 2 caracteres.");
      return;
    }

    onUpdateProfile({
      name: form.name.trim(),
      neighborhood: form.neighborhood,
      bio: form.bio.trim(),
      interests: form.interests,
    });
    setToast("Perfil atualizado com sucesso.");
  };

  return (
    <div>
      <ProfileSectionHeader
        title="Dados do perfil"
        description="Como você aparece na ilha: nome, bairro e interesses."
      />

      <form onSubmit={handleSubmit} className="profile-form">
        <div className="profile-form__grid">
          <div>
            <label htmlFor="profile-name" className="profile-label">
              Nome completo
            </label>
            <input
              id="profile-name"
              type="text"
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
              autoComplete="name"
              className="profile-input"
            />
          </div>

          <div>
            <LockedFieldLabel htmlFor="profile-email">E-mail</LockedFieldLabel>
            <input
              id="profile-email"
              type="email"
              value={profile.email}
              readOnly
              className="profile-input profile-input--locked"
            />
          </div>
        </div>

        <div className="profile-form__grid">
          <div>
            <label htmlFor="profile-neighborhood" className="profile-label">
              Bairro de interesse
            </label>
            <select
              id="profile-neighborhood"
              value={form.neighborhood}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  neighborhood: event.target.value,
                }))
              }
              className="profile-select"
            >
              {SAO_LUIS_NEIGHBORHOODS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <LockedFieldLabel htmlFor="profile-role">
              Tipo de conta
            </LockedFieldLabel>
            <input
              id="profile-role"
              type="text"
              value={ROLE_LABELS[profile.role]}
              readOnly
              className="profile-input profile-input--locked"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-bio" className="profile-label">
            Bio curta
          </label>
          <textarea
            id="profile-bio"
            rows={3}
            value={form.bio}
            onChange={(event) =>
              setForm((prev) => ({ ...prev, bio: event.target.value }))
            }
            placeholder="Conte um pouco sobre você e sua relação com a cultura local."
            className="profile-textarea"
          />
        </div>

        <fieldset className="profile-fieldset">
          <legend className="profile-legend">Preferências culturais</legend>
          <div className="profile-interests">
            {PROFILE_INTERESTS.map((interest) => (
              <label key={interest} className="profile-interest">
                <input
                  type="checkbox"
                  checked={form.interests.includes(interest)}
                  onChange={() => toggleInterest(interest)}
                  className="profile-check"
                />
                {interest}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="profile-actions">
          <button type="submit" className="profile-btn profile-btn--primary profile-btn--md">
            Salvar alterações
          </button>
          <button
            type="button"
            onClick={() => setForm(formFromProfile(profile))}
            className="profile-btn profile-btn--ghost profile-btn--md"
          >
            Descartar mudanças
          </button>
        </div>
      </form>

      {toast && <Toast message={toast} onClose={closeToast} />}
    </div>
  );
}

export default ProfileDataTab;
