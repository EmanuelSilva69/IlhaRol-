import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// O probe dos tiles do mapa não deve tocar a rede na suíte: sem resposta
// válida, os mapas já caem para o OpenStreetMap, como fariam em produção.
globalThis.fetch = (async () => ({ ok: false })) as unknown as typeof fetch;

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  window.sessionStorage.clear();
});
