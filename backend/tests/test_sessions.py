from datetime import datetime, timedelta, timezone

import jwt
from sqlalchemy import select

from app.config import get_settings
from app.models import User
from conftest import bearer, create_event, register

EMAIL = "ana@ilharole.com"
PASSWORD = "SenhaForte123"


async def me(client, headers):
    return await client.get("/api/auth/me", headers=headers)


async def login(client, password: str = PASSWORD):
    resp = await client.post(
        "/api/auth/login", json={"email": EMAIL, "password": password}
    )
    assert resp.status_code == 200, resp.text
    return bearer(resp.json())


async def token_version(session_factory, email: str = EMAIL) -> int:
    async with session_factory() as session:
        return await session.scalar(select(User.token_version).where(User.email == email))


def forged_token(user_id: str, **claims) -> dict[str, str]:
    settings = get_settings()
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "iat": now,
        "exp": now + timedelta(minutes=5),
        "type": "access",
        **claims,
    }
    token = jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)
    return {"Authorization": f"Bearer {token}"}


async def test_logout_revokes_the_token_used(client):
    headers = bearer(await register(client))
    assert (await me(client, headers)).status_code == 200

    resp = await client.post("/api/auth/logout", headers=headers)

    assert resp.status_code == 200
    assert resp.json() == {"message": "Sessão encerrada"}
    revoked = await me(client, headers)
    assert revoked.status_code == 401
    assert revoked.json() == {"detail": "Sessão encerrada. Entre novamente"}


async def test_logout_revokes_every_session_of_the_user(client):
    first = bearer(await register(client))
    second = await login(client)

    await client.post("/api/auth/logout", headers=first)

    assert (await me(client, first)).status_code == 401
    assert (await me(client, second)).status_code == 401


async def test_login_after_logout_gets_a_working_token(client):
    headers = bearer(await register(client))
    await client.post("/api/auth/logout", headers=headers)

    fresh = await login(client)

    assert (await me(client, fresh)).status_code == 200


async def test_logout_does_not_affect_other_users(client):
    ana = bearer(await register(client))
    beto = bearer(await register(client, "beto@ilharole.com", "Beto"))

    await client.post("/api/auth/logout", headers=ana)

    assert (await me(client, beto)).status_code == 200


async def test_logout_without_valid_token_is_harmless(client, session_factory):
    await register(client)

    anonymous = await client.post("/api/auth/logout")
    garbage = await client.post(
        "/api/auth/logout", headers={"Authorization": "Bearer lixo"}
    )

    assert anonymous.status_code == 200
    assert garbage.status_code == 200
    assert await token_version(session_factory) == 0


async def test_repeated_logout_with_revoked_token_is_harmless(client):
    headers = bearer(await register(client))
    await client.post("/api/auth/logout", headers=headers)

    again = await client.post("/api/auth/logout", headers=headers)

    assert again.status_code == 200


async def test_change_password_revokes_previous_tokens(client):
    old = bearer(await register(client))

    resp = await client.post(
        "/api/me/senha",
        json={"current_password": PASSWORD, "new_password": "NovaSenha123"},
        headers=old,
    )

    assert resp.status_code == 200
    assert (await me(client, old)).status_code == 401
    fresh = await login(client, "NovaSenha123")
    assert (await me(client, fresh)).status_code == 200


async def test_failed_change_password_keeps_session(client, session_factory):
    headers = bearer(await register(client))

    resp = await client.post(
        "/api/me/senha",
        json={"current_password": "errada", "new_password": "NovaSenha123"},
        headers=headers,
    )

    assert resp.status_code == 400
    assert (await me(client, headers)).status_code == 200
    assert await token_version(session_factory) == 0


async def test_reset_password_revokes_previous_tokens(client, mailer):
    import re

    old = bearer(await register(client))
    await client.post("/api/auth/forgot-password", json={"email": EMAIL})
    token = re.search(r"token=([\w-]+)", mailer.sent[0].text).group(1)

    resp = await client.post(
        "/api/auth/reset-password", json={"token": token, "new_password": "NovaSenha123"}
    )

    assert resp.status_code == 200
    assert (await me(client, old)).status_code == 401


async def test_failed_reset_keeps_session(client):
    headers = bearer(await register(client))

    resp = await client.post(
        "/api/auth/reset-password",
        json={"token": "token-que-nao-existe", "new_password": "NovaSenha123"},
    )

    assert resp.status_code == 400
    assert (await me(client, headers)).status_code == 200


async def test_token_without_version_claim_counts_as_version_zero(client):
    token = await register(client)
    user_id = token["user"]["id"]

    legacy = await me(client, forged_token(user_id))

    assert legacy.status_code == 200


async def test_legacy_token_stops_working_after_revocation(client):
    token = await register(client)
    user_id = token["user"]["id"]
    await client.post("/api/auth/logout", headers=bearer(token))

    assert (await me(client, forged_token(user_id))).status_code == 401
    assert (await me(client, forged_token(user_id, ver=0))).status_code == 401


async def test_token_with_a_future_or_invalid_version_is_rejected(client):
    user_id = (await register(client))["user"]["id"]

    assert (await me(client, forged_token(user_id, ver=5))).status_code == 401
    assert (await me(client, forged_token(user_id, ver="abc"))).status_code == 401


async def test_revoked_token_is_treated_as_anonymous_on_optional_routes(
    client, producer
):
    event = await create_event(client, producer)
    visitor = bearer(await register(client, "beto@ilharole.com", "Beto"))
    await client.post(f"/api/eventos/{event['id']}/favorito", headers=visitor)
    before = (await client.get(f"/api/eventos/{event['id']}", headers=visitor)).json()
    await client.post("/api/auth/logout", headers=visitor)

    after = await client.get(f"/api/eventos/{event['id']}", headers=visitor)

    assert before["is_favorite"] is True
    assert after.status_code == 200
    assert after.json()["is_favorite"] is False


async def test_revoked_token_cannot_use_protected_routes(client, producer):
    visitor = bearer(await register(client, "beto@ilharole.com", "Beto"))
    await client.post("/api/auth/logout", headers=visitor)

    resp = await client.get("/api/me/agenda", headers=visitor)

    assert resp.status_code == 401
    assert resp.headers["www-authenticate"] == "Bearer"
