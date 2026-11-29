from functools import lru_cache
from typing import Literal
from urllib.parse import quote_plus

from pydantic_settings import BaseSettings, SettingsConfigDict


DEFAULT_JWT_SECRET = "change-me-in-local-env"


class Settings(BaseSettings):
    """Configuração da API, sempre lida do ambiente."""

    model_config = SettingsConfigDict(
        env_file=("../.env", ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    postgres_db: str
    postgres_user: str
    postgres_password: str
    postgres_host: str
    postgres_port: int = 5432

    database_url: str | None = None
    cors_origins: str = "http://localhost:5173"

    db_pool_size: int = 10
    db_max_overflow: int = 20
    db_pool_recycle: int = 1800
    db_connect_timeout: int = 5
    db_statement_cache_size: int = 100
    db_application_name: str = "ilharole-api"

    jwt_secret: str = DEFAULT_JWT_SECRET
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 1440
    debug: bool = False

    # Tentativas de login malsucedidas por e-mail + IP e, no total, por IP.
    login_max_attempts: int = 5
    login_ip_max_attempts: int = 20
    login_window_seconds: int = 900

    # Endereço público do front-end, usado nos links enviados por e-mail.
    frontend_url: str = "http://localhost:5173"

    # E-mail transacional. Sem smtp_host, nenhum e-mail é enviado.
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    smtp_security: Literal["starttls", "ssl", "none"] = "starttls"
    smtp_timeout: int = 10

    @property
    def sqlalchemy_database_url(self) -> str:
        if self.database_url:
            return self.database_url

        user = quote_plus(self.postgres_user)
        password = quote_plus(self.postgres_password)
        return (
            f"postgresql+asyncpg://{user}:{password}"
            f"@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"
        )


def ensure_safe_settings(settings: Settings) -> None:
    """Impede subir fora do modo de desenvolvimento com o segredo padrão."""
    if not settings.debug and settings.jwt_secret == DEFAULT_JWT_SECRET:
        raise RuntimeError(
            "JWT_SECRET está com o valor padrão. Defina um segredo próprio no "
            ".env (por exemplo, `openssl rand -hex 32`) ou use DEBUG=true apenas "
            "em desenvolvimento."
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
