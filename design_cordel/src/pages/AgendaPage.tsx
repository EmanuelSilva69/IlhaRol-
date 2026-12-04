import { useEffect, useRef, useState } from "react";

import Photo from "../components/editorial/Photo";
import Reveal from "../components/editorial/Reveal";
import { eventPhoto } from "../lib/eventMedia";
import { categoryLabel } from "../lib/categories";
import { usePulse } from "../lib/usePulse";
import type { CulturalEvent, UserNotification } from "../types/event";

interface AgendaPageProps {
  events: CulturalEvent[];
  notifications: UserNotification[];
  onToggleFavorite: (eventId: string) => void;
}

const MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];
const WEEKDAYS = ["DOM", "SEG", "TER", "QUA", "QUI", "SEX", "SÁB"];

function dateParts(isoDate: string) {
  const date = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) {
    return { day: "--", month: "---", weekday: "---" };
  }
  return {
    day: String(date.getDate()).padStart(2, "0"),
    month: MONTHS[date.getMonth()],
    weekday: WEEKDAYS[date.getDay()],
  };
}

export function AgendaPage({
  events,
  notifications,
  onToggleFavorite,
}: AgendaPageProps) {
  const favoriteEvents = events
    .filter((event) => event.isFavorite)
    .sort((a, b) => a.date.localeCompare(b.date));
  const { pulseId, pulse } = usePulse();
  const [removingId, setRemovingId] = useState<string | null>(null);
  const removeTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (removeTimer.current) {
        window.clearTimeout(removeTimer.current);
      }
    },
    [],
  );

  // O pulso só é percebido se a linha sobreviver ao clique: marcamos, animamos
  // a saída e aí sim removemos do estado (que persiste no localStorage).
  const handleRemove = (eventId: string) => {
    if (removingId === eventId) {
      return;
    }

    pulse(eventId);
    setRemovingId(eventId);

    if (removeTimer.current) {
      window.clearTimeout(removeTimer.current);
    }

    removeTimer.current = window.setTimeout(() => {
      onToggleFavorite(eventId);
      setRemovingId(null);
    }, 280);
  };

  const unreadAlerts = notifications.filter(
    (notification) => !notification.read,
  );

  return (
    <div className="agenda-page">
      <header className="agenda-head">
        <div>
          <p className="eyebrow">Sua programação</p>
          <h1 className="agenda-title">Minha agenda</h1>
        </div>
        <a className="btn-line" href="#/feed">
          Explorar mais eventos <span aria-hidden="true">→</span>
        </a>
      </header>

      <div className="agenda-layout">
        <section aria-label="Eventos salvos">
          <div className="panel-title">
            <h2>
              {favoriteEvents.length}{" "}
              {favoriteEvents.length === 1 ? "evento salvo" : "eventos salvos"}
            </h2>
            <span className="mono" style={{ fontSize: "0.58rem" }}>
              por data
            </span>
          </div>

          {favoriteEvents.length === 0 ? (
            <div role="status" className="agenda-empty">
              <p className="eyebrow">Nada marcado ainda</p>
              <p
                style={{
                  margin: "0.4rem 0 1rem",
                  maxWidth: "46ch",
                  color: "var(--muted)",
                }}
              >
                Use o botão de salvar no feed ou na ficha de um evento para
                montar a sua programação.
              </p>
              <a className="btn-line" href="#/feed">
                Ir para o feed <span aria-hidden="true">→</span>
              </a>
            </div>
          ) : (
            <Reveal as="ol" className="agenda-list" stagger={40}>
              {favoriteEvents.map((event) => {
                const date = dateParts(event.date);
                const photo = eventPhoto(event);
                const isCancelled = event.status === "CANCELADO";

                return (
                  <li
                    key={event.id}
                    className={`agenda-row ${
                      isCancelled ? "is-cancelled" : ""
                    } ${removingId === event.id ? "is-removing" : ""}`}
                  >
                    <div className="agenda-date" aria-hidden="true">
                      <strong>{date.day}</strong>
                      <span>
                        {date.month} · {date.weekday}
                      </span>
                    </div>

                    <a
                      className="agenda-thumb"
                      href={`#/evento/${event.id}`}
                      tabIndex={-1}
                      aria-hidden="true"
                    >
                      <Photo
                        src={photo.src}
                        alt={photo.alt}
                        tone={photo.tone}
                        aspect="4/3"
                        priority
                      />
                    </a>

                    <div className="agenda-body">
                      <h3>
                        <a href={`#/evento/${event.id}`}>{event.title}</a>
                        {isCancelled ? (
                          <span className="agenda-badge">Cancelado</span>
                        ) : null}
                      </h3>

                      <p className="agenda-where">
                        {categoryLabel(event.category)} · {event.time} ·{" "}
                        {event.location} · {event.neighborhood}
                      </p>

                      <div className="agenda-actions">
                        <a href={`#/evento/${event.id}`}>Ver detalhes →</a>
                        <button
                          type="button"
                          onClick={() => handleRemove(event.id)}
                          className={
                            pulseId === event.id ? "is-pulsing" : undefined
                          }
                        >
                          Remover da agenda
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </Reveal>
          )}
        </section>

        <aside className="agenda-aside" aria-label="Avisos de atualização">
          <div className="panel-title">
            <h2>Avisos de atualização</h2>
            <span className="mono" style={{ fontSize: "0.55rem" }}>
              {unreadAlerts.length} não lidos
            </span>
          </div>

          {notifications.length === 0 ? (
            <p style={{ color: "var(--muted)", fontSize: "0.8rem" }}>
              Nenhum aviso por aqui.
            </p>
          ) : (
            notifications.map((notification) => (
              <article className="agenda-notice" key={notification.id}>
                <span className="mono">
                  {notification.type === "CANCELAMENTO_EVENTO"
                    ? "Cancelamento"
                    : notification.type === "ALTERACAO_EVENTO"
                      ? "Alteração"
                      : "Novo evento"}
                </span>
                <strong>{notification.eventTitle}</strong>
                <p>{notification.content}</p>
                <a
                  href={`#/evento/${notification.eventId}`}
                  style={{ fontSize: "0.72rem" }}
                >
                  Abrir evento →
                </a>
              </article>
            ))
          )}

          <a
            className="btn-line"
            href="#/perfil"
            style={{ marginTop: "0.9rem" }}
          >
            Preferências de alerta
          </a>
        </aside>
      </div>
    </div>
  );
}

export default AgendaPage;
