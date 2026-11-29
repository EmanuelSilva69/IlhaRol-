-- 0008: revogação de sessões.
-- O JWT carrega a versão do token do usuário. Logout, troca e redefinição de
-- senha incrementam a coluna, e todo token emitido com uma versão anterior
-- deixa de valer.

ALTER TABLE app.users
    ADD COLUMN token_version integer NOT NULL DEFAULT 0;

COMMENT ON COLUMN app.users.token_version IS
    'Versão das sessões; incrementada para invalidar os JWTs já emitidos';
