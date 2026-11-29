-- 0007: um usuário só pode ter uma denúncia em análise por alvo.
-- A API já confere isso antes de inserir; os índices parciais garantem a regra
-- também sob concorrência. Depois da decisão (PROCEDENTE/IMPROCEDENTE) a
-- pessoa pode denunciar o mesmo alvo de novo.

-- Denúncias em análise duplicadas (mesmo usuário e mesmo alvo) impediriam a
-- criação dos índices: mantém a mais antiga e remove as demais. O que foi
-- removido continua registrado em audit.log (reports_audit).
DELETE FROM app.reports r
USING app.reports older
WHERE r.status = 'EM_ANALISE'
  AND older.status = 'EM_ANALISE'
  AND r.reporter_id = older.reporter_id
  AND r.target_type = older.target_type
  AND r.event_id IS NOT DISTINCT FROM older.event_id
  AND r.review_id IS NOT DISTINCT FROM older.review_id
  AND (older.created_at, older.id) < (r.created_at, r.id);

CREATE UNIQUE INDEX reports_open_event_unique_idx
    ON app.reports (reporter_id, event_id)
    WHERE status = 'EM_ANALISE' AND target_type = 'EVENTO';

CREATE UNIQUE INDEX reports_open_review_unique_idx
    ON app.reports (reporter_id, review_id)
    WHERE status = 'EM_ANALISE' AND target_type = 'AVALIACAO';

-- Fila de moderação filtrada por status.
CREATE INDEX reports_status_created_idx
    ON app.reports (status, created_at);
