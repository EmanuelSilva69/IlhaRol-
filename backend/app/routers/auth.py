from __future__ import annotations

from fastapi import APIRouter, BackgroundTasks, Depends, Request, status
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import get_settings
from ..db import get_session
from ..mailer import Mailer, get_mailer, send_safely
from ..models import User
from ..ratelimit import LoginRateLimiter, get_login_limiter
from ..schemas import (
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    LoginRequest,
    MessageResponse,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserProfileRead,
)
from ..security import get_current_user, get_current_user_optional
from ..services import auth as auth_service
from ..services import profile as profile_service

router = APIRouter(prefix="/api/auth", tags=["autenticação"])
settings = get_settings()


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
)
async def register(
    payload: RegisterRequest,
    session: AsyncSession = Depends(get_session),
) -> TokenResponse:
    return await auth_service.register(session, payload)


@router.post("/login", response_model=TokenResponse)
async def login(
    payload: LoginRequest,
    request: Request,
    session: AsyncSession = Depends(get_session),
    limiter: LoginRateLimiter = Depends(get_login_limiter),
) -> TokenResponse:
    ip = request.client.host if request.client else "desconhecido"
    return await auth_service.login(
        session, str(payload.email), payload.password, ip=ip, limiter=limiter
    )


@router.get("/me", response_model=UserProfileRead)
async def me(
    user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> UserProfileRead:
    return await profile_service.get_profile(session, user)


@router.post("/logout", response_model=MessageResponse)
async def logout(
    user: User | None = Depends(get_current_user_optional),
    session: AsyncSession = Depends(get_session),
) -> MessageResponse:
    await auth_service.logout(session, user)
    return MessageResponse(message="Sessão encerrada")


@router.post("/forgot-password", response_model=ForgotPasswordResponse)
async def forgot_password(
    payload: ForgotPasswordRequest,
    background_tasks: BackgroundTasks,
    session: AsyncSession = Depends(get_session),
    mailer: Mailer = Depends(get_mailer),
) -> ForgotPasswordResponse:
    response, message = await auth_service.forgot_password(
        session,
        str(payload.email),
        expose_token=settings.debug,
        frontend_url=settings.frontend_url,
    )
    if message is not None:
        background_tasks.add_task(send_safely, mailer, message)
    return response


@router.post("/reset-password", response_model=MessageResponse)
async def reset_password(
    payload: ResetPasswordRequest,
    session: AsyncSession = Depends(get_session),
) -> MessageResponse:
    await auth_service.reset_password(session, payload)
    return MessageResponse(message="Senha redefinida com sucesso")


@router.delete("/account", response_model=MessageResponse)
async def delete_account(
    user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_session),
) -> MessageResponse:
    await auth_service.deactivate_account(session, user)
    return MessageResponse(message="Conta desativada")
