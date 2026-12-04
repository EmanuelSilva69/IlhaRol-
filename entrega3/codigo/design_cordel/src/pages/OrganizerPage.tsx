import { type FormEvent, useCallback, useMemo, useState } from "react";

import Toast from "../components/Toast";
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
  const [date, setDate] = useState("2026-12-05");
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
  const [eventFeedback, setEventFeedback] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  const myEvents = events.filter((event) => event.organizerId === organizerId);

  const handlePublish = (formEvent: FormEvent) => {
    formEvent.preventDefault();

    if (!title.trim() ||!description.trim() ||!location.trim()) {
      setFeedback(
        "Preencha título, descrição e local para publicar. O sistema vincula o evento ao organizador autenticado.",
      );
      return;
    }

    if (new Date(`${date}T23:59:59`) <= new Date()) {
      setFeedback(
        "A data e o horário precisam ser futuros. Cadastros com datas passadas são rejeitados.",
      );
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

          <form onSubmit={handlePublish} className="mt-4 space-y-3">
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
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Ex.: Roda de Tambor de Crioula na Praça"
                className="mt-1 w-full border border-[var(--line)] px-3 py-1.5 text-xs"
              />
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
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Atrações, público e informações de acesso..."
                className="mt-1 w-full border border-[var(--line)] p-2 text-xs"
              />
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
                  onChange={(event) => setDate(event.target.value)}
                  className="mt-1 w-full border border-[var(--line)] px-3 py-1.5 text-xs"
                />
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
                  onChange={(event) => setTime(event.target.value)}
                  className="mt-1 w-full border border-[var(--line)] px-3 py-1.5 text-xs"
                />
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
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Praça, teatro ou espaço cultural"
                className="mt-1 w-full border border-[var(--line)] px-3 py-1.5 text-xs"
              />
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
                      onClick={() => handleCancel(event.id)}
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
