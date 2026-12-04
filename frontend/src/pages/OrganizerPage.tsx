import { type FormEvent, useCallback, useMemo, useState } from "react";

import Toast from "../components/Toast";
import Modal from "../components/editorial/Modal";
import { LocationPicker } from "../components/map/LocationPicker";
import { SAO_LUIS_NEIGHBORHOODS } from "../data/mockEvents";
import { CATEGORY_OPTIONS, categoryLabel } from "../lib/categories";
import {
  DEFAULT_COORDINATES,
  neighborhoodCenters,
  type Coordinates,
} from "../lib/geo";
import type {
  CulturalEvent,
  EventCategory,
  NewEventInput,
} from "../types/event";

interface OrganizerPageProps {
  events: CulturalEvent[];
  organizerId: string;
  organizerName: string;
  onCancelEvent: (eventId: string) => void;
  onPublishEvent: (input: NewEventInput) => void;
}

const DEFAULT_BANNER = "/assets/images/slz/role-bumba.webp";

type FieldName = "title" | "description" | "date" | "time" | "location";

type FieldErrors = Partial<Record<FieldName, string>>;

const FIELD_ORDER: FieldName[] = [
  "title",
  "description",
  "date",
  "time",
  "location",
];

const FIELD_IDS: Record<FieldName, string> = {
  title: "event-title",
  description: "event-description",
  date: "event-date",
  time: "event-time",
  location: "event-location",
};

