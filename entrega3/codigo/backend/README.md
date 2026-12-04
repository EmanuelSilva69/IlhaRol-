# Back-end — IlhaRolê

API em FastAPI com autenticação JWT, Argon2 e persistência no PostgreSQL.
A camada de banco é versionada em `devops/db/migrations/` e o seed de
demonstração fica em `devops/db/seeds/`.

## Estrutura

```text
app/
├── routers/        HTTP: valida a entrada, chama o serviço e devolve o schema
├── services/       regras de negócio; lançam erros de app/exceptions.py
├── repositories/   consultas SQLAlchemy, sem regra de negócio
├── serializers.py  converte modelos em schemas (dados relacionados em lote)
├── schemas.py      contratos de entrada e saída (Pydantic)
├── models.py       mapeamento das tabelas app.* criadas pelas migrações
└── errors.py       respostas de erro padronizadas: {"detail": "..."}
```

Uma regra nova vai no serviço; uma consulta nova, no repositório. As rotas não
acessam o banco diretamente.

## Rotas

| Método | Rota | Autenticação | Descrição |
| --- | --- | --- | --- |
| `GET` | `/` | pública | Identifica a API |
| `GET` | `/health` | pública | Verifica a conexão com o banco |
| `GET` | `/docs` | pública | Swagger UI |
| `POST` | `/api/auth/register` | pública | Cria conta e retorna JWT |
| `POST` | `/api/auth/login` | pública | Autentica e retorna JWT (429 após muitas falhas) |
| `GET` | `/api/auth/me` | JWT | Perfil do usuário autenticado |
| `POST` | `/api/auth/logout` | JWT opcional | Revoga todos os tokens do usuário (200 mesmo sem token válido) |
| `POST` | `/api/auth/forgot-password` | pública | Envia por e-mail o link de recuperação |
| `POST` | `/api/auth/reset-password` | pública | Redefine a senha com token |
| `DELETE` | `/api/auth/account` | JWT | Desativa a própria conta |
| `GET` | `/api/categorias` | pública | Lista categorias |
| `GET` | `/api/bairros` | pública | Lista os bairros aceitos |
| `GET` | `/api/eventos` | opcional | Feed com busca, bairro, categoria e período |
| `GET` | `/api/eventos/{id}` | opcional | Detalhes do evento |
| `POST` | `/api/eventos` | produtor/admin | Publica evento |
| `PATCH` | `/api/eventos/{id}` | criador/admin | Edita evento e notifica favoritos |
| `POST` | `/api/eventos/{id}/cancelar` | criador/admin | Cancela e notifica favoritos |
| `POST` | `/api/eventos/{id}/favorito` | JWT | Adiciona à agenda |
| `DELETE` | `/api/eventos/{id}/favorito` | JWT | Remove da agenda |
| `GET` | `/api/eventos/{id}/avaliacoes` | pública | Lista avaliações |
| `POST` | `/api/eventos/{id}/avaliacoes` | JWT | Avalia evento realizado |
| `GET` | `/api/me/perfil` | JWT | Perfil, interesses e preferências |
| `PATCH` | `/api/me/perfil` | JWT | Atualiza dados do próprio perfil |
| `POST` | `/api/me/senha` | JWT | Altera a senha do usuário |
| `GET` | `/api/me/preferencias` | JWT | Preferências de alerta |
| `PUT` | `/api/me/preferencias` | JWT | Atualiza preferências de alerta |
| `GET` | `/api/me/agenda` | JWT | Eventos favoritados |
| `GET` | `/api/me/eventos` | JWT | Eventos publicados pelo usuário, em qualquer situação |
| `GET` | `/api/me/notificacoes` | JWT | Notificações do usuário |
| `POST` | `/api/me/notificacoes/lidas` | JWT | Marca notificações como lidas |
| `GET` | `/api/me/denuncias` | JWT | Denúncias do usuário |
| `POST` | `/api/denuncias` | JWT | Denuncia evento ou avaliação (uma em análise por alvo) |
| `GET` | `/api/admin/denuncias` | admin | Fila de moderação; filtro `status`, `limit`, `offset` |
| `PATCH` | `/api/admin/denuncias/{id}` | admin | Decide a denúncia: `{"status": "PROCEDENTE" \| "IMPROCEDENTE"}` |

## Regras do feed e dos eventos

- `q` busca no título e na descrição sem diferenciar maiúsculas nem acentos.
- `periodo` aceita `PROXIMOS`, `FIM_DE_SEMANA` (sábado e domingo, horário de
  São Luís, ainda não encerrados) e `PASSADOS`; outro valor retorna 422.
- `status` é calculado: `CANCELADO` se cancelado, `REALIZADO` depois do
  término e `ATIVO` nos demais casos.
- Criação e edição exigem data de início futura, latitude e longitude juntas e
  bairro da lista de `GET /api/bairros`; evento gratuito não pode ter preço.

## Moderação de denúncias

- Denúncias nascem `EM_ANALISE`. Só o papel `admin` as lista (mais antigas
  primeiro) e decide cada uma, uma única vez: `PROCEDENTE` ou `IMPROCEDENTE`.
  A decisão grava `reviewer_id` e `reviewed_at`; decidir de novo retorna 409.
- A decisão só registra o resultado; ela não remove nem oculta o conteúdo.
- O dono do conteúdo nunca recebe a identidade de quem denunciou. O admin vê o
  denunciante, exceto nas denúncias sobre conteúdo dele mesmo.
