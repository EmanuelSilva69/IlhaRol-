import { useEffect, useMemo, useState } from "react";
import EventMap from "../components/EventMap";
import RfBadge from "../components/RfBadge";
import { SAO_LUIS_NEIGHBORHOODS } from "../data/mockEvents";
import { listEvents as apiListEvents } from "../lib/api";
import { normalizeCategory } from "../lib/map";
import { categoryLabel } from "../lib/markers";
import type { CulturalEvent, MapTheme } from "../types/event";
import type { EventsStatus } from "./OrganizerPage";

interface FeedPageProps {
  events: CulturalEvent[];
  eventsStatus?: EventsStatus;
  apiToken?: string | null;
  onRetryEvents?: () => void;
  onToggleFavorite: (eventId: string) => void;
}

const PAGE_SIZE = 20;

const THEMES: Array<{ value: MapTheme; label: string }> = [
  { value: "light", label: "Claro" },
  { value: "dark", label: "Escuro" },
  { value: "thematic", label: "Temático" },
];

export function isCurrentWeekend(isoDate: string, now = new Date()): boolean {
  const day = now.getDay();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysUntilSaturday = day === 0 ? -1 : 6 - day;
  const saturday = new Date(start);
  saturday.setDate(start.getDate() + daysUntilSaturday);
  const sunday = new Date(saturday);
  sunday.setDate(saturday.getDate() + 1);
  const format = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return isoDate === format(saturday) || isoDate === format(sunday);
}

