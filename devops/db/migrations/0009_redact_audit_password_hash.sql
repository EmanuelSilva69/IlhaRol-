CREATE OR REPLACE FUNCTION audit.log_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = audit, app, public
AS $$
DECLARE
    actor uuid;
    target_id uuid;
    payload_old jsonb;
    payload_new jsonb;
BEGIN
    BEGIN
        actor := nullif(current_setting('app.current_user_id', true), '')::uuid;
    EXCEPTION
        WHEN invalid_text_representation THEN
            actor := NULL;
    END;

    IF TG_OP = 'DELETE' THEN
        payload_old := to_jsonb(OLD);
        payload_new := NULL;
        target_id := (payload_old ->> 'id')::uuid;
    ELSIF TG_OP = 'UPDATE' THEN
        payload_old := to_jsonb(OLD);
        payload_new := to_jsonb(NEW);
        target_id := (payload_new ->> 'id')::uuid;
    ELSE
        payload_old := NULL;
        payload_new := to_jsonb(NEW);
        target_id := (payload_new ->> 'id')::uuid;
    END IF;

    IF TG_TABLE_SCHEMA = 'app' AND TG_TABLE_NAME = 'users' THEN
        payload_old := payload_old - 'password_hash';
        payload_new := payload_new - 'password_hash';
    END IF;

    INSERT INTO audit.log (table_name, record_id, action, actor_id, old_data, new_data)
    VALUES (TG_TABLE_NAME, target_id, TG_OP, actor, payload_old, payload_new);

    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    END IF;
    RETURN NEW;
END;
$$;

UPDATE audit.log
SET old_data = old_data - 'password_hash',
    new_data = new_data - 'password_hash'
WHERE table_name = 'users'
  AND (old_data ? 'password_hash' OR new_data ? 'password_hash');
