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


async def test_moderation_requires_authentication(client):
    assert (await client.get(REPORTS)).status_code == 401
    resp = await client.patch(f"{REPORTS}/{uuid.uuid4()}", json={"status": "PROCEDENTE"})
    assert resp.status_code == 401


async def test_moderation_is_forbidden_for_visitor_and_producer(
    client, producer, visitor
):
    for headers in (visitor, producer):
        listing = await client.get(REPORTS, headers=headers)
        decision = await decide(client, headers, uuid.uuid4(), "PROCEDENTE")

        assert listing.status_code == 403
        assert listing.json() == {"detail": "Permissão insuficiente para esta operação"}
        assert decision.status_code == 403


# Listagem


async def test_admin_lists_reports_oldest_first_with_context(
    client, producer, visitor, admin, session_factory
):
    event = await create_event(client, producer, title="Festival de Teatro")
    first = (await report_event(client, visitor, event["id"], "SPAM")).json()
    event_id, review_id = await reviewed_event_with_review(client, session_factory, producer)
    second = (await report_review(client, visitor, review_id)).json()

    resp = await client.get(REPORTS, headers=admin)

    assert resp.status_code == 200
    items = resp.json()
    assert [item["id"] for item in items] == [first["id"], second["id"]]
    assert items[0]["event_title"] == "Festival de Teatro"
    assert items[0]["status"] == "EM_ANALISE"
    assert items[0]["reviewed_at"] is None and items[0]["reviewer"] is None
    assert items[0]["reporter"]["name"] == "Beto"
    assert items[1]["review_id"] == review_id
    assert items[1]["event_id"] == event_id
    assert items[1]["review_comment"] == "texto ofensivo"


async def test_admin_filters_reports_by_status(client, producer, visitor, admin):
    event = await create_event(client, producer)
    other = await register(client, "carla@ilharole.com", "Carla")
    open_report = (await report_event(client, visitor, event["id"])).json()
    decided = (await report_event(client, bearer(other), event["id"])).json()
    await decide(client, admin, decided["id"], "IMPROCEDENTE")

    def ids(resp):
        return [item["id"] for item in resp.json()]

    em_analise = await client.get(REPORTS, params={"status": "EM_ANALISE"}, headers=admin)
    improcedentes = await client.get(
        REPORTS, params={"status": "IMPROCEDENTE"}, headers=admin
    )
    procedentes = await client.get(REPORTS, params={"status": "PROCEDENTE"}, headers=admin)

    assert ids(em_analise) == [open_report["id"]]
    assert ids(improcedentes) == [decided["id"]]
    assert ids(procedentes) == []
    assert len(ids(await client.get(REPORTS, headers=admin))) == 2


async def test_admin_list_rejects_unknown_status_and_paginates(
    client, producer, visitor, admin
):
    bad = await client.get(REPORTS, params={"status": "ARQUIVADA"}, headers=admin)
    assert bad.status_code == 422

    first_event = await create_event(client, producer, title="Primeiro evento")
    second_event = await create_event(client, producer, title="Segundo evento")
    await report_event(client, visitor, first_event["id"])
    await report_event(client, visitor, second_event["id"])

    page = await client.get(REPORTS, params={"limit": 1, "offset": 1}, headers=admin)

    assert [item["event_title"] for item in page.json()] == ["Segundo evento"]
    assert (await client.get(REPORTS, params={"limit": 0}, headers=admin)).status_code == 422


# Decisão


async def test_admin_marks_report_as_procedente_and_records_reviewer(
    client, producer, visitor, admin, session_factory
):
    from app.models import Report, User

    event = await create_event(client, producer)
    report = (await report_event(client, visitor, event["id"])).json()

    resp = await decide(client, admin, report["id"], "PROCEDENTE")

    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "PROCEDENTE"
    assert body["reviewer"] == "Admin"
    assert body["reviewed_at"] is not None
    async with session_factory() as session:
        row = await session.get(Report, uuid.UUID(report["id"]))
        admin_user = await session.scalar(
            select(User).where(User.email == "admin@ilharole.com")
        )
        assert row.status == "PROCEDENTE"
        assert row.reviewer_id == admin_user.id
        assert row.reviewed_at is not None
    mine = (await client.get("/api/me/denuncias", headers=visitor)).json()
    assert mine[0]["status"] == "PROCEDENTE"
    assert "reviewer" not in mine[0] and "reviewer_id" not in mine[0]


async def test_admin_marks_report_as_improcedente(client, producer, visitor, admin):
    event = await create_event(client, producer)
    report = (await report_event(client, visitor, event["id"])).json()

    resp = await decide(client, admin, report["id"], "IMPROCEDENTE")

    assert resp.status_code == 200
    assert resp.json()["status"] == "IMPROCEDENTE"
    assert (await client.get(f"/api/eventos/{event['id']}")).status_code == 200


