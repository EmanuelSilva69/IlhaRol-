from sqlalchemy import text

from conftest import register


async def test_user_audit_never_contains_password_hash(client, session_factory):
    await register(client)

    async with session_factory() as session:
        await session.execute(
            text("UPDATE app.users SET password_hash = :hash WHERE email = :email"),
            {"hash": "updated-hash", "email": "ana@ilharole.com"},
        )
        await session.commit()
        rows = (
            await session.execute(
                text(
                    "SELECT action, "
                    "COALESCE(old_data ? 'password_hash', false) "
                    "OR COALESCE(new_data ? 'password_hash', false) AS has_hash, "
                    "COALESCE(new_data ->> 'email', old_data ->> 'email') AS email "
                    "FROM audit.log WHERE table_name = 'users' "
                    "ORDER BY id"
                )
            )
        ).all()

        assert [row.action for row in rows] == ["INSERT", "UPDATE"]
        for row in rows:
            assert row.has_hash is False
            assert row.email == "ana@ilharole.com"
