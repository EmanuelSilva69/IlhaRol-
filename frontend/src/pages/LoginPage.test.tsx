import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { INITIAL_USER_PROFILE } from "../data/mockUser";
import { login as apiLogin, register as apiRegister } from "../lib/api";
import LoginPage from "./LoginPage";

vi.mock("../lib/api", () => ({
  isApiError: vi.fn(() => false),
  forgotPassword: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}));

const authResult = {
  token: "jwt-token",
  profile: INITIAL_USER_PROFILE,
};

describe("LoginPage", () => {
  it("autentica pela API e entrega o token/perfil ao App", async () => {
    vi.mocked(apiLogin).mockResolvedValue(authResult);
    const onLogin = vi.fn();

    render(<LoginPage onLogin={onLogin} />);
    fireEvent.change(
      screen.getByLabelText("E-mail cadastrado", {
        selector: "input#login-email",
      }),
      {
        target: { value: "produtor@example.com" },
      },
    );
    fireEvent.change(
      screen.getByLabelText("Senha", { selector: "input#login-password" }),
      {
        target: { value: "demo1234" },
      },
    );
    fireEvent.click(screen.getByRole("button", { name: /^entrar$/i }));

    await waitFor(() => {
      expect(apiLogin).toHaveBeenCalledWith(
        "produtor@example.com",
        "demo1234",
      );
    });
    expect(onLogin).toHaveBeenCalledWith(authResult);
  });

  it("anuncia a falha de login como alert e vincula ao campo", () => {
    render(<LoginPage onLogin={vi.fn()} />);

    fireEvent.change(
      screen.getByLabelText("E-mail cadastrado", {
        selector: "input#login-email",
      }),
      { target: { value: "a@b.co" } },
    );
    fireEvent.change(
      screen.getByLabelText("Senha", { selector: "input#login-password" }),
      { target: { value: "   " } },
    );
    fireEvent.click(screen.getByRole("button", { name: /^entrar$/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      /informe e-mail e senha/i,
    );
    expect(
      screen.getByLabelText("Senha", { selector: "input#login-password" }),
    ).toHaveAttribute("aria-describedby", "login-error");
  });

  it("entra direto com a conta de demonstração em um clique", () => {
    const onLogin = vi.fn();
    render(<LoginPage onLogin={onLogin} />);

    fireEvent.click(
      screen.getByRole("button", { name: /entrar com conta de demonstração/i }),
    );

    expect(onLogin).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "demo",
        profile: expect.objectContaining({ email: "produtor@example.com" }),
      }),
    );
  });

  it("cadastra produtor cultural pela API", async () => {
    vi.mocked(apiRegister).mockResolvedValue(authResult);
    const onLogin = vi.fn();

    render(<LoginPage onLogin={onLogin} />);
    fireEvent.click(screen.getByRole("tab", { name: /criar conta/i }));
    fireEvent.change(screen.getByLabelText("Nome completo"), {
      target: { value: "Produtora Teste" },
    });
    fireEvent.change(screen.getByLabelText("E-mail"), {
      target: { value: "produtora@example.com" },
    });
    fireEvent.change(
      screen.getByLabelText("Senha", {
        selector: "input#register-password",
      }),
      {
        target: { value: "senha12345" },
      },
    );
    fireEvent.click(
      screen.getByRole("checkbox", { name: /sou produtor cultural/i }),
    );
    fireEvent.click(screen.getByRole("button", { name: /criar conta/i }));

    await waitFor(() => {
      expect(apiRegister).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "produtora@example.com",
          role: "producer",
        }),
      );
    });
    expect(onLogin).toHaveBeenCalledWith(authResult);
  });
});
