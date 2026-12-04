import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Marca um id como "pulsando" por alguns milissegundos. Usado no favoritar:
 * o feedback aparece só na ação, nunca na montagem da lista.
 */
export function usePulse(duration = 460) {
  const [pulseId, setPulseId] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const pulse = useCallback(
    (id: string) => {
      setPulseId(id);
      if (timer.current) {
        window.clearTimeout(timer.current);
      }
      timer.current = window.setTimeout(() => setPulseId(null), duration);
    },
    [duration],
  );

  useEffect(
    () => () => {
      if (timer.current) {
        window.clearTimeout(timer.current);
      }
    },
    [],
  );

  return { pulseId, pulse };
}
