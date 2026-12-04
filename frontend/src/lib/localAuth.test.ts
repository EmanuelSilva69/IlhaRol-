import { beforeEach, describe, expect, it } from "vitest";

import {
  DEMO_EMAIL,
  DEMO_PASSWORD,
  LOCAL_ACCOUNTS_KEY,
  changeLocalPassword,
  demoLogin,
  forgotLocalPassword,
  loginLocal,
  registerLocal,
} from "./localAuth";

describe("fallback de autenticação local", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("entra com a conta de demonstração sem backend", () => {
    const result = demoLogin();
    expect(result.mode).toBe("demo");
    expect(result.profile.email).toBe(DEMO_EMAIL);
  });

  it("aceita as credenciais demo no formulário", () => {
    const result = loginLocal(DEMO_EMAIL, DEMO_PASSWORD);
    expect(result.profile.email).toBe(DEMO_EMAIL);
    expect(result.token).toContain("local:");
  });

  it("cadastra uma conta local e permite entrar com ela", () => {
    const created = registerLocal({
      name: "Produtora Local",
      email: "produtora@example.com",
      password: "senha12345",
      neighborhood: "Centro Histórico",
      interests: ["Teatro"],
      role: "producer",
    });

    expect(created.profile.name).toBe("Produtora Local");
    expect(window.localStorage.getItem(LOCAL_ACCOUNTS_KEY)).toContain(
      "produtora@example.com",
    );

    const logged = loginLocal("produtora@example.com", "senha12345");
    expect(logged.profile.id).toBe(created.profile.id);
    expect(logged.mode).toBe("local");
  });

  it("rejeita senha errada e mantém a recuperação sem token técnico", () => {
    registerLocal({
      name: "Produtora Local",
      email: "produtora@example.com",
      password: "senha12345",
      neighborhood: "Centro Histórico",
      interests: [],
    });

    expect(() => loginLocal("produtora@example.com", "errada")).toThrow(
      "E-mail ou senha não conferem.",
    );
    expect(
      forgotLocalPassword("produtora@example.com").message.toLowerCase(),
    ).toContain("se este e-mail estiver cadastrado");
  });

  it("troca a senha da conta local", () => {
    registerLocal({
      name: "Produtora Local",
      email: "produtora@example.com",
      password: "senha12345",
      neighborhood: "Centro Histórico",
      interests: [],
    });

    changeLocalPassword("produtora@example.com", "senha12345", "novaSenha123");
    expect(() => loginLocal("produtora@example.com", "senha12345")).toThrow();
    expect(loginLocal("produtora@example.com", "novaSenha123").mode).toBe(
      "local",
    );
  });
});
