from __future__ import annotations

import uuid
from datetime import datetime, timezone

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from ..exceptions import BusinessRuleError, ConflictError, NotFoundError
from ..models import Report, User
from ..repositories import events as events_repo
from ..repositories import reports as reports_repo
from ..schemas import (
    AdminReportRead,
    ReportCreate,
    ReportDecision,
    ReportRead,
    ReportStatus,
)
from ..serializers import serialize_admin_reports, serialize_report

ALREADY_REPORTED = (
    "Você já denunciou este conteúdo e a denúncia ainda está em análise"
)


def _parse_uuid(value: str, field: str) -> uuid.UUID:
    try:
        return uuid.UUID(value)
    except ValueError as exc:
        raise BusinessRuleError(f"{field} inválido") from exc


async def create_report(
    session: AsyncSession, payload: ReportCreate, user: User
) -> ReportRead:
    """Registra a denúncia para moderação; o conteúdo continua publicado."""
    review_id: uuid.UUID | None = None

    if payload.target_type == "EVENTO":
        if payload.event_id is None:
            raise BusinessRuleError("event_id é obrigatório para denúncia de evento")
        event_id = _parse_uuid(payload.event_id, "event_id")
        if await events_repo.get_active_event(session, event_id) is None:
            raise NotFoundError("Evento não encontrado")
    else:
        if payload.review_id is None:
            raise BusinessRuleError("review_id é obrigatório para denúncia de avaliação")
        review_id = _parse_uuid(payload.review_id, "review_id")
        review = await events_repo.get_review(session, review_id)
        if review is None:
            raise NotFoundError("Avaliação não encontrada")
        event_id = review.event_id

    if await reports_repo.find_open_report(
        session, reporter_id=user.id, event_id=event_id, review_id=review_id
    ):
        raise ConflictError(ALREADY_REPORTED)

    report = Report(
        reporter_id=user.id,
        target_type=payload.target_type,
        event_id=event_id,
        review_id=review_id,
        reason=payload.reason,
        description=payload.description,
        status="EM_ANALISE",
    )
    session.add(report)
    try:
        await session.commit()
    except IntegrityError as exc:
        await session.rollback()
        raise ConflictError(ALREADY_REPORTED) from exc
    await session.refresh(report)

    return await serialize_report(session, report)


async def list_reports(
    session: AsyncSession,
    admin: User,
    *,
    status: ReportStatus | None,
    limit: int,
    offset: int,
) -> list[AdminReportRead]:
    reports = await reports_repo.list_reports(
        session, status=status, limit=limit, offset=offset
    )
    return await serialize_admin_reports(session, reports, admin)


async def decide_report(
    session: AsyncSession, report_id: uuid.UUID, decision: ReportDecision, admin: User
) -> AdminReportRead:
    """Registra a decisão uma única vez; a linha fica travada contra decisões
    simultâneas."""
    report = await reports_repo.get_report_for_update(session, report_id)
    if report is None:
        raise NotFoundError("Denúncia não encontrada")
    if report.status != "EM_ANALISE":
        raise ConflictError("Esta denúncia já foi analisada")

    report.status = decision.status
    report.reviewer_id = admin.id
    report.reviewed_at = datetime.now(timezone.utc)
    await session.commit()
    await session.refresh(report)

    return (await serialize_admin_reports(session, [report], admin))[0]
