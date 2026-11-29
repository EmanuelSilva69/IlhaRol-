import os
import subprocess
import sys
from pathlib import Path

import pytest

from app.config import DEFAULT_JWT_SECRET, Settings, ensure_safe_settings

BACKEND = Path(__file__).resolve().parents[1]


def make_settings(**overrides) -> Settings:
    values = dict(
        postgres_db="x", postgres_user="x", postgres_password="x", postgres_host="x"
    )
    values.update(overrides)
    return Settings(_env_file=None, **values)


def test_default_secret_is_refused_when_debug_is_off():
    settings = make_settings(debug=False, jwt_secret=DEFAULT_JWT_SECRET)

    with pytest.raises(RuntimeError, match="JWT_SECRET"):
        ensure_safe_settings(settings)


def test_default_secret_is_allowed_in_debug():
    ensure_safe_settings(make_settings(debug=True, jwt_secret=DEFAULT_JWT_SECRET))


def test_custom_secret_is_allowed_without_debug():
    ensure_safe_settings(make_settings(debug=False, jwt_secret="outro-segredo-forte"))


def import_app(**env) -> subprocess.CompletedProcess:
    base = {
        key: value
        for key, value in os.environ.items()
        if key not in {"JWT_SECRET", "DEBUG"}
    }
    base.update(
        POSTGRES_DB="x", POSTGRES_USER="x", POSTGRES_PASSWORD="x", POSTGRES_HOST="x"
    )
    base.update(env)
    return subprocess.run(
        [sys.executable, "-I", "-c", "import sys; sys.path.insert(0, '.'); import app.main"],
        cwd=BACKEND,
        env=base,
        capture_output=True,
        text=True,
    )


def test_app_refuses_to_start_with_default_secret_and_debug_false():
    result = import_app(DEBUG="false", JWT_SECRET=DEFAULT_JWT_SECRET)

    assert result.returncode != 0
    assert "JWT_SECRET está com o valor padrão" in result.stderr


def test_app_refuses_to_start_when_secret_is_unset_and_debug_false():
    result = import_app(DEBUG="false")

    assert result.returncode != 0
    assert "JWT_SECRET" in result.stderr


def test_app_starts_with_default_secret_in_debug():
    assert import_app(DEBUG="true", JWT_SECRET=DEFAULT_JWT_SECRET).returncode == 0


def test_app_starts_with_custom_secret_and_debug_false():
    assert import_app(DEBUG="false", JWT_SECRET="segredo-de-producao-123").returncode == 0