export function FeedPage({
  events,
  eventsStatus,
  apiToken,
  onRetryEvents,
  onToggleFavorite,
}: FeedPageProps) {
  const [theme, setTheme] = useState<MapTheme>("light");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedNeighborhood, setSelectedNeighborhood] = useState("TODOS");
  const [selectedCategory, setSelectedCategory] = useState("TODAS");
  const [selectedPeriod, setSelectedPeriod] = useState("TODOS");
  const [simulateEmptyState, setSimulateEmptyState] = useState(false);
  const [pulsingId, setPulsingId] = useState<string | null>(null);

  const [apiEvents, setApiEvents] = useState<CulturalEvent[] | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiLoadingMore, setApiLoadingMore] = useState(false);
  const [apiFilterError, setApiFilterError] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const useServerFeed = eventsStatus === "ready";

  useEffect(() => {
    if (!useServerFeed || simulateEmptyState) {
      setApiEvents(null);
      setApiFilterError(false);
      setHasMore(false);
      return;
    }

    let cancelled = false;
    setApiLoading(true);
    setApiFilterError(false);

    void apiListEvents({
      q: debouncedQuery.trim() || undefined,
      bairro: selectedNeighborhood !== "TODOS" ? selectedNeighborhood : undefined,
      categoria: selectedCategory !== "TODAS" ? selectedCategory : undefined,
      periodo: selectedPeriod !== "TODOS" ? selectedPeriod : undefined,
      limit: PAGE_SIZE,
      offset: 0,
      token: apiToken,
    })
      .then((result) => {
        if (cancelled) return;
        setApiEvents(result);
        setHasMore(result.length === PAGE_SIZE);
      })
      .catch(() => {
        if (cancelled) return;
        setApiFilterError(true);
      })
      .finally(() => {
        if (!cancelled) setApiLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    useServerFeed,
    simulateEmptyState,
    debouncedQuery,
    selectedNeighborhood,
    selectedCategory,
    selectedPeriod,
    apiToken,
  ]);

  const handleLoadMore = () => {
    if (!useServerFeed || apiLoadingMore || !hasMore || !apiEvents) {
      return;
    }

    setApiLoadingMore(true);
    setApiFilterError(false);

    void apiListEvents({
      q: debouncedQuery.trim() || undefined,
      bairro: selectedNeighborhood !== "TODOS" ? selectedNeighborhood : undefined,
      categoria: selectedCategory !== "TODAS" ? selectedCategory : undefined,
      periodo: selectedPeriod !== "TODOS" ? selectedPeriod : undefined,
      limit: PAGE_SIZE,
      offset: apiEvents.length,
      token: apiToken,
    })
      .then((nextBatch) => {
        setApiEvents((prev) => {
          const existing = prev ?? [];
          const existingIds = new Set(existing.map((e) => e.id));
          const uniqueNext = nextBatch.filter((e) => !existingIds.has(e.id));
          return [...existing, ...uniqueNext];
        });
        setHasMore(nextBatch.length === PAGE_SIZE);
      })
      .catch(() => {
        setApiFilterError(true);
      })
      .finally(() => {
        setApiLoadingMore(false);
      });
  };

  const eventsById = useMemo(
    () => new Map(events.map((event) => [event.id, event])),
    [events],
  );

  const clientFilteredEvents = useMemo(
    () =>
      events.filter((event) => {
        const matchesQuery =
          !searchQuery.trim() ||
          event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.description.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesNeighborhood =
          selectedNeighborhood === "TODOS" ||
          event.neighborhood === selectedNeighborhood;

        const matchesCategory =
          selectedCategory === "TODAS" ||
          normalizeCategory(event.category) === selectedCategory;

        const matchesPeriod =
          selectedPeriod === "TODOS" ||
          (selectedPeriod === "FIM_DE_SEMANA" && isCurrentWeekend(event.date)) ||
          (selectedPeriod === "PASSADOS" && event.status === "REALIZADO");

        return (
          matchesQuery &&
          matchesNeighborhood &&
          matchesCategory &&
          matchesPeriod
        );
      }),
    [
      events,
      searchQuery,
      selectedNeighborhood,
      selectedCategory,
      selectedPeriod,
    ],
  );

  const filteredEvents = useMemo(() => {
    if (simulateEmptyState) {
      return [];
    }
    if (useServerFeed && apiEvents && !apiFilterError) {
      return apiEvents.map((event) => {
        const synced = eventsById.get(event.id);
        return synced
          ? { ...event, isFavorite: synced.isFavorite, status: synced.status }
          : event;
      });
    }
    return clientFilteredEvents;
  }, [
    simulateEmptyState,
    useServerFeed,
    apiEvents,
    apiFilterError,
    eventsById,
    clientFilteredEvents,
  ]);

  const isLoadingFeed =
    eventsStatus === "loading" || (useServerFeed && apiLoading && !apiEvents);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedNeighborhood("TODOS");
    setSelectedCategory("TODAS");
    setSelectedPeriod("TODOS");
    setSimulateEmptyState(false);
  };

  return (
    <div className="space-y-6">
      <RfBadge
        screenNumber="Tela 1"
        screenTitle="Explorar Feed Cultural, Filtros Simultâneos e Mapa Interativo"
        rfs={["RF03", "RF04", "RF05"]}
        rnfs={["RNF01", "RNF02", "RNF06"]}
        userStories={["US02", "US03", "US04"]}
        description="Apresenta o feed unificado de eventos de São Luís com busca textual por palavra-chave e filtros combinados por bairro, categoria (Bumba Meu Boi, Música/Reggae, Teatro, Gastronomia, Museus, Tambor de Crioula, Samba/Pagode, Orla/Praia, Feirinhas/Artesanato e Cinema/Audiovisual) e período, sincronizados com o mapa interativo Leaflet e botão rápido de 'Tenho interesse' (Fluxo 1 e Fluxo 3)."
      />

      {eventsStatus === "error" && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 border-2 border-black bg-amber-100 p-4 text-xs"
        >
          <div>
            <p className="font-black uppercase text-black">
              Modo offline / demonstração
            </p>
            <p className="mt-0.5 text-neutral-800">
              Não foi possível conectar à API. Exibindo eventos locais de
              exemplo enquanto a conexão não é restabelecida.
            </p>
          </div>
          {onRetryEvents && (
            <button
              type="button"
              onClick={onRetryEvents}
              className="cursor-pointer border-2 border-black bg-white px-3 py-1.5 text-xs font-black uppercase text-black hover:bg-neutral-100"
            >
              Tentar novamente
            </button>
          )}
        </div>
      )}

      {apiFilterError && (
        <div
          role="alert"
          className="border-2 border-black bg-red-100 p-3 text-xs font-bold text-red-950"
        >
          Não foi possível consultar os filtros na API agora. Exibindo os
          resultados locais disponíveis.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside
          aria-label="Filtros de busca de eventos"
          className="border-2 border-black bg-white p-4 self-start"
        >
          <div className="flex items-center justify-between border-b border-black pb-2">
            <h3 className="text-xs font-black uppercase tracking-widest">
              Filtros Combinados (RF03)
            </h3>
            <button
              type="button"
              onClick={handleResetFilters}
              className="cursor-pointer text-[11px] font-bold underline hover:text-neutral-600"
            >
              Limpar
            </button>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="filter-search"
                className="block text-xs font-bold uppercase"
              >
                Busca por palavra-chave
              </label>
              <input
                id="filter-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Ex.: Samba, Tambor, Teatro..."
                className="mt-1 w-full border-2 border-black px-3 py-1.5 text-xs focus:outline-2 focus:outline-offset-2 focus:outline-black"
              />
            </div>

            <div>
              <label
                htmlFor="filter-neighborhood"
                className="block text-xs font-bold uppercase"
              >
                Bairro de São Luís
              </label>
              <select
                id="filter-neighborhood"
                value={selectedNeighborhood}
                onChange={(e) => setSelectedNeighborhood(e.target.value)}
                className="mt-1 w-full border-2 border-black bg-white px-2.5 py-1.5 text-xs font-medium"
              >
                <option value="TODOS">Todos os bairros</option>
                {SAO_LUIS_NEIGHBORHOODS.map((bairro) => (
                  <option key={bairro} value={bairro}>
                    {bairro}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-category"
                className="block text-xs font-bold uppercase"
              >
                Categoria Cultural
              </label>
              <select
                id="filter-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="mt-1 w-full border-2 border-black bg-white px-2.5 py-1.5 text-xs font-medium"
              >
                <option value="TODAS">Todas as categorias</option>
                <option value="bumba">Bumba Meu Boi</option>
                <option value="musica">Música, reggae e shows</option>
                <option value="teatro">Teatro</option>
                <option value="gastronomia">Gastronomia</option>
                <option value="museu">Museus e exposições</option>
                <option value="tambor">Tambor de Crioula</option>
                <option value="samba">Samba e pagode</option>
                <option value="orla">Orla e praia</option>
                <option value="feirinha">Feirinhas e artesanato</option>
                <option value="cinema">Cinema e audiovisual</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-period"
                className="block text-xs font-bold uppercase"
              >
                Período / Data
              </label>
              <select
                id="filter-period"
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="mt-1 w-full border-2 border-black bg-white px-2.5 py-1.5 text-xs font-medium"
              >
                <option value="TODOS">Qualquer data</option>
                <option value="FIM_DE_SEMANA">Este fim de semana</option>
                <option value="PASSADOS">Eventos já realizados (RF06)</option>
              </select>
            </div>

            <div className="border-t border-dashed border-black pt-3">
              <p className="text-[11px] font-bold uppercase text-neutral-700">
                Estados de Teste do Protótipo:
              </p>
              <button
                type="button"
                onClick={() => setSimulateEmptyState((prev) => !prev)}
                aria-pressed={simulateEmptyState}
                className={`mt-2 w-full cursor-pointer border-2 border-black px-3 py-2 text-xs font-black uppercase ${
                  simulateEmptyState
                    ? "bg-amber-300 text-black"
                    : "bg-neutral-100 text-black hover:bg-neutral-200"
                }`}
              >
                {simulateEmptyState
                  ? "Restaurar Lista de Eventos"
                  : "Simular Busca Sem Resultados (RF03)"}
              </button>
            </div>
          </div>
        </aside>

        <section className="space-y-6">
          <div className="border-2 border-black bg-white p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xs font-black uppercase tracking-widest">
                  Mapa Geográfico de Eventos em São Luís (RF04)
                </h2>
                <p className="mt-1 text-xs text-neutral-600">
                  Exibindo {filteredEvents.length} marcador(es) animado(s) por
                  categoria cultural
                </p>
              </div>
              <div
                className="flex gap-1"
                role="group"
                aria-label="Tema do mapa"
              >
                {THEMES.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTheme(value)}
                    aria-pressed={theme === value}
                    className={`cursor-pointer border border-black px-2.5 py-1 text-xs font-bold uppercase ${
                      theme === value
                        ? "bg-black text-white"
                        : "bg-white text-black hover:bg-neutral-100"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3">
              <EventMap events={filteredEvents} theme={theme} />
            </div>
          </div>

          <div className="border-2 border-black bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black pb-3">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider">
                  Feed de Eventos Encontrados ({filteredEvents.length})
                </h2>
                <p className="text-xs text-neutral-600">
                  Clique em &ldquo;Ver detalhes&rdquo; para abrir a ficha completa ou salve na sua agenda pessoal
                </p>
              </div>
              <span className="border border-black bg-neutral-100 px-2.5 py-1 text-[11px] font-bold uppercase">
                Ordenado por data mais próxima
              </span>
            </div>

            {isLoadingFeed ? (
              <div
                aria-busy="true"
                aria-label="Carregando eventos"
                className="mt-4 grid gap-4 sm:grid-cols-2"
              >
                {[0, 1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className="animate-pulse border-2 border-black bg-neutral-100 p-4"
                  >
                    <div className="h-4 w-1/2 bg-neutral-300" />
                    <div className="mt-3 h-5 w-3/4 bg-neutral-300" />
                    <div className="mt-2 h-3 w-full bg-neutral-200" />
                    <div className="mt-1 h-3 w-5/6 bg-neutral-200" />
                    <div className="mt-4 h-8 w-full bg-neutral-300" />
                  </div>
                ))}
              </div>
            ) : filteredEvents.length === 0 ? (
              <div
                role="status"
                className="anim-rise my-6 border-2 border-dashed border-black bg-neutral-50 p-8 text-center"
              >
                <p className="text-base font-black uppercase text-black">
                  Nenhum evento corresponde aos filtros aplicados
                </p>
                <p className="mt-2 text-xs text-neutral-700">
                  Critério de aceite do RF03 (Fluxo 1 — Caminho Alternativo A):
                  ajuste o termo de busca, selecione outro bairro de São Luís ou
                  limpe os filtros.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 cursor-pointer border-2 border-black bg-black px-4 py-2 text-xs font-bold uppercase text-white hover:bg-neutral-800"
                >
                  Mostrar todos os eventos
                </button>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {filteredEvents.map((event, index) => (
                  <article
                    key={event.id}
                    className="anim-rise flex flex-col justify-between border-2 border-black bg-white p-4"
                    style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="border border-black bg-neutral-100 px-2 py-0.5 text-[11px] font-black uppercase">
                          {categoryLabel(event.category)} · {event.neighborhood}
                        </span>
                        <span
                          className={`border border-black px-2 py-0.5 text-[10px] font-black uppercase ${
                            event.status === "CANCELADO"
                              ? "bg-red-200 text-red-950"
                              : event.status === "REALIZADO"
                                ? "bg-neutral-200 text-neutral-800"
                                : "bg-emerald-200 text-emerald-950"
                          }`}
                        >
                          {event.status}
                        </span>
                      </div>

                      <h3 className="mt-3 text-base font-black leading-snug">
                        <a
                          href={`#/evento/${event.id}`}
                          className="hover:underline focus:outline-2 focus:outline-offset-2 focus:outline-black"
                        >
                          {event.title}
                        </a>
                      </h3>

                      <p className="mt-1.5 text-xs text-neutral-700 line-clamp-2">
                        {event.description}
                      </p>

                      <dl className="mt-3 space-y-1 text-xs text-neutral-800">
                        <div>
                          <dt className="inline font-bold">Data e Horário: </dt>
                          <dd className="inline">
                            {event.date} · {event.time}
                          </dd>
                        </div>
                        <div>
                          <dt className="inline font-bold">Local: </dt>
                          <dd className="inline">{event.location}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-3">
                      <a
                        href={`#/evento/${event.id}`}
                        className="border-2 border-black bg-white px-3 py-1.5 text-xs font-black uppercase text-black hover:bg-neutral-100"
                      >
                        Ver detalhes (RF04)
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          onToggleFavorite(event.id);
                          setPulsingId(event.id);
                        }}
                        onAnimationEnd={() =>
                          setPulsingId((current) =>
                            current === event.id ? null : current,
                          )
                        }
                        aria-pressed={event.isFavorite}
                        className={`cursor-pointer border-2 border-black px-3 py-1.5 text-xs font-black uppercase ${
                          event.isFavorite
                            ? "bg-black text-white"
                            : "bg-amber-100 text-black hover:bg-amber-200"
                        } ${pulsingId === event.id ? "anim-pop" : ""}`}
                      >
                        {event.isFavorite
                          ? "★ Salvo na Agenda (RF05)"
                          : "☆ Tenho interesse (RF05)"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {useServerFeed && !simulateEmptyState && hasMore && !isLoadingFeed && (
              <div className="mt-5 text-center">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={apiLoadingMore}
                  className="cursor-pointer border-2 border-black bg-white px-5 py-2 text-xs font-black uppercase text-black hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {apiLoadingMore ? "Carregando..." : "Carregar mais eventos"}
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default FeedPage;