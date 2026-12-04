import { beforeEach, describe, expect, it } from "vitest";

import { INITIAL_EVENTS, INITIAL_NOTIFICATIONS } from "../data/mockEvents";
import {
  INITIAL_USER_PROFILE,
  INITIAL_USER_REPORTS,
} from "../data/mockUser";
import {
  APP_STATE_KEY,
  loadAppState,
  saveAppState,
  type PersistedAppState,
} from "./persistence";

function makeState(): PersistedAppState {
  return {
    version: 1,
    events: INITIAL_EVENTS,
    notifications: INITIAL_NOTIFICATIONS,
    reports: INITIAL_USER_REPORTS,
    profile: INITIAL_USER_PROFILE,
    session: { token: "local:demo", mode: "demo" },
  };
}

describe("persistência versionada", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("devolve a semente quando não há estado salvo", () => {
    const fallback = makeState();
    expect(loadAppState(fallback)).toEqual(fallback);
  });

  it("grava e lê eventos, sessão e preferências", () => {
    const state = makeState();
    state.events = state.events.map((event, index) =>
      index === 0 ? { ...event, isFavorite: !event.isFavorite } : event,
    );
    state.profile = { ...state.profile, name: "Nome Persistido" };
    saveAppState(state);

    const loaded = loadAppState(makeState());
    expect(loaded.profile.name).toBe("Nome Persistido");
    expect(loaded.session?.mode).toBe("demo");
    expect(loaded.events[0].isFavorite).toBe(state.events[0].isFavorite);
    expect(window.localStorage.getItem(APP_STATE_KEY)).toContain(
      "Nome Persistido",
    );
  });

  it("ignora JSON corrompido e versões antigas", () => {
    const fallback = makeState();

    window.localStorage.setItem(APP_STATE_KEY, "{quebrado");
    expect(loadAppState(fallback)).toEqual(fallback);

    window.localStorage.setItem(
      APP_STATE_KEY,
      JSON.stringify({ version: 0, events: [] }),
    );
    expect(loadAppState(fallback)).toEqual(fallback);
  });

  it("acrescenta eventos novos da semente sem perder marcações antigas", () => {
    const fallback = makeState();
    const savedFirst = {
      ...fallback.events[0],
      isFavorite: !fallback.events[0].isFavorite,
    };

    window.localStorage.setItem(
      APP_STATE_KEY,
      JSON.stringify({
        ...fallback,
        events: [savedFirst],
      }),
    );

    const loaded = loadAppState(fallback);

    expect(loaded.events).toHaveLength(fallback.events.length);
    expect(loaded.events[0].isFavorite).toBe(savedFirst.isFavorite);
    expect(new Set(loaded.events.map((event) => event.id)).size).toBe(
      fallback.events.length,
    );
  });
});
