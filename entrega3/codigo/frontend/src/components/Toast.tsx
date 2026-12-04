import { useEffect, useState } from "react";

interface ToastProps {
  message: string;
  /** Precisa ser estável (useCallback) para o timer não reiniciar a cada render. */
  onClose: () => void;
  duration?: number;
  variant?: "default" | "error";
}

/**
 * Aviso flutuante de confirmação ou erro: entra deslizando do rodapé, permanece
 * alguns segundos e sai com fade. Anunciado por leitores de tela.
 */
export function Toast({
  message,
  onClose,
  duration = 3200,
  variant = "default",
}: ToastProps) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    setLeaving(false);

    const startLeaving = window.setTimeout(() => setLeaving(true), duration);
    const remove = window.setTimeout(onClose, duration + 220);

    return () => {
      window.clearTimeout(startLeaving);
      window.clearTimeout(remove);
    };
  }, [message, duration, onClose]);

  const isError = variant === "error";

  return (
    <div
      role={isError ? "alert" : "status"}
      aria-live={isError ? "assertive" : "polite"}
      className={`fixed bottom-4 left-4 right-4 z-50 border-2 border-black px-4 py-3 text-xs font-black uppercase tracking-wide text-white shadow-[4px_4px_0_0_rgba(0,0,0,0.25)] sm:left-auto sm:right-5 sm:max-w-sm ${
        isError ? "bg-[#b91c1c]" : "bg-black"
      } ${leaving ? "toast-leave" : "toast-enter"}`}
    >
      {message}
    </div>
  );
}

export default Toast;
