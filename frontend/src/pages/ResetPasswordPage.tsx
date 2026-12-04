import { useEffect, useState, type FormEvent } from "react";

import { resetPassword, isApiError } from "../lib/api";
import { isLocalAuthError } from "../lib/localAuth";

interface ResetPasswordPageProps {
  initialToken?: string;
  onDone: () => void;
}

export function ResetPasswordPage({
  initialToken = "",
  onDone,
}: ResetPasswordPageProps) {
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (initialToken) {
      setToken(initialToken);
    }
  }, [initialToken]);

  useEffect(() => {
    if (!success) {
      return;
    }

    const timer = window.setTimeout(onDone, 1200);
    return () => window.clearTimeout(timer);
  }, [success, onDone]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!token.trim()) {
      setFeedback(
        "Informe o código de recuperação. Ele chega junto do link enviado por e-mail.",
      );
      return;
    }
    if (password.length < 8) {
      setFeedback("A nova senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (password !== confirmation) {
      setFeedback("A confirmação não confere com a nova senha.");
      return;
    }

    setFeedback(null);
    setPending(true);

    try {
      const result = await resetPassword(token.trim(), password);
      setFeedback(result.message);
      setSuccess(true);
    } catch (error) {
      setFeedback(
        isApiError(error) || isLocalAuthError(error)
          ? error.message
          : "Não foi possível redefinir a senha agora. Tente novamente.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="reset-page">
      <section className="reset-card" aria-labelledby="reset-title">
        <p className="eyebrow">Recuperar acesso</p>
        <h1 id="reset-title" className="reset-title">
          Redefinir senha
        </h1>
        <p className="reset-lede">
          Use o código recebido no link de recuperação e escolha uma nova senha
          com pelo menos 8 caracteres.
        </p>

        {success ? (
          <div className="reset-success" role="status">
            <p>{feedback}</p>
            <button type="button" className="login-submit" onClick={onDone}>
              Ir para o login
            </button>
          </div>
        ) : (
          <form className="reset-form" onSubmit={handleSubmit} noValidate>
            <div>
              <label htmlFor="reset-token">Código de recuperação</label>
              <input
                id="reset-token"
                type="text"
                value={token}
                onChange={(event) => setToken(event.target.value)}
                placeholder="Cole o código recebido por e-mail"
                autoComplete="one-time-code"
                required
                maxLength={200}
                aria-invalid={Boolean(feedback)}
                aria-describedby={feedback ? "reset-error" : undefined}
                style={{ width: "100%" }}
              />
            </div>

            <div>
              <label htmlFor="reset-password">Nova senha</label>
              <input
                id="reset-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Mínimo de 8 caracteres"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                aria-invalid={Boolean(feedback)}
                aria-describedby={feedback ? "reset-error" : undefined}
                style={{ width: "100%" }}
              />
            </div>

            <div>
              <label htmlFor="reset-confirmation">Confirmar nova senha</label>
              <input
                id="reset-confirmation"
                type="password"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                placeholder="Repita a nova senha"
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                aria-invalid={Boolean(feedback)}
                aria-describedby={feedback ? "reset-error" : undefined}
                style={{ width: "100%" }}
              />
            </div>

            <button type="submit" className="login-submit" disabled={pending}>
              {pending ? "Redefinindo…" : "Redefinir senha"}
            </button>
          </form>
        )}

        {feedback && !success && (
          <p id="reset-error" role="alert" className="login-feedback is-error">
            {feedback}
          </p>
        )}

        <a className="reset-back" href="/login">
          ← Voltar para entrar
        </a>
      </section>
    </div>
  );
}

export default ResetPasswordPage;
