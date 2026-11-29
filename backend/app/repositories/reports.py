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

