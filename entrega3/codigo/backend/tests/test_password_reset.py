import re
from datetime import timedelta

from sqlalchemy import text

from app.routers.auth import settings as auth_settings

from conftest import bearer, register

EMAIL = "ana@ilharole.com"
GENERIC = "Se o e-mail estiver cadastrado, enviaremos um link de redefinição de uso único."


async def forgot(client, email: str = EMAIL):
    return await client.post("/api/auth/forgot-password", json={"email": email})


def token_of(message) -> str:
    match = re.search(r"#/redefinir-senha\?token=([\w-]+)", message.text)
    assert match, message.text
    return match.group(1)


async def reset(client, token: str, password: str = "NovaSenha123"):
    return await client.post(
        "/api/auth/reset-password", json={"token": token, "new_password": password}
    )


async def login(client, password: str):
    return await client.post(
        "/api/auth/login", json={"email": EMAIL, "password": password}
    )


async def test_forgot_password_sends_email_with_frontend_link(client, mailer, monkeypatch):
    monkeypatch.setattr(auth_settings, "frontend_url", "https://ilharole.example/")
    await register(client)

    resp = await forgot(client)

    assert resp.status_code == 200
    assert resp.json() == {"message": GENERIC, "reset_token": None}
    assert len(mailer.sent) == 1
    message = mailer.sent[0]
    assert message.to == EMAIL
    assert "Redefinição de senha" in message.subject
    assert "https://ilharole.example/#/redefinir-senha?token=" in message.text
    assert "30 minutos" in message.text
    assert token_of(message) in message.html


async def test_forgot_password_unknown_email_gets_same_response_and_no_email(
    client, mailer
):
    await register(client)

    known = await forgot(client)
    unknown = await forgot(client, "ninguem@ilharole.com")

    assert unknown.status_code == known.status_code == 200
    assert unknown.json() == known.json()
    assert len(mailer.sent) == 1


async def test_forgot_password_does_not_fail_when_smtp_is_down(client, mailer):
    await register(client)
    mailer.fail = True

    resp = await forgot(client)

    assert resp.status_code == 200
    assert resp.json()["message"] == GENERIC
    assert mailer.sent == []


async def test_forgot_password_exposes_token_only_in_debug(client, mailer, monkeypatch):
    await register(client)

    hidden = await forgot(client)
    monkeypatch.setattr(auth_settings, "debug", True)
    exposed = await forgot(client)

    assert hidden.json()["reset_token"] is None
    assert exposed.json()["reset_token"] == token_of(mailer.sent[-1])


async def test_reset_password_with_emailed_token_changes_password(client, mailer):
    await register(client)
    await forgot(client)

    resp = await reset(client, token_of(mailer.sent[0]))

    assert resp.status_code == 200
    assert resp.json() == {"message": "Senha redefinida com sucesso"}
    assert (await login(client, "NovaSenha123")).status_code == 200
    assert (await login(client, "SenhaForte123")).status_code == 401


async def test_reset_token_is_single_use(client, mailer):
    await register(client)
    await forgot(client)
    token = token_of(mailer.sent[0])

    first = await reset(client, token)
    second = await reset(client, token, "OutraSenha123")

    assert first.status_code == 200
    assert second.status_code == 400
    assert second.json() == {"detail": "Token inválido, expirado ou já utilizado"}
    assert (await login(client, "NovaSenha123")).status_code == 200


async def test_reset_token_expires_after_30_minutes(client, mailer, session_factory):
    await register(client)
    await forgot(client)
    async with session_factory() as session:
        await session.execute(
            text(
                "UPDATE app.password_reset_tokens "
                "SET created_at = now() - interval '2 hours', "
                "expires_at = now() - interval '1 minute'"
            )
        )
        await session.commit()

    resp = await reset(client, token_of(mailer.sent[0]))

    assert resp.status_code == 400
    assert resp.json() == {"detail": "Token inválido, expirado ou já utilizado"}
    assert (await login(client, "SenhaForte123")).status_code == 200


async def test_reset_token_is_valid_for_30_minutes(client, mailer, session_factory):
    await register(client)
    await forgot(client)

    async with session_factory() as session:
        row = (
            await session.execute(
                text("SELECT expires_at - created_at FROM app.password_reset_tokens")
            )
        ).scalar_one()

    assert abs(row - timedelta(minutes=30)) < timedelta(seconds=5)


async def test_new_token_invalidates_previous_ones(client, mailer):
    await register(client)
    await forgot(client)
    await forgot(client)
    old, new = (token_of(message) for message in mailer.sent)

    old_attempt = await reset(client, old)
    new_attempt = await reset(client, new)

    assert old != new
    assert old_attempt.status_code == 400
    assert new_attempt.status_code == 200


async def test_reset_with_unknown_token_returns_400(client):
    resp = await reset(client, "token-que-nunca-existiu-123")

    assert resp.status_code == 400
    assert resp.json() == {"detail": "Token inválido, expirado ou já utilizado"}


async def test_reset_with_weak_password_returns_422_and_keeps_token(client, mailer):
    await register(client)
    await forgot(client)
    token = token_of(mailer.sent[0])

    weak = await reset(client, token, "curta")
    ok = await reset(client, token)

    assert weak.status_code == 422
    assert ok.status_code == 200


async def test_reset_token_of_deleted_account_is_rejected(client, mailer):
    headers = bearer(await register(client))
    await forgot(client)
    await client.delete("/api/auth/account", headers=headers)

    resp = await reset(client, token_of(mailer.sent[0]))

    assert resp.status_code == 400
