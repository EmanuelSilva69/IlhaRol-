import { type FormEvent, useState } from "react";

import Photo from "../components/editorial/Photo";
import RollingText from "../components/typography/RollingText";
import { HERO_PHOTO } from "../data/slzMedia";
import { SAO_LUIS_NEIGHBORHOODS } from "../data/mockEvents";
import {
  forgotPassword,
  isApiError,
  login as apiLogin,
  register as apiRegister,
  type AuthResult,
} from "../lib/api";
import {
  demoLogin,
  isLocalAuthError,
} from "../lib/localAuth";

interface LoginPageProps {
  onLogin: (result: AuthResult) => void;
  /** Mensagem vinda de /login?redefinida=1 depois do reset de senha. */
  notice?: string | null;
}

const INTERESTS = [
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
];

export function LoginPage({ onLogin, notice = null }: LoginPageProps) {
  const [mode, setMode] = useState<"entrar" | "criar">("entrar");
  const [showRecovery, setShowRecovery] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginFeedback, setLoginFeedback] = useState<string | null>(null);
  const [loginError, setLoginError] = useState(false);
  const [loginShake, setLoginShake] = useState(0);

  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerNeighborhood, setRegisterNeighborhood] = useState<string>(
    SAO_LUIS_NEIGHBORHOODS[0],
  );
  const [registerInterests, setRegisterInterests] = useState<string[]>([
    "Bumba Meu Boi",
    "Música e reggae",
  ]);
  const [registerIsProducer, setRegisterIsProducer] = useState(false);
  const [registerFeedback, setRegisterFeedback] = useState<string | null>(null);
  const [registerError, setRegisterError] = useState(false);
  const [registerShake, setRegisterShake] = useState(0);

  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryFeedback, setRecoveryFeedback] = useState<string | null>(null);
  const [recoveryError, setRecoveryError] = useState(false);
  const [recoveryToken, setRecoveryToken] = useState<string | null>(null);

  const toggleInterest = (interest: string) => {
    setRegisterInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest],
    );
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setLoginError(true);
      setLoginShake((current) => current + 1);
      setLoginFeedback("Informe e-mail e senha para entrar.");
      return;
    }

    setLoginError(false);

    try {
      const result = await apiLogin(loginEmail.trim(), loginPassword);
      onLogin(result);
      setLoginFeedback(`Bem-vindo de volta, ${result.profile.name}.`);
    } catch (error) {
      setLoginError(true);
      setLoginShake((current) => current + 1);
      setLoginFeedback(
        isApiError(error) || isLocalAuthError(error)
          ? error.message
          : "Não foi possível entrar agora. Tente de novo.",
      );
    }
  };

  const handleRegister = async (event: FormEvent) => {
    event.preventDefault();
    if (
      !registerName.trim() ||
      !registerEmail.trim() ||
      !registerPassword.trim()
    ) {
      setRegisterError(true);
      setRegisterShake((current) => current + 1);
      setRegisterFeedback("Preencha nome, e-mail e senha para criar a conta.");
      return;
    }
    if (registerPassword.length < 8) {
      setRegisterError(true);
      setRegisterShake((current) => current + 1);
      setRegisterFeedback("A senha precisa ter pelo menos 8 caracteres.");
      return;
    }

    setRegisterError(false);

    try {
      const result = await apiRegister({
        name: registerName.trim(),
        email: registerEmail.trim(),
        password: registerPassword,
        neighborhood: registerNeighborhood,
        interests: registerInterests,
        role: registerIsProducer ? "producer" : "visitor",
      });
      onLogin(result);
      setRegisterFeedback(`Conta criada. Bom te ter na ilha, ${result.profile.name}.`);
    } catch (error) {
      setRegisterError(true);
      setRegisterShake((current) => current + 1);
      setRegisterFeedback(
        isApiError(error) || isLocalAuthError(error)
          ? error.message
          : "Não foi possível criar a conta agora. Tente novamente.",
      );
    }
  };

  const handleRecovery = async (event: FormEvent) => {
    event.preventDefault();

    if (!recoveryEmail.trim()) {
      setRecoveryError(true);
      setRecoveryFeedback("Informe o e-mail para receber o link.");
      return;
    }

    try {
      const result = await forgotPassword(recoveryEmail.trim());
      setRecoveryError(false);
      setRecoveryFeedback(result.message);
      setRecoveryToken(result.token ?? null);
    } catch (error) {
      setRecoveryError(true);
      setRecoveryFeedback(
        isApiError(error)
          ? error.message
          : "Não foi possível pedir a recuperação agora.",
      );
    }
  };

  return (
    <div className="login-page">
      <div className="login-visual">
        <Photo
          src={HERO_PHOTO.src}
          alt={HERO_PHOTO.alt}
          tone={HERO_PHOTO.tone}
          aspect="auto"
        />
        <div className="login-visual-copy">
          <p className="eyebrow" style={{ color: "var(--accent-2-on-dark)" }}>
            IlhaRolê · São Luís
          </p>
          <h2>A ilha acontece aqui.</h2>
          <p>
            Salve seus rolês favoritos, acompanhe mudanças de última hora e
            receba avisos de quem faz cultura na cidade.
          </p>
        </div>
      </div>

      <div className="login-panel">
        <div className="login-card">
          <p className="eyebrow">Sua conta</p>
          <h1 className="login-title">
            {mode === "entrar" ? "Entrar" : "Criar conta"}
          </h1>

          <div className="login-tabs" role="tablist" aria-label="Acesso à conta">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "entrar"}
              aria-controls="login-panel-entrar"
              onClick={() => setMode("entrar")}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "criar"}
              aria-controls="login-panel-criar"
              onClick={() => setMode("criar")}
            >
              Criar conta
            </button>
          </div>

          <div
            id="login-panel-entrar"
            role="tabpanel"
            hidden={mode !== "entrar"}
          >
            <form
              onSubmit={handleLogin}
              onAnimationEnd={() => setLoginShake(0)}
              className={`login-form ${loginShake ? "anim-shake" : ""}`}
            >
              <div>
                <label htmlFor="login-email">E-mail cadastrado</label>
                <input
                  id="login-email"
                  type="email"
                  value={loginEmail}
                  onChange={(event) => setLoginEmail(event.target.value)}
                  placeholder="voce@exemplo.com"
                  required
                  autoComplete="email"
                  maxLength={160}
                  aria-invalid={loginError}
                  aria-describedby={loginError ? "login-error" : undefined}
                  style={{ width: "100%" }}
                />
              </div>

              <div>
                <label htmlFor="login-password">Senha</label>
                <input
                  id="login-password"
                  type="password"
                  value={loginPassword}
                  onChange={(event) => setLoginPassword(event.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  aria-invalid={loginError}
                  aria-describedby={loginError ? "login-error" : undefined}
                  style={{ width: "100%" }}
                />
              </div>

              <button type="submit" className="login-submit">
                <RollingText hover="Bora">Entrar</RollingText>
              </button>

              <div className="login-links">
                <button
                  type="button"
                  onClick={() => setShowRecovery((value) => !value)}
                  aria-expanded={showRecovery}
                >
                  Esqueci minha senha
                </button>
                <button type="button" onClick={() => setMode("criar")}>
                  Criar conta
                </button>
              </div>
            </form>

            {notice && !loginFeedback && (
              <p role="status" className="login-feedback">
                {notice}
              </p>
            )}

            {loginFeedback && (
              <p
                id="login-error"
                role={loginError ? "alert" : "status"}
                aria-live={loginError ? "assertive" : "polite"}
                className={`login-feedback ${loginError ? "is-error" : ""}`}
              >
                {loginFeedback}
              </p>
            )}

            {showRecovery && (
              <div className="login-recovery">
                <form onSubmit={handleRecovery} className="login-form">
                  <div>
                    <label htmlFor="recovery-email">E-mail cadastrado</label>
                    <input
                      id="recovery-email"
                      type="email"
                      value={recoveryEmail}
                      onChange={(event) =>
                        setRecoveryEmail(event.target.value)
                      }
                      placeholder="voce@exemplo.com"
                      required
                      autoComplete="email"
                      maxLength={160}
                      aria-invalid={recoveryError}
                      aria-describedby={
                        recoveryError ? "recovery-feedback" : undefined
                      }
                      style={{ width: "100%" }}
                    />
                  </div>
                  <button type="submit" className="login-submit">
                    Enviar link de redefinição
                  </button>
                </form>
                {recoveryFeedback && (
                  <p
                    id="recovery-feedback"
                    role={recoveryError ? "alert" : "status"}
                    aria-live={recoveryError ? "assertive" : "polite"}
                    className={`login-feedback ${
                      recoveryError ? "is-error" : ""
                    }`}
                  >
                    {recoveryFeedback}
                  </p>
                )}

                {recoveryFeedback && (
                  <a
                    className="login-reset-link"
                    href={
                      recoveryToken
                        ? `/redefinir-senha?token=${encodeURIComponent(recoveryToken)}`
                        : "/redefinir-senha"
                    }
                  >
                    Já tenho o código · Redefinir senha →
                  </a>
                )}
              </div>
            )}

            <div className="login-demo">
              <button type="button" onClick={() => onLogin(demoLogin())}>
                Entrar com conta de demonstração
              </button>
            </div>
          </div>

          <div
            id="login-panel-criar"
            role="tabpanel"
            hidden={mode !== "criar"}
          >
            <form
              onSubmit={handleRegister}
              onAnimationEnd={() => setRegisterShake(0)}
              className={`login-form ${registerShake ? "anim-shake" : ""}`}
            >
              <div>
                <label htmlFor="register-name">Nome completo</label>
                <input
                  id="register-name"
                  type="text"
                  value={registerName}
                  onChange={(event) => setRegisterName(event.target.value)}
                  placeholder="Seu nome completo"
                  required
                  minLength={3}
                  maxLength={80}
                  autoComplete="name"
                  aria-invalid={registerError}
                  aria-describedby={registerError ? "register-error" : undefined}
                  style={{ width: "100%" }}
                />
              </div>

              <div>
                <label htmlFor="register-email">E-mail</label>
                <input
                  id="register-email"
                  type="email"
                  value={registerEmail}
                  onChange={(event) => setRegisterEmail(event.target.value)}
                  placeholder="voce@exemplo.com"
                  required
                  maxLength={160}
                  autoComplete="email"
                  aria-invalid={registerError}
                  aria-describedby={registerError ? "register-error" : undefined}
                  style={{ width: "100%" }}
                />
              </div>

              <div>
                <label htmlFor="register-password">Senha</label>
                <input
                  id="register-password"
                  type="password"
                  value={registerPassword}
                  onChange={(event) => setRegisterPassword(event.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  aria-invalid={registerError}
                  aria-describedby={`register-password-hint${
                    registerError ? " register-error" : ""
                  }`}
                  style={{ width: "100%" }}
                />
                <p id="register-password-hint" className="login-hint">
                  Use pelo menos 8 caracteres.
                </p>
              </div>

              <div>
                <label htmlFor="register-neighborhood">Bairro de São Luís</label>
                <select
                  id="register-neighborhood"
                  value={registerNeighborhood}
                  onChange={(event) =>
                    setRegisterNeighborhood(event.target.value)
                  }
                  style={{ width: "100%" }}
                >
                  {SAO_LUIS_NEIGHBORHOODS.map((neighborhood) => (
                    <option key={neighborhood} value={neighborhood}>
                      {neighborhood}
                    </option>
                  ))}
                </select>
              </div>

              <label className="login-producer">
                <input
                  type="checkbox"
                  checked={registerIsProducer}
                  onChange={(event) =>
                    setRegisterIsProducer(event.target.checked)
                  }
                />
                <span>
                  <strong>Sou produtor cultural</strong>
                  Quero publicar e gerenciar eventos na plataforma.
                </span>
              </label>

              <fieldset>
                <legend>Preferências culturais</legend>
                <div className="login-interest-grid">
                  {INTERESTS.map((interest) => (
                    <label key={interest}>
                      <input
                        type="checkbox"
                        checked={registerInterests.includes(interest)}
                        onChange={() => toggleInterest(interest)}
                      />
                      {interest}
                    </label>
                  ))}
                </div>
              </fieldset>

              <button type="submit" className="login-submit">
                <RollingText hover="Bora">Criar conta</RollingText>
              </button>
            </form>

            {registerFeedback && (
              <p
                id="register-error"
                role={registerError ? "alert" : "status"}
                aria-live={registerError ? "assertive" : "polite"}
                className={`login-feedback ${registerError ? "is-error" : ""}`}
              >
                {registerFeedback}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
