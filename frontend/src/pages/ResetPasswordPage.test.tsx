import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DEMO_EMAIL, forgotLocalPassword } from "../lib/localAuth";
import ResetPasswordPage from "./ResetPasswordPage";

describe("ResetPasswordPage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("valida código, tamanho e confirmação da senha", () => {
    render(<ResetPasswordPage onDone={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: /redefinir senha/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(
      /informe o código de recuperação/i,
    );

    fireEvent.change(screen.getByLabelText(/código de recuperação/i), {
      target: { value: "rec-teste" },
    });
    fireEvent.change(screen.getByLabelText(/^nova senha$/i), {
      target: { value: "curta" },
    });
    fireEvent.click(screen.getByRole("button", { name: /redefinir senha/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/8 caracteres/i);

    fireEvent.change(screen.getByLabelText(/^nova senha$/i), {
      target: { value: "novaSenha123" },
    });
    fireEvent.change(screen.getByLabelText(/confirmar nova senha/i), {
      target: { value: "outraSenha123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /redefinir senha/i }));
    expect(screen.getByRole("alert")).toHaveTextContent(/confirmação/i);
  });

  it("redefine a senha local e conclui", async () => {
    const { token } = forgotLocalPassword(DEMO_EMAIL);
    expect(token).toBeTruthy();

    const onDone = vi.fn();
    render(
      <ResetPasswordPage initialToken={token} onDone={onDone} />,
    );

    fireEvent.change(screen.getByLabelText(/^nova senha$/i), {
      target: { value: "novaSenha123" },
    });
    fireEvent.change(screen.getByLabelText(/confirmar nova senha/i), {
      target: { value: "novaSenha123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /redefinir senha/i }));

    expect(
      await screen.findByText(/senha redefinida com sucesso/i),
    ).toBeInTheDocument();
    await waitFor(() => expect(onDone).toHaveBeenCalledTimes(1), {
      timeout: 2500,
    });
  });

  it("recusa um código inválido", async () => {
    render(<ResetPasswordPage initialToken="rec-invalido" onDone={vi.fn()} />);

    fireEvent.change(screen.getByLabelText(/^nova senha$/i), {
      target: { value: "novaSenha123" },
    });
    fireEvent.change(screen.getByLabelText(/confirmar nova senha/i), {
      target: { value: "novaSenha123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /redefinir senha/i }));

    expect(
      await screen.findByRole("alert"),
    ).toHaveTextContent(/código de recuperação inválido ou expirado/i);
  });
});
