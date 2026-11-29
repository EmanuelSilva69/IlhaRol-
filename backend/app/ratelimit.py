"""Limite de tentativas de login, em memória.

Conta só as tentativas malsucedidas, por par (e-mail, IP) e, em separado, por
IP, para barrar quem testa vários e-mails de um mesmo lugar. Usar o par evita
que alguém trave a conta de outra pessoa de fora. O estado vive no processo: com
vários workers cada um tem a sua contagem.
"""

from __future__ import annotations

import math
import time
from collections import deque
from collections.abc import Callable

from .config import get_settings

_SWEEP_EVERY = 500


class LoginRateLimiter:
    def __init__(
        self,
        *,
        max_attempts: int,
        ip_max_attempts: int,
        window_seconds: int,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self._max_attempts = max_attempts
        self._ip_max_attempts = ip_max_attempts
        self._window = window_seconds
        self._clock = clock
        self._failures: dict[tuple[str, ...], deque[float]] = {}
        self._calls = 0

    @staticmethod
    def _keys(email: str, ip: str) -> tuple[tuple[str, ...], tuple[str, ...]]:
        return ("pair", email.strip().lower(), ip), ("ip", ip)

    def _recent(self, key: tuple[str, ...], now: float) -> deque[float]:
        attempts = self._failures.get(key)
        if attempts is None:
            return deque()
        while attempts and now - attempts[0] >= self._window:
            attempts.popleft()
        if not attempts:
            del self._failures[key]
            return deque()
        return attempts

    def _sweep(self, now: float) -> None:
        for key in list(self._failures):
            self._recent(key, now)

    def retry_after(self, email: str, ip: str) -> int:
        """Segundos até poder tentar de novo; 0 quando não há bloqueio."""
        now = self._clock()
        self._calls += 1
        if self._calls % _SWEEP_EVERY == 0:
            self._sweep(now)

        pair_key, ip_key = self._keys(email, ip)
        waits = []
        for key, limit in ((pair_key, self._max_attempts), (ip_key, self._ip_max_attempts)):
            attempts = self._recent(key, now)
            if len(attempts) >= limit:
                # Libera quando a falha mais antiga que ainda conta sair da janela.
                free_at = attempts[len(attempts) - limit] + self._window
                waits.append(free_at - now)
        return math.ceil(max(waits)) if waits else 0

    def register_failure(self, email: str, ip: str) -> None:
        now = self._clock()
        for key in self._keys(email, ip):
            self._failures.setdefault(key, deque()).append(now)

    def register_success(self, email: str, ip: str) -> None:
        """Login correto zera o par; a contagem por IP segue valendo."""
        self._failures.pop(self._keys(email, ip)[0], None)


_limiter: LoginRateLimiter | None = None


def get_login_limiter() -> LoginRateLimiter:
    """Dependência da API; os testes a substituem por uma instância própria."""
    global _limiter
    if _limiter is None:
        settings = get_settings()
        _limiter = LoginRateLimiter(
            max_attempts=settings.login_max_attempts,
            ip_max_attempts=settings.login_ip_max_attempts,
            window_seconds=settings.login_window_seconds,
        )
    return _limiter
