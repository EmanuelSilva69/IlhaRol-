from __future__ import annotations

import hashlib
import math
import secrets
import uuid
from datetime import datetime, timedelta, timezone
from urllib.parse import quote

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from ..exceptions import (
    AuthenticationError,
    BusinessRuleError,
    ConflictError,
    InvalidInputError,
    RateLimitError,
)
from ..mailer import EmailMessage
from ..ratelimit import LoginRateLimiter
from ..models import NotificationPreference, PasswordResetToken, User, UserInterest
from ..repositories import users as users_repo
from ..schemas import (
    ForgotPasswordResponse,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
)
from ..security import create_access_token, hash_password, verify_password
from ..serializers import serialize_profile
from .catalog import resolve_category

RESET_TOKEN_TTL = timedelta(minutes=30)


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


async def add_interests(
    session: AsyncSession, user_id: uuid.UUID, interests: list[str]
) -> None:
    """Associa apenas categorias válidas; nunca descarta interesses sem avisar."""
    categories = {}
    for value in interests:
        category = await resolve_category(session, value)
        if category is None:
            raise InvalidInputError(f"Categoria cultural não encontrada: {value}")
        categories[category.id] = category

    for category_id in categories:
        session.add(UserInterest(user_id=user_id, category_id=category_id))


async def _token_response(session: AsyncSession, user: User) -> TokenResponse:
    return TokenResponse(
        access_token=create_access_token(user.id, user.token_version),
        user=await serialize_profile(session, user),
    )


async def register(session: AsyncSession, payload: RegisterRequest) -> TokenResponse:
    email = str(payload.email).lower()
    if await users_repo.find_by_email(session, email) is not None:
        raise ConflictError("E-mail já cadastrado")

    user = User(
        email=email,
        display_name=payload.name.strip(),
        password_hash=hash_password(payload.password),
        role=payload.role,
        neighborhood=payload.neighborhood,
        is_active=True,
    )
    session.add(user)
    await session.flush()

    session.add(NotificationPreference(user_id=user.id))
    await add_interests(session, user.id, payload.interests)

    try:
        await session.commit()
    except IntegrityError as exc:
        await session.rollback()
        raise ConflictError("E-mail já cadastrado") from exc

    await session.refresh(user)
    return await _token_response(session, user)


def _wait_message(seconds: int) -> str:
    if seconds < 60:
        return f"{seconds} segundo(s)"
    return f"{math.ceil(seconds / 60)} minuto(s)"


async def login(
    session: AsyncSession,
    email: str,
    password: str,
    *,
    ip: str,
    limiter: LoginRateLimiter,
) -> TokenResponse:
    """Autentica; depois de muitas falhas do mesmo e-mail e IP, ou do mesmo IP,
    recusa até a janela passar (inclusive com a senha certa)."""
    wait = limiter.retry_after(email, ip)
    if wait > 0:
        raise RateLimitError(
            f"Muitas tentativas de login. Tente novamente em {_wait_message(wait)}.",
            retry_after=wait,
        )

    user = await users_repo.find_active_by_email(session, email)
    if user is None or not user.is_active or not verify_password(
        password, user.password_hash
    ):
        limiter.register_failure(email, ip)
        raise AuthenticationError("Credenciais inválidas")

    limiter.register_success(email, ip)
    return await _token_response(session, user)


def build_reset_email(to: str, token: str, frontend_url: str) -> EmailMessage:
    link = f"{frontend_url.rstrip('/')}/#/redefinir-senha?token={quote(token)}"
    minutes = int(RESET_TOKEN_TTL.total_seconds() // 60)
    text = (
        "Olá!\n\n"
        "Recebemos um pedido para redefinir a senha da sua conta no IlhaRolê.\n"
        f"Use o link abaixo em até {minutes} minutos (ele só funciona uma vez):\n\n"
        f"{link}\n\n"
        "Se você não fez esse pedido, ignore este e-mail: sua senha continua a mesma."
    )
    html = (
        "<p>Olá!</p>"
        "<p>Recebemos um pedido para redefinir a senha da sua conta no IlhaRolê. "
        f"Use o link abaixo em até {minutes} minutos (ele só funciona uma vez):</p>"
        f'<p><a href="{link}">Redefinir minha senha</a></p>'
        "<p>Se você não fez esse pedido, ignore este e-mail: "
        "sua senha continua a mesma.</p>"
    )
    return EmailMessage(
        to=to,
        subject="Redefinição de senha — IlhaRolê",
        text=text,
        html=html,
    )


async def forgot_password(
    session: AsyncSession,
    email: str,
    *,
    expose_token: bool,
    frontend_url: str,
) -> tuple[ForgotPasswordResponse, EmailMessage | None]:
    """Gera um token de uso único e a mensagem a enviar.

    Um token novo invalida os anteriores. A resposta é a mesma exista ou não
    a conta; a mensagem só é devolvida quando há conta ativa.
    """
    user = await users_repo.find_active_by_email(session, email)

    token: str | None = None
    message: EmailMessage | None = None
    if user is not None:
        now = datetime.now(timezone.utc)
        token = secrets.token_urlsafe(32)
        await users_repo.invalidate_reset_tokens(session, user.id, now)
        session.add(
            PasswordResetToken(
                user_id=user.id,
                token_hash=_token_hash(token),
                expires_at=now + RESET_TOKEN_TTL,
            )
        )
        await session.commit()
        message = build_reset_email(user.email, token, frontend_url)

    response = ForgotPasswordResponse(
        message=(
            "Se o e-mail estiver cadastrado, enviaremos um link de "
            "redefinição de uso único."
        ),
        reset_token=token if expose_token else None,
    )
    return response, message


async def reset_password(session: AsyncSession, payload: ResetPasswordRequest) -> None:
    now = datetime.now(timezone.utc)
    reset_token = await users_repo.find_valid_reset_token(
        session, _token_hash(payload.token), now
    )
    if reset_token is None:
        raise BusinessRuleError("Token inválido, expirado ou já utilizado")

    user = await users_repo.get_user(session, reset_token.user_id)
    if user is None or not user.is_active or user.deleted_at is not None:
        raise BusinessRuleError("Token inválido, expirado ou já utilizado")

    user.password_hash = hash_password(payload.new_password)
    reset_token.used_at = now
    await users_repo.revoke_sessions(session, user.id)
    await session.commit()


async def logout(session: AsyncSession, user: User | None) -> None:
    """Encerra todas as sessões do usuário; sem sessão válida, não faz nada."""
    if user is None:
        return
    await users_repo.revoke_sessions(session, user.id)
    await session.commit()


async def deactivate_account(session: AsyncSession, user: User) -> None:
    user.is_active = False
    user.deleted_at = datetime.now(timezone.utc)
    await session.commit()
