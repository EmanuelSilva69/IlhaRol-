import pytest
from httpx import ASGITransport, AsyncClient

from app.main import app
from app.ratelimit import LoginRateLimiter
from conftest import register

EMAIL = "ana@ilharole.com"
PASSWORD = "SenhaForte123"


class Clock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now


def make_limiter(clock: Clock, **overrides) -> LoginRateLimiter:
    values = dict(max_attempts=3, ip_max_attempts=5, window_seconds=600, clock=clock)
    values.update(overrides)
    return LoginRateLimiter(**values)


# Unidade: LoginRateLimiter


def test_limiter_blocks_after_max_failures_for_the_same_email_and_ip():
    limiter = make_limiter(Clock())

    for _ in range(3):
        assert limiter.retry_after("a@x.com", "1.1.1.1") == 0
        limiter.register_failure("a@x.com", "1.1.1.1")

    assert limiter.retry_after("a@x.com", "1.1.1.1") == 600


def test_limiter_ignores_email_case_and_spaces():
    limiter = make_limiter(Clock())
    for _ in range(3):
        limiter.register_failure("A@X.com ", "1.1.1.1")

    assert limiter.retry_after("a@x.com", "1.1.1.1") > 0


def test_limiter_does_not_lock_the_email_for_other_ips():
    limiter = make_limiter(Clock())
    for _ in range(3):
        limiter.register_failure("a@x.com", "1.1.1.1")

    assert limiter.retry_after("a@x.com", "2.2.2.2") == 0
    assert limiter.retry_after("b@x.com", "1.1.1.1") == 0


def test_limiter_blocks_an_ip_that_tries_many_emails():
    limiter = make_limiter(Clock())
    for index in range(5):
        limiter.register_failure(f"user{index}@x.com", "1.1.1.1")

    assert limiter.retry_after("novo@x.com", "1.1.1.1") > 0
    assert limiter.retry_after("novo@x.com", "2.2.2.2") == 0


def test_limiter_releases_after_the_window_and_reports_remaining_time():
    clock = Clock()
    limiter = make_limiter(clock)
    for _ in range(3):
        limiter.register_failure("a@x.com", "1.1.1.1")

    clock.now += 100
    assert limiter.retry_after("a@x.com", "1.1.1.1") == 500
    clock.now += 500
    assert limiter.retry_after("a@x.com", "1.1.1.1") == 0


def test_limiter_slides_the_window_failure_by_failure():
    clock = Clock()
    limiter = make_limiter(clock)
    limiter.register_failure("a@x.com", "1.1.1.1")
    clock.now += 300
    limiter.register_failure("a@x.com", "1.1.1.1")
    limiter.register_failure("a@x.com", "1.1.1.1")

    # A primeira falha sai da janela em 300 s; basta isso para liberar uma tentativa.
    assert limiter.retry_after("a@x.com", "1.1.1.1") == 300


def test_successful_login_clears_the_pair_but_not_the_ip_count():
    limiter = make_limiter(Clock())
    limiter.register_failure("a@x.com", "1.1.1.1")
    limiter.register_failure("a@x.com", "1.1.1.1")

    limiter.register_success("a@x.com", "1.1.1.1")
    limiter.register_failure("a@x.com", "1.1.1.1")
    limiter.register_failure("a@x.com", "1.1.1.1")

    assert limiter.retry_after("a@x.com", "1.1.1.1") == 0
    for _ in range(3):
        limiter.register_failure("b@x.com", "1.1.1.1")
    assert limiter.retry_after("c@x.com", "1.1.1.1") > 0


def test_limiter_drops_expired_entries_to_bound_memory():
    clock = Clock()
    limiter = make_limiter(clock)
    for index in range(1200):
        limiter.register_failure(f"u{index}@x.com", "1.1.1.1")

    clock.now += 601
    for _ in range(600):
        limiter.retry_after("qualquer@x.com", "9.9.9.9")

    assert limiter._failures == {}


# Integração: POST /api/auth/login


async def login(client, password: str = "errada", email: str = EMAIL):
    return await client.post("/api/auth/login", json={"email": email, "password": password})


async def test_login_returns_429_after_five_failures_even_with_right_password(client):
    await register(client)

    for _ in range(5):
        assert (await login(client)).status_code == 401
    blocked = await login(client)
    right_password = await login(client, PASSWORD)

    assert blocked.status_code == 429
    assert blocked.json() == {
        "detail": "Muitas tentativas de login. Tente novamente em 15 minuto(s)."
    }
    assert blocked.headers["retry-after"] == "900"
    assert right_password.status_code == 429


async def test_login_failures_below_limit_keep_working(client):
    await register(client)

    for _ in range(4):
        assert (await login(client)).status_code == 401

    assert (await login(client, PASSWORD)).status_code == 200


async def test_successful_login_resets_the_counter(client):
    await register(client)
    for _ in range(4):
        await login(client)
    await login(client, PASSWORD)

    for _ in range(4):
        assert (await login(client)).status_code == 401

    assert (await login(client, PASSWORD)).status_code == 200


async def test_unknown_email_is_limited_like_a_known_one(client):
    for _ in range(5):
        assert (await login(client, email="ninguem@ilharole.com")).status_code == 401

    blocked = await login(client, email="ninguem@ilharole.com")

    assert blocked.status_code == 429


async def test_block_is_per_email_and_ip(client):
    await register(client)
    await register(client, "beto@ilharole.com", "Beto")
    for _ in range(5):
        await login(client)

    other_email = await login(client, PASSWORD, "beto@ilharole.com")
    async with AsyncClient(
        transport=ASGITransport(app=app, client=("10.0.0.9", 4000)),
        base_url="http://test",
    ) as other_ip:
        other_location = await login(other_ip, PASSWORD)

    assert other_email.status_code == 200
    assert other_location.status_code == 200


async def test_one_ip_trying_many_emails_gets_blocked(client):
    for index in range(20):
        assert (await login(client, email=f"alvo{index}@ilharole.com")).status_code == 401

    blocked = await login(client, email="outro@ilharole.com")

    assert blocked.status_code == 429


async def test_register_and_validation_errors_do_not_count(client):
    await register(client)
    for _ in range(6):
        invalid = await client.post("/api/auth/login", json={"email": "nao-e-email"})
        assert invalid.status_code == 422

    assert (await login(client, PASSWORD)).status_code == 200


@pytest.mark.parametrize("seconds,text", [(30, "30 segundo(s)"), (61, "2 minuto(s)")])
def test_wait_message_uses_seconds_below_a_minute(seconds, text):
    from app.services.auth import _wait_message

    assert _wait_message(seconds) == text