async def test_decided_report_cannot_be_decided_again(client, producer, visitor, admin):
    event = await create_event(client, producer)
    report = (await report_event(client, visitor, event["id"])).json()
    await decide(client, admin, report["id"], "PROCEDENTE")

    again = await decide(client, admin, report["id"], "IMPROCEDENTE")

    assert again.status_code == 409
    assert again.json() == {"detail": "Esta denúncia já foi analisada"}
    listing = await client.get(REPORTS, headers=admin)
    assert listing.json()[0]["status"] == "PROCEDENTE"


async def test_decision_rejects_unknown_report_and_invalid_status(
    client, producer, visitor, admin
):
    event = await create_event(client, producer)
    report = (await report_event(client, visitor, event["id"])).json()

    unknown = await decide(client, admin, uuid.uuid4(), "PROCEDENTE")
    bad_id = await client.patch(f"{REPORTS}/nao-e-uuid", json={"status": "PROCEDENTE"}, headers=admin)
    back_to_open = await decide(client, admin, report["id"], "EM_ANALISE")
    missing = await client.patch(f"{REPORTS}/{report['id']}", json={}, headers=admin)

    assert unknown.status_code == 404
    assert unknown.json() == {"detail": "Denúncia não encontrada"}
    assert bad_id.status_code == 422
    assert back_to_open.status_code == 422
    assert missing.status_code == 422


# Identidade de quem denunciou


async def test_content_owner_never_sees_who_reported(
    client, producer, visitor, session_factory
):
    event = await create_event(client, producer)
    event_id, review_id = await reviewed_event_with_review(client, session_factory, visitor)
    reporter = await register(client, "denunciante@ilharole.com", "Denunciante Secreto")
    reporter_headers = bearer(reporter)
    reporter_id = reporter["user"]["id"]
    await report_event(client, reporter_headers, event["id"])
    await report_review(client, reporter_headers, review_id)

    owner_views = [
        await client.get(f"/api/eventos/{event['id']}", headers=producer),
        await client.get("/api/eventos", headers=producer),
        await client.get("/api/me/eventos", headers=producer),
        await client.get("/api/me/denuncias", headers=producer),
        await client.get(f"/api/eventos/{event_id}/avaliacoes", headers=visitor),
        await client.get("/api/me/notificacoes", headers=producer),
        await client.get("/api/me/perfil", headers=visitor),
    ]

    for resp in owner_views:
        assert resp.status_code == 200
        for secret in (reporter_id, "denunciante@ilharole.com", "Denunciante Secreto"):
            assert secret not in resp.text


async def test_admin_does_not_see_reporter_of_own_content(
    client, visitor, admin, session_factory
):
    own_event = await create_event(client, admin, title="Evento do admin")
    # Avaliação escrita pelo próprio admin em evento de outra pessoa.
    await register(client, "outra@ilharole.com", "Outra", "producer")
    _, review_id = await reviewed_event_with_review(
        client, session_factory, admin, organizer="outra@ilharole.com"
    )
    other_headers = bearer(
        (await client.post(
            "/api/auth/login",
            json={"email": "outra@ilharole.com", "password": "SenhaForte123"},
        )).json()
    )
    third = await create_event(client, other_headers, title="Evento de terceiros")
    await report_event(client, visitor, own_event["id"])
    await report_review(client, visitor, review_id)
    await report_event(client, visitor, third["id"])

    items = (await client.get(REPORTS, headers=admin)).json()

    by_title = {item["event_title"]: item for item in items if item["target_type"] == "EVENTO"}
    assert by_title["Evento do admin"]["reporter"] is None
    assert by_title["Evento de terceiros"]["reporter"]["name"] == "Beto"
    review_item = next(item for item in items if item["target_type"] == "AVALIACAO")
    assert review_item["reporter"] is None


# Denúncia repetida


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


async def test_user_can_report_again_after_the_report_is_decided(
    client, producer, visitor, admin
):
    event = await create_event(client, producer)
    first = (await report_event(client, visitor, event["id"])).json()
    await decide(client, admin, first["id"], "IMPROCEDENTE")

    again = await report_event(client, visitor, event["id"])

    assert again.status_code == 201


async def test_simultaneous_duplicate_reports_create_only_one(client, producer, visitor):
    event = await create_event(client, producer)

    results = await asyncio.gather(
        *(report_event(client, visitor, event["id"]) for _ in range(5))
    )

    assert sorted(r.status_code for r in results) == [201, 409, 409, 409, 409]
    assert len((await client.get("/api/me/denuncias", headers=visitor)).json()) == 1