function isoDay(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    "0",
  )}-${String(date.getDate()).padStart(2, "0")}`;
}

function tomorrowIso(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return isoDay(date);
}

const COVER_OPTIONS = [
  {
    label: "Centro",
    src: "/assets/images/slz/hero-centro-historico.webp",
  },
  {
    label: "Bumba",
    src: "/assets/images/slz/role-bumba.webp",
  },
  {
    label: "Orla",
    src: "/assets/images/slz/role-espigao.webp",
  },
  {
    label: "Reggae",
    src: "/assets/images/slz/gal-reggae.webp",
  },
];

export function OrganizerPage({
  events,
  organizerId,
  organizerName,
  onCancelEvent,
  onPublishEvent,
}: OrganizerPageProps) {
  const centers = useMemo(() => neighborhoodCenters(events), [events]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<EventCategory>("bumba");
  const [date, setDate] = useState(tomorrowIso);
  const [time, setTime] = useState("18:00 às 22:00");
  const [location, setLocation] = useState("");
  const [neighborhood, setNeighborhood] = useState<string>(
    SAO_LUIS_NEIGHBORHOODS[0],
  );
  const [coordinates, setCoordinates] = useState<Coordinates>(
    centers[SAO_LUIS_NEIGHBORHOODS[0]] ?? DEFAULT_COORDINATES,
  );
  const [bannerUrl, setBannerUrl] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pendingCancel, setPendingCancel] = useState<CulturalEvent | null>(
    null,
  );
  const [eventFeedback, setEventFeedback] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  const clearFieldError = (field: FieldName) => {
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const myEvents = events.filter((event) => event.organizerId === organizerId);

  const handlePublish = (formEvent: FormEvent) => {
    formEvent.preventDefault();

    const nextErrors: FieldErrors = {};

    if (title.trim().length < 3) {
      nextErrors.title = "Informe um título com pelo menos 3 caracteres.";
    }
    if (description.trim().length < 10) {
      nextErrors.description =
        "Descreva o evento com pelo menos 10 caracteres.";
    }
    if (!date) {
      nextErrors.date = "Escolha a data do evento.";
    } else if (new Date(`${date}T23:59:59`) <= new Date()) {
      nextErrors.date = "Escolha uma data futura para publicar.";
    }
    if (!time.trim()) {
      nextErrors.time = "Informe o horário do evento.";
    }
    if (!location.trim()) {
      nextErrors.location = "Informe o local ou endereço do evento.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setFeedback(null);
      const first = FIELD_ORDER.find((field) => nextErrors[field]);
      if (first) {
        document.getElementById(FIELD_IDS[first])?.focus();
      }
      return;
    }

    onPublishEvent({
      title: title.trim(),
      description: description.trim(),
      category,
      date,
      time,
      location: location.trim(),
      neighborhood,
      bannerUrl: bannerUrl.trim() || DEFAULT_BANNER,
      latitude: coordinates.lat,
      longitude: coordinates.lng,
    });

    setTitle("");
    setDescription("");
    setLocation("");
    setBannerUrl("");
    setErrors({});
    setFeedback(
      "Evento publicado com sucesso e vinculado ao seu perfil de organizador.",
    );
    setToast("Evento publicado com sucesso");
  };

  const handleCancel = (eventId: string) => {
    onCancelEvent(eventId);
    setEventFeedback(
      "Publicação marcada como CANCELADA. A ficha continua disponível e os usuários que favoritaram recebem aviso.",
    );
    setToast("Publicação cancelada");
  };

  return (
    <div className="space-y-6">
      <header className="agenda-head">
        <div>
          <p className="eyebrow">Área do organizador</p>
          <h1 className="agenda-title">Publicar um rolê</h1>
        </div>
        <p className="feed-lede">
          Sua publicação entra no feed e no mapa. Acompanhe também os eventos
          que você já colocou na rua.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <section className="border border-[var(--line)] bg-[var(--bg-elev)] p-5">
          <div className="border-b border-[var(--line)] pb-2">
            <h2 className="text-sm font-black uppercase tracking-wide">
              Publicar novo evento
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Preencha os dados do evento para publicar na agenda da ilha.
            </p>
          </div>

          <form onSubmit={handlePublish} className="mt-4 space-y-3" noValidate>
            <div>
              <label
                htmlFor="event-title"
                className="block text-xs font-bold uppercase"
              >
                Título do evento
              </label>
              <input
                id="event-title"
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  clearFieldError("title");
                }}
                placeholder="Ex.: Roda de Tambor de Crioula na Praça"
                required
                minLength={3}
                maxLength={120}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "event-title-error" : undefined}
                className="mt-1 w-full border border-[var(--line)] px-3 py-1.5 text-xs"
              />
              {errors.title ? (
                <p id="event-title-error" role="alert" className="organizer-field-error">
                  {errors.title}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="event-description"
                className="block text-xs font-bold uppercase"
              >
                Descrição
              </label>
              <textarea
                id="event-description"
                rows={2}
                value={description}
                onChange={(event) => {
                  setDescription(event.target.value);
                  clearFieldError("description");
                }}
                placeholder="Atrações, público e informações de acesso..."
                required
                minLength={10}
                maxLength={600}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={
                  errors.description ? "event-description-error" : undefined
                }
                className="mt-1 w-full border border-[var(--line)] p-2 text-xs"
              />
              {errors.description ? (
                <p
                  id="event-description-error"
                  role="alert"
                  className="organizer-field-error"
                >
                  {errors.description}
                </p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-category"
                  className="block text-xs font-bold uppercase"
                >
                  Categoria
                </label>
                <select
                  id="event-category"
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as EventCategory)
                  }
                  className="mt-1 w-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1.5 text-xs"
                >
                  {CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="event-neighborhood"
                  className="block text-xs font-bold uppercase"
                >
                  Bairro
                </label>
                <select
                  id="event-neighborhood"
                  value={neighborhood}
                  onChange={(event) => {
                    const value = event.target.value;
                    setNeighborhood(value);
                    setCoordinates(centers[value] ?? DEFAULT_COORDINATES);
                  }}
                  className="mt-1 w-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1.5 text-xs"
                >
                  {SAO_LUIS_NEIGHBORHOODS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-date"
                  className="block text-xs font-bold uppercase"
                >
                  Data (futura)
                </label>
                <input
                  id="event-date"
                  type="date"
                  value={date}
                  min={isoDay(new Date())}
                  onChange={(event) => {
                    setDate(event.target.value);
                    clearFieldError("date");
                  }}
                  required
                  aria-invalid={Boolean(errors.date)}
                  aria-describedby={errors.date ? "event-date-error" : undefined}
                  className="mt-1 w-full border border-[var(--line)] px-3 py-1.5 text-xs"
                />
                {errors.date ? (
                  <p id="event-date-error" role="alert" className="organizer-field-error">
                    {errors.date}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="event-time"
                  className="block text-xs font-bold uppercase"
                >
                  Horário
                </label>
                <input
                  id="event-time"
                  type="text"
                  value={time}
                  onChange={(event) => {
                    setTime(event.target.value);
                    clearFieldError("time");
                  }}
                  required
                  maxLength={60}
                  aria-invalid={Boolean(errors.time)}
                  aria-describedby={errors.time ? "event-time-error" : undefined}
                  className="mt-1 w-full border border-[var(--line)] px-3 py-1.5 text-xs"
                />
                {errors.time ? (
                  <p id="event-time-error" role="alert" className="organizer-field-error">
                    {errors.time}
                  </p>
                ) : null}
              </div>
            </div>

            <div>
              <label
                htmlFor="event-location"
                className="block text-xs font-bold uppercase"
              >
                Local / endereço
              </label>
              <input
                id="event-location"
                type="text"
                value={location}
                onChange={(event) => {
                  setLocation(event.target.value);
                  clearFieldError("location");
                }}
                placeholder="Praça, teatro ou espaço cultural"
                required
                maxLength={160}
                aria-invalid={Boolean(errors.location)}
                aria-describedby={
                  errors.location ? "event-location-error" : undefined
                }
                className="mt-1 w-full border border-[var(--line)] px-3 py-1.5 text-xs"
              />
              {errors.location ? (
                <p
                  id="event-location-error"
                  role="alert"
                  className="organizer-field-error"
                >
                  {errors.location}
                </p>
              ) : null}
            </div>

            <div>
              <span className="block text-xs font-bold uppercase">
                Localização exata no mapa
              </span>
              <p className="mt-1 text-xs text-[var(--muted)]">
                Clique ou arraste o pino. Trocar o bairro recentraliza o mapa.
              </p>
              <LocationPicker
                latitude={coordinates.lat}
                longitude={coordinates.lng}
                neighborhood={neighborhood}
                neighborhoodCenter={
                  centers[neighborhood] ?? DEFAULT_COORDINATES
                }
                addressQuery={location}
                onCoordinatesChange={setCoordinates}
                onAddressResolved={setLocation}
              />
            </div>

            <div>
              <span className="block text-xs font-bold uppercase">
                Capa do evento
              </span>
              <div className="organizer-cover-grid" role="group" aria-label="Capas sugeridas">
                {COVER_OPTIONS.map((cover) => (
                  <button
                    key={cover.src}
                    type="button"
                    className={`organizer-cover ${
                      (bannerUrl || DEFAULT_BANNER) === cover.src
                        ? "is-active"
                        : ""
                    }`}
                    onClick={() => setBannerUrl(cover.src)}
                    aria-pressed={(bannerUrl || DEFAULT_BANNER) === cover.src}
                  >
                    <img src={cover.src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                    <span>{cover.label}</span>
                  </button>
                ))}
              </div>

              <label htmlFor="event-banner" style={{ marginTop: "0.6rem" }}>
                Ou cole um link de imagem
              </label>
              <input
                id="event-banner"
                type="url"
                value={bannerUrl}
                onChange={(event) => setBannerUrl(event.target.value)}
                placeholder="https://..."
                maxLength={500}
                className="mt-1 w-full border border-[var(--line)] px-3 py-1.5 text-xs"
              />

              <div className="organizer-banner-preview">
                <img
                  src={bannerUrl.trim() || DEFAULT_BANNER}
                  alt="Prévia da capa escolhida"
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    event.currentTarget.src = DEFAULT_BANNER;
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full cursor-pointer border border-[var(--line)] bg-[var(--ink)] px-4 py-2 text-xs font-black uppercase text-[var(--bg)] hover:opacity-90"
            >
              Publicar evento
            </button>
          </form>

          {feedback && (
            <p
              role="status"
              className="mt-3 border border-[var(--line)] bg-emerald-100 p-2 text-xs font-bold text-black"
            >
              {feedback}
            </p>
          )}
        </section>

        <section className="space-y-4">
          <div className="border border-[var(--line)] bg-[var(--bg-elev)] p-5">
            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[var(--line)] pb-3">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wide">
                  Minhas publicações ({myEvents.length})
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Seus eventos publicados, com edição e cancelamento por aqui.
                </p>
              </div>
              <span className="border border-[var(--line)] bg-amber-200 px-2 py-0.5 text-[10px] font-black uppercase text-black">
                Organizador: {organizerName}
              </span>
            </div>

            <div className="mt-3 space-y-2">
              {myEvents.map((event) => (
                <article
                  key={event.id}
                  className="border border-[var(--line)] bg-[var(--bg-soft)] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-[10px] font-black uppercase text-[var(--muted)]">
                      {formatDate(event.date)} · {event.time}
                    </span>
                    <span
                      className={`border border-[var(--line)] px-2 py-0.5 text-[10px] font-black uppercase ${
                        event.status === "CANCELADO"? "bg-red-200 text-red-950": event.status === "REALIZADO"? "bg-[var(--bg-soft)] text-[var(--muted)]": "bg-emerald-200 text-emerald-950"
                      }`}
                    >
                      {event.status}
                    </span>
                  </div>

                  <h3 className="mt-1 text-sm font-black leading-snug">
                    {event.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-[var(--muted)]">
                    {categoryLabel(event.category)} · {event.neighborhood}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <a
                      href={`/evento/${event.id}`}
                      className="border border-[var(--line)] bg-[var(--bg-elev)] px-2 py-1 text-[10px] font-black uppercase hover:bg-[var(--bg-soft)]"
                    >
                      Ver ficha
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setEventFeedback(
                          `Edição de “${event.title}”. A alteração de data, horário ou local dispara aviso aos favoritos.`,
                        )
                      }
                      className="cursor-pointer border border-[var(--line)] bg-[var(--bg-elev)] px-2 py-1 text-[10px] font-black uppercase hover:bg-[var(--bg-soft)]"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      disabled={event.status === "CANCELADO"}
                      onClick={() => setPendingCancel(event)}
                      className="cursor-pointer border border-[var(--line)] bg-red-100 px-2 py-1 text-[10px] font-black uppercase text-red-950 hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {event.status === "CANCELADO"? "Cancelado": "Cancelar"}
                    </button>
                  </div>
                </article>
              ))}
            </div>

            {eventFeedback && (
              <p
                role="status"
                className="mt-3 border border-[var(--line)] bg-emerald-100 p-2 text-xs font-bold text-black"
              >
                {eventFeedback}
              </p>
            )}
          </div>

        </section>
      </div>

      <Modal
        open={pendingCancel !== null}
        onClose={() => setPendingCancel(null)}
        label="Confirmar cancelamento da publicação"
        className="modal--confirm"
      >
        {pendingCancel ? (
          <div className="modal-text organizer-confirm">
            <p className="modal-meta">Ação destrutiva</p>
            <h2 className="modal-title">Cancelar publicação?</h2>
            <p className="modal-desc">
              “{pendingCancel.title}” será marcado como CANCELADO no feed e no
              mapa. Quem favoritou o evento recebe o aviso. Não há como
              desfazer.
            </p>
            <div className="organizer-confirm__actions">
              <button
                type="button"
                className="organizer-confirm__keep"
                onClick={() => setPendingCancel(null)}
                autoFocus
              >
                Manter evento
              </button>
              <button
                type="button"
                className="organizer-confirm__cancel"
                onClick={() => {
                  handleCancel(pendingCancel.id);
                  setPendingCancel(null);
                }}
              >
                Sim, cancelar publicação
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      {toast && <Toast message={toast} onClose={closeToast} />}
    </div>
  );
}

function formatDate(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00`);
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

export default OrganizerPage;
