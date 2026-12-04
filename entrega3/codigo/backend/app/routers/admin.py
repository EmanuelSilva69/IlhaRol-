from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from ..db import get_session
from ..models import User
from ..schemas import AdminReportRead, ReportDecision, ReportStatus
from ..security import require_roles
from ..services import reports as reports_service

router = APIRouter(prefix="/api/admin", tags=["moderação"])


@router.get("/denuncias", response_model=list[AdminReportRead])
async def list_reports(
    status: ReportStatus | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
    admin: User = Depends(require_roles("admin")),
    session: AsyncSession = Depends(get_session),
) -> list[AdminReportRead]:
    return await reports_service.list_reports(
        session, admin, status=status, limit=limit, offset=offset
    )


@router.patch("/denuncias/{report_id}", response_model=AdminReportRead)
async def decide_report(
    report_id: uuid.UUID,
    payload: ReportDecision,
    admin: User = Depends(require_roles("admin")),
    session: AsyncSession = Depends(get_session),
) -> AdminReportRead:
    return await reports_service.decide_report(session, report_id, payload, admin)
