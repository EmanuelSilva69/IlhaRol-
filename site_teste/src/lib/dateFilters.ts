export type EventPeriod =
  | "TODOS"
  | "HOJE"
  | "FIM_DE_SEMANA"
  | "PROXIMOS_7_DIAS"
  | "PASSADOS";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function parseEventDate(isoDate: string): Date | null {
  const date = new Date(`${isoDate}T12:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Janela do fim de semana corrente, como par de dias `YYYY-MM-DD`.
 * De segunda a sábado aponta para o próximo sábado e domingo; no domingo
 * aponta para o próprio domingo e o sábado anterior (o fim de semana em curso).
 */
export function weekendWindow(now: Date = new Date()): {
  saturday: string;
  sunday: string;
} {
  const today = startOfDay(now);
  const weekday = today.getDay();

  const offset = weekday === 0 ? -1 : (6 - weekday + 7) % 7;
  const saturday = new Date(today.getTime() + offset * DAY_MS);
  const sunday = new Date(saturday.getTime() + DAY_MS);

  const iso = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
      date.getDate(),
    ).padStart(2, "0")}`;

  return { saturday: iso(saturday), sunday: iso(sunday) };
}

/**
 * Filtro de período do feed. Substitui a lista fixa de datas que existia na
 * página: um evento novo cai no fim de semana certo sem edição manual.
 */
export function matchesPeriod(
  event: { date: string; status: string },
  period: EventPeriod,
  now: Date = new Date(),
): boolean {
  if (period === "TODOS") {
    return true;
  }

  if (period === "PASSADOS") {
    return event.status === "REALIZADO";
  }

  const eventDate = parseEventDate(event.date);
  if (!eventDate) {
    return false;
  }

  if (period === "HOJE") {
    const today = startOfDay(now);
    return startOfDay(eventDate).getTime() === today.getTime();
  }

  if (period === "PROXIMOS_7_DIAS") {
    const today = startOfDay(now);
    const limit = new Date(today.getTime() + 7 * DAY_MS);
    const eventDay = startOfDay(eventDate).getTime();
    return eventDay >= today.getTime() && eventDay <= limit.getTime();
  }

  const { saturday, sunday } = weekendWindow(now);
  return event.date === saturday || event.date === sunday;
}

/** Rótulo do período relativo a hoje, para a opção do select. */
export function weekendWindowLabel(now: Date = new Date()): string {
  const { saturday, sunday } = weekendWindow(now);
  const format = (iso: string) =>
    new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(
      new Date(`${iso}T12:00:00`),
    );

  return `Fim de semana · ${format(saturday)} a ${format(sunday)}`;
}
