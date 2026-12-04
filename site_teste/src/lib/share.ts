/**
 * Link canônico e cópia para a área de transferência com fallback manual
 * (navegadores sem Clipboard API ou fora de contexto seguro).
 */
export function buildEventUrl(eventId: string): string {
  return `${window.location.origin}${window.location.pathname}#/evento/${eventId}`;
}

export async function copyEventLink(eventId: string): Promise<string> {
  const url = buildEventUrl(eventId);

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(url);
      return `Link público copiado: ${url}`;
    } catch {
      // segue para o fallback de seleção manual
    }
  }

  try {
    const field = document.createElement("textarea");
    field.value = url;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand("copy");
    document.body.removeChild(field);

    if (copied) {
      return `Link público copiado: ${url}`;
    }
  } catch {
    // sem permissão de cópia: informa o endereço para cópia manual
  }

  return `Não foi possível copiar automaticamente. Copie o endereço: ${url}`;
}
