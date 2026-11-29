import asyncio
import uuid

from sqlalchemy import select

from conftest import (
    bearer,
    create_event,
    insert_event,
    past,
    register,
)

PRODUCER_EMAIL = "produtora@ilharole.com"
VISITOR_EMAIL = "beto@ilharole.com"
REPORTS = "/api/admin/denuncias"


async def report_event(client, headers, event_id, reason="SPAM", **extra):
    return await client.post(
        "/api/denuncias",
        json={"target_type": "EVENTO", "event_id": event_id, "reason": reason, **extra},
        headers=headers,
    )


async def report_review(client, headers, review_id, reason="DISCURSO_OFENSIVO"):
    return await client.post(
        "/api/denuncias",
        json={"target_type": "AVALIACAO", "review_id": review_id, "reason": reason},
        headers=headers,
    )


async def decide(client, headers, report_id, status):
    return await client.patch(
        f"{REPORTS}/{report_id}", json={"status": status}, headers=headers
    )


async def reviewed_event_with_review(
    client, session_factory, reviewer_headers, organizer=PRODUCER_EMAIL
):
    event_id = await insert_event(session_factory, organizer, past())
    review = await client.post(
        f"/api/eventos/{event_id}/avaliacoes",
        json={"rating": 1, "comment": "texto ofensivo"},
        headers=reviewer_headers,
    )
    assert review.status_code == 201, review.text
    return event_id, review.json()["id"]


# Acesso


async def test_same_user_cannot_report_same_event_while_in_analysis(
    client, producer, visitor
):
    event = await create_event(client, producer)
    first = await report_event(client, visitor, event["id"])

    again = await report_event(client, visitor, event["id"], "OUTRO")

    assert first.status_code == 201
    assert again.status_code == 409
    assert again.json() == {
        "detail": "Você já denunciou este conteúdo e a denúncia ainda está em análise"
    }
    assert len((await client.get("/api/me/denuncias", headers=visitor)).json()) == 1


async def test_same_user_cannot_report_same_review_twice(
    client, producer, visitor, session_factory
):
    _, review_id = await reviewed_event_with_review(client, session_factory, producer)

    first = await report_review(client, visitor, review_id)
    again = await report_review(client, visitor, review_id)

    assert first.status_code == 201
    assert again.status_code == 409


async def test_other_users_and_other_targets_can_still_be_reported(
    client, producer, visitor
):
    one = await create_event(client, producer, title="Evento um")
    two = await create_event(client, producer, title="Evento dois")
    other = bearer(await register(client, "carla@ilharole.com", "Carla"))

    results = [
        await report_event(client, visitor, one["id"]),
        await report_event(client, other, one["id"]),
        await report_event(client, visitor, two["id"]),
    ]

    assert [r.status_code for r in results] == [201, 201, 201]


async def test_simultaneous_duplicate_reports_create_only_one(client, producer, visitor):
    event = await create_event(client, producer)

    results = await asyncio.gather(
        *(report_event(client, visitor, event["id"]) for _ in range(5))
    )

    assert sorted(r.status_code for r in results) == [201, 409, 409, 409, 409]
    assert len((await client.get("/api/me/denuncias", headers=visitor)).json()) == 1