- Um usuário não pode ter duas denúncias em análise para o mesmo alvo (409,
  garantido também por índice único parcial, migração 0007). Depois da
  decisão, pode denunciar de novo.
- A API não cria admins; o papel é atribuído no banco:
  `UPDATE app.users SET role = 'admin' WHERE email = '...';`

## Autenticação

- Senhas com Argon2 e salt individual.
- Com `DEBUG=false`, a API não sobe se `JWT_SECRET` for o valor padrão
  (`change-me-in-local-env`); gere um segredo próprio (`openssl rand -hex 32`).
- Limite de tentativas: 5 falhas de login do mesmo e-mail e IP em 15 minutos, ou
  20 falhas do mesmo IP, bloqueiam novas tentativas com 429, `Retry-After` e
  `detail` em português, mesmo com a senha certa. Só falhas contam; o login
  correto zera a contagem do par e-mail + IP. O estado fica em memória, por
  processo (`LOGIN_MAX_ATTEMPTS`, `LOGIN_IP_MAX_ATTEMPTS`, `LOGIN_WINDOW_SECONDS`).
  Atrás de proxy, a API usa `X-Forwarded-For` só das origens de
  `FORWARDED_ALLOW_IPS`.
- JWT HS256 assinado com `JWT_SECRET`; expiração em `JWT_EXPIRE_MINUTES`.
- Envie `Authorization: Bearer <token>` nas rotas protegidas.
- Cada usuário tem um `token_version`, enviado no JWT (`ver`). Logout, troca de
  senha e redefinição de senha o incrementam, e os tokens emitidos antes passam
  a retornar 401 ("Sessão encerrada. Entre novamente"). É preciso entrar de
  novo, inclusive no dispositivo que trocou a senha. Tokens antigos sem `ver`
  valem como versão 0, então não caem no deploy, só na primeira revogação.
- `GET /api/eventos` aceita token opcional para preencher `is_favorite`.

## Recuperação de senha

`POST /api/auth/forgot-password` sempre responde com a mesma mensagem, exista ou
não a conta. Para contas ativas, gera um token de uso único válido por 30
minutos (guardado só como hash) e envia por SMTP o link
`<FRONTEND_URL>/#/redefinir-senha?token=...`. Pedir um novo link invalida os
anteriores. O envio acontece depois da resposta; se o SMTP falhar, o erro vai
para o log e o cliente não é afetado.

Configure `FRONTEND_URL` e `SMTP_*` no `.env` (ver `devops/.env.example`). Sem
`SMTP_HOST`, nada é enviado e a API registra um aviso. Com `DEBUG=true`, a
resposta também traz o token em `reset_token`, para desenvolvimento.

Conta de demonstração criada pelo seed:

```text
produtor@example.com / demo1234   (produtor)
ana@example.com      / demo1234   (espectadora)
```

## Executar

```bash
docker compose -f devops/docker-compose.yml up -d db api
curl http://localhost:8000/health
```

O código é montado como volume; alterações em `backend/` são recarregadas pelo
Uvicorn. Se `requirements.txt` mudar, reconstrua:

```bash
docker compose -f devops/docker-compose.yml up -d --build api
```

## Banco

O back-end usa as tabelas `app.*` criadas pelas migrações. Antes de usar a API
em um volume novo ou após um reset:

```bash
docker compose -f devops/docker-compose.yml up -d db
./devops/scripts/db-migrate.sh
./devops/scripts/db-seed.sh
```

## Testes

```bash
docker compose -f devops/docker-compose.yml run --rm api pytest -q
```

Sem banco, rodam só os testes unitários (health, contrato OpenAPI, Argon2, JWT
e helpers); os de integração são pulados.

Os testes de integração exercitam a API contra um PostgreSQL real. Eles usam um
banco separado, terminado em `_test`, que é recriado a cada execução com
`devops/db/init` e `devops/db/migrations`; o banco de desenvolvimento não é tocado.

```bash
docker compose -f devops/docker-compose.yml up -d db
docker compose -f devops/docker-compose.yml run --rm \
  -v "$(pwd)/devops/db:/devops/db:ro" \
  -e ILHAROLE_DB_DIR=/devops/db \
  -e TEST_DATABASE_URL="postgresql://<POSTGRES_USER>:<POSTGRES_PASSWORD>@db:5432/ilharole_test" \
  api pytest -q
```

O usuário de `TEST_DATABASE_URL` precisa poder criar bancos e extensões (o
`POSTGRES_USER` do compose pode).

Os mesmos testes rodam no GitHub Actions (`.github/workflows/backend-ci.yml`),
com PostgreSQL 16 e `TEST_DATABASE_URL`, em todo push ou pull request que mexa em
`backend/` ou `devops/db/`.

## Teste de carga

Mede o p95 do feed, dos detalhes e da agenda com usuários simultâneos (meta:
abaixo de 500 ms). Os dados de carga são marcados e podem ser removidos sem
afetar o restante do banco.

```bash
# 1.000 eventos, usuários e avaliações de carga no banco configurado
docker compose -f devops/docker-compose.yml run --rm api python -m scripts.seed_load_data --events 1000

# 10 usuários simultâneos contra a API em execução
docker compose -f devops/docker-compose.yml exec api python -m scripts.load_test --base-url http://localhost:8000 --users 10

# remove os dados de carga
docker compose -f devops/docker-compose.yml run --rm api python -m scripts.seed_load_data --reset-only
```

O script sai com código 1 se alguma rota passar da meta. Ele mede o tempo do
servidor, sem simular a latência da rede móvel.
