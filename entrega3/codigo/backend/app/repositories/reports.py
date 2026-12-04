"""Consultas de denúncias."""

from __future__ import annotations

import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..models import Report, Review


async def find_open_report(
    session: AsyncSession,
    *,
    reporter_id: uuid.UUID,
    event_id: uuid.UUID | None,
    review_id: uuid.UUID | None,
) -> Report | None:
    """Denúncia ainda em análise do mesmo usuário para o mesmo alvo."""
    statement = select(Report).where(
        Report.reporter_id == reporter_id, Report.status == "EM_ANALISE"
    )
    if review_id is not None:
        statement = statement.where(
            Report.target_type == "AVALIACAO", Report.review_id == review_id
        )
    else:
        statement = statement.where(
            Report.target_type == "EVENTO", Report.event_id == event_id
        )
    return await session.scalar(statement.limit(1))


async def list_reports(
    session: AsyncSession, *, status: str | None, limit: int, offset: int
) -> list[Report]:
    """Fila de moderação: as mais antigas primeiro."""
    statement = select(Report)
    if status:
        statement = statement.where(Report.status == status)
    statement = (
        statement.order_by(Report.created_at.asc(), Report.id.asc())
        .offset(offset)
        .limit(limit)
    )
    return list(await session.scalars(statement))


async def get_report_for_update(
    session: AsyncSession, report_id: uuid.UUID
) -> Report | None:
    return await session.scalar(
        select(Report).where(Report.id == report_id).with_for_update()
    )


async def get_reviews(
    session: AsyncSession, review_ids: set[uuid.UUID]
) -> dict[uuid.UUID, Review]:
    if not review_ids:
        return {}
    result = await session.scalars(select(Review).where(Review.id.in_(review_ids)))
    return {review.id: review for review in result}
