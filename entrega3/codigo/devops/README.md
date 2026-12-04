# DevOps — IlhaRolê

Esta pasta concentra Docker, PostgreSQL, variáveis de ambiente e scripts de apoio. É o ponto de trabalho da equipe de DB/DevOps.

## Estrutura

```text
devops/
├── .env.example
├── docker-compose.yml
├── docker/
│   ├── backend.Dockerfile
│   └── frontend.Dockerfile
├── db/
│   ├── FEATURES.md
│   ├── README.md
│   ├── postgresql.conf
│   ├── init/
│   │   ├── 01-init.sql
│   │   └── 02-roles.sh
│   ├── migrations/
│   ├── seeds/
│   └── diagnostics/
└── scripts/
    ├── db-backup.ps1
    ├── db-backup.sh
    ├── db-check.ps1
    ├── db-check.sh
    ├── db-common.ps1
    ├── db-common.sh
    ├── db-logs.ps1
    ├── db-logs.sh
    ├── db-migrate.ps1
    ├── db-migrate.sh
    ├── db-reset.ps1
    ├── db-reset.sh
    ├── db-restore.ps1
    ├── db-restore.sh
    ├── db-roles.ps1
    ├── db-roles.sh
    ├── db-seed.ps1
    ├── db-seed.sh
    ├── db-shell.ps1
    ├── db-shell.sh
    ├── db-stats.ps1
    ├── db-stats.sh
    ├── db-test.ps1
    └── db-test.sh
```

## Primeira execução

A partir da raiz do repositório:

```powershell
Copy-Item devops\.env.example devops\.env
docker compose -f devops/docker-compose.yml up --build -d
docker compose -f devops/docker-compose.yml ps
```

```bash
cp devops/.env.example devops/.env
docker compose -f devops/docker-compose.yml up --build -d
docker compose -f devops/docker-compose.yml ps
```

O Compose lê `devops/.env` automaticamente porque o arquivo está ao lado do `docker-compose.yml`.

## Serviços

| Serviço | Endereço | Observação |
| --- | --- | --- |
| `web` | http://localhost:5173 | React/Vite com hot reload |
| `api` | http://localhost:8000 | FastAPI; documentação em `/docs` |
| `db` | `localhost:5432` (loopback) | PostgreSQL 16; porta configurável em `POSTGRES_EXPOSE_PORT` |
| `pgadmin` | http://localhost:5050 | Perfil `tools` |
| `pgbouncer` | localhost:6432 | Perfil `pool` |
| `postgres-exporter` | http://localhost:9187/metrics | Perfil `observability` |
| `backup` | volume `ilharole_backups` | Perfil `backup` |
| `proxy` | https://localhost | Perfil `https` (Caddy com TLS) |

## Perfis opcionais

Os serviços de banco além do `db` não sobem por padrão:

```bash
docker compose -f devops/docker-compose.yml --profile tools up -d pgadmin
docker compose -f devops/docker-compose.yml --profile pool up -d pgbouncer
docker compose -f devops/docker-compose.yml --profile observability up -d postgres-exporter
docker compose -f devops/docker-compose.yml --profile backup up -d backup
docker compose -f devops/docker-compose.yml --profile https up -d
```

## Comandos úteis

```bash
# logs
docker compose -f devops/docker-compose.yml logs -f api

# parar sem apagar dados
docker compose -f devops/docker-compose.yml down

# apagar também o volume do banco (ação destrutiva)
docker compose -f devops/docker-compose.yml down -v

# reconstruir um serviço
docker compose -f devops/docker-compose.yml up -d --build web
```

## Variáveis

| Variável | Padrão | Uso |
| --- | --- | --- |
| `POSTGRES_DB` | `ilharole` | Banco criado pelo PostgreSQL |
| `POSTGRES_USER` | `ilharole` | Usuário owner do banco (migrações e administração; a API não o usa) |
| `POSTGRES_PASSWORD` | `change-me-in-local-env` | Senha do owner |
| `POSTGRES_HOST` | `db` | Host interno usado pela API |
| `POSTGRES_PORT` | `5432` | Porta interna |
| `API_PORT` | `8000` | Porta da API no host |
| `WEB_PORT` | `5173` | Porta da interface no host |
| `CORS_ORIGINS` | `http://localhost:5173` | Origem autorizada |
| `CARTO_API_KEY` | vazio | Chave dos Basemaps CARTO; fica só no `.env` local |
| `VITE_API_URL` | `http://localhost:8000` | URL da API usada pelo front-end |
| `JWT_SECRET` | `change-me-in-local-env` | Chave de assinatura dos tokens JWT; com `DEBUG=false` a API não sobe com o valor padrão |
| `JWT_EXPIRE_MINUTES` | `1440` | Expiração do token em minutos |
| `DEBUG` | `true` (Compose) | Expõe o token de recuperação na resposta local |
| `FRONTEND_URL` | `http://localhost:5173` | Base do link `/#/redefinir-senha?token=...` enviado por e-mail |
| `SMTP_HOST` | vazio | Servidor SMTP; vazio desativa o envio de e-mails |
| `SMTP_PORT` | `587` | Porta do SMTP |
| `SMTP_USER` / `SMTP_PASSWORD` | vazio | Credenciais do SMTP (dispensadas se `SMTP_USER` for vazio) |
| `SMTP_FROM` | `SMTP_USER` | Remetente, p. ex. `IlhaRolê <no-reply@dominio>` |
| `SMTP_SECURITY` | `starttls` | `starttls`, `ssl` ou `none` |
| `LOGIN_MAX_ATTEMPTS` | `5` | Falhas de login por e-mail + IP antes do 429 |
| `LOGIN_IP_MAX_ATTEMPTS` | `20` | Falhas de login por IP, somando todos os e-mails |
| `LOGIN_WINDOW_SECONDS` | `900` | Janela em que as falhas contam (e tempo de bloqueio) |
| `DOMAIN` | `localhost` | Domínio servido pelo perfil `https` |
| `PROXY_HTTP_PORT` / `PROXY_HTTPS_PORT` | `80` / `443` | Portas do proxy no host |
| `FORWARDED_ALLOW_IPS` | `127.0.0.1` | Origens de quem a API aceita `X-Forwarded-For` |
| `DB_POOL_SIZE` | `10` | Conexões mantidas no pool da API |
| `DB_MAX_OVERFLOW` | `20` | Conexões extras permitidas |
| `DB_POOL_RECYCLE` | `1800` | Reciclagem de conexões (segundos) |
| `DB_CONNECT_TIMEOUT` | `5` | Timeout de conexão com o banco (segundos) |
| `DB_STATEMENT_CACHE_SIZE` | `100` | Cache de prepared statements do asyncpg; use `0` com PgBouncer em transaction |
| `ILHAROLE_APP_USER` | `ilharole_app` | Papel DML usado pela API para conectar ao banco |
| `ILHAROLE_APP_PASSWORD` | `change-me-app` | Senha do papel da API |
| `ILHAROLE_READONLY_USER` | `ilharole_readonly` | Papel somente leitura |
| `ILHAROLE_READONLY_PASSWORD` | `change-me-readonly` | Senha do papel somente leitura |
| `TZ` | `America/Fortaleza` | Fuso do banco e dos backups |
| `POSTGRES_EXPOSE_PORT` | `5432` | Porta do Postgres no loopback do host |
| `PGADMIN_*` | ver `.env.example` | Credenciais/porta do pgAdmin |
| `PGBOUNCER_*` | ver `.env.example` | Porta, modo e limites do PgBouncer |
| `BACKUP_*` | ver `.env.example` | Agendamento e retenção do backup |

O `.env` é ignorado pelo Git. Nunca versione credenciais reais.

A chave `CARTO_API_KEY` é repassada ao front-end como `VITE_CARTO_API_KEY`. Como o Vite injeta variáveis `VITE_*` no bundle do navegador, essa chave é pública em tempo de execução. Restrinja os domínios permitidos no painel da CARTO e nunca use essa chave para operações sensíveis.

## HTTPS (perfil `https`)

O serviço `proxy` (Caddy, configuração em `caddy/Caddyfile`) termina o TLS e
serve tudo em um só endereço: `/api`, `/health`, `/docs` e `/openapi.json` vão
para a API, o restante para o front-end.

1. No `devops/.env`, aponte as URLs para o endereço https (a API e o front-end
   ficam na mesma origem):
   ```dotenv
   CORS_ORIGINS=https://localhost
   FRONTEND_URL=https://localhost
   VITE_API_URL=https://localhost
   FORWARDED_ALLOW_IPS=172.16.0.0/12
   ```
2. Suba o perfil e recrie a API e o front-end para pegarem as variáveis:
   ```bash
   docker compose -f devops/docker-compose.yml --profile https up -d
   ```
3. Com `DOMAIN=localhost`, o certificado vem de uma CA local do Caddy; para o
   navegador confiar, rode `docker compose -f devops/docker-compose.yml exec proxy caddy trust`
   (ou instale o certificado raiz do volume `ilharole_caddy_data`). Com um
   domínio real e as portas 80/443 abertas, o Caddy obtém o certificado no
   Let's Encrypt sozinho.

Observações:

- `FORWARDED_ALLOW_IPS` faz a API usar o IP real do cliente no limite de
  login. Como a API aceita `X-Forwarded-For` de redes Docker, não publique
  `API_PORT` nem `WEB_PORT` fora da máquina em produção; deixe só o proxy
  exposto, senão quem acessa a API direto pode falsificar o IP.
- Se mudar `PROXY_HTTPS_PORT`, acesse o https direto (`https://localhost:8443`);
  o redirecionamento automático do http assume a porta 443.
- O front-end do Compose é o servidor de desenvolvimento do Vite. Com um
  domínio que não seja `localhost`, libere o host em `server.allowedHosts` do
  `vite.config.ts` ou sirva o build de produção.
- O Caddyfile não envia `Strict-Transport-Security`, para não prender o
  `localhost` em https no navegador. Em produção, adicione o cabeçalho.

## Banco de dados

Os scripts em `devops/db/init/` rodam apenas na primeira criação do volume.
As evoluções de schema ficam em `devops/db/migrations/` e são aplicadas com o
runner, que registra versão e checksum em `app.schema_migrations`.

Consulte [`db/README.md`](db/README.md) para conexão, migrações, reset, backup e
restauração, e [`db/FEATURES.md`](db/FEATURES.md) para o catálogo de recursos.

```powershell
# abrir o psql
.\devops\scripts\db-shell.ps1

# executar uma consulta
.\devops\scripts\db-shell.ps1 "SELECT version();"

# aplicar migrações e seed
.\devops\scripts\db-migrate.ps1
.\devops\scripts\db-roles.ps1
.\devops\scripts\db-seed.ps1

# verificar e testar
.\devops\scripts\db-check.ps1
.\devops\scripts\db-test.ps1
.\devops\scripts\db-stats.ps1

# gerar e restaurar backup
.\devops\scripts\db-backup.ps1
.\devops\scripts\db-restore.ps1 .\ilharole-backup.sql
```

```bash
./devops/scripts/db-shell.sh
./devops/scripts/db-shell.sh "SELECT version();"
./devops/scripts/db-migrate.sh
./devops/scripts/db-roles.sh
./devops/scripts/db-seed.sh
./devops/scripts/db-check.sh
./devops/scripts/db-test.sh
./devops/scripts/db-stats.sh
./devops/scripts/db-backup.sh
./devops/scripts/db-restore.sh ./ilharole-backup.sql
```

Para acessar o banco pelo host (DBeaver, psql), conecte em
`localhost:${POSTGRES_EXPOSE_PORT}`. A porta é publicada apenas no loopback do
host e configurada no próprio `devops/docker-compose.yml`.

```bash
docker compose -f devops/docker-compose.yml up -d db
```

## Backup e restauração

O perfil `backup` (imagem `prodrigestivill/postgres-backup-local`) grava um dump
SQL comprimido (`.sql.gz`, só do banco `${POSTGRES_DB}`) no volume
`ilharole_backups`, uma vez por dia (`BACKUP_SCHEDULE`), com retenção de
`BACKUP_KEEP_DAYS`, `BACKUP_KEEP_WEEKS` e `BACKUP_KEEP_MONTHS`:

```text
/backups/last/ilharole-latest.sql.gz          # atalho para o mais recente
/backups/daily/ilharole-AAAAMMDD.sql.gz
/backups/weekly/ilharole-AAAAww.sql.gz
/backups/monthly/ilharole-AAAAMM.sql.gz
```

O dump não inclui papéis nem o `.env`. Guarde uma cópia do `devops/.env` fora do
repositório (senhas do banco e `JWT_SECRET`) e copie os arquivos do volume para
outra máquina: um volume no mesmo disco não protege contra perda do servidor.

### Restaurar (meta: no máximo 4 h)

Rode a partir da raiz do repositório. O passo 1 só vale para restaurar em outra
máquina ou num volume novo.

1. **Ambiente novo:** clone o repositório, restaure o `devops/.env` e suba só o
   banco. A primeira subida roda `db/init/` (extensões, schemas e papéis).

   ```bash
   docker compose -f devops/docker-compose.yml up -d db
   ```

2. **Escolha o arquivo.** Para restaurar em outra máquina, copie-o do volume
   (com o perfil `backup` ativo) ou traga a sua cópia externa:

   ```bash
   docker compose -f devops/docker-compose.yml --profile backup \
     cp backup:/backups/last/ilharole-latest.sql.gz ./restore.sql.gz
   ```

   Os arquivos levam o nome do banco: troque `ilharole` pelo valor de
   `POSTGRES_DB`, se for outro.

3. **Descompacte.** O `db-restore` lê SQL puro:

   ```bash
   gunzip -k restore.sql.gz        # gera restore.sql
   ```

4. **Pare quem escreve no banco** (evita gravações durante a restauração):

   ```bash
   docker compose -f devops/docker-compose.yml stop api
   ```

5. **Restaure.** O script apaga os schemas `app`, `audit` e `analytics`, carrega
   o dump numa transação e reaplica os papéis. Pede para digitar `restore`; use
   `--force` para pular a pergunta.

   ```bash
   time ./devops/scripts/db-restore.sh ./restore.sql
   ```

   No PowerShell: `.\devops\scripts\db-restore.ps1 .\restore.sql`.

6. **Verifique:**

   ```bash
   ./devops/scripts/db-check.sh      # estrutura, extensões, tabelas e views
   ./devops/scripts/db-stats.sh      # contagens, para comparar com o ambiente de origem
   ```

   `app.schema_migrations` volta junto com o dump. Se houver migrações novas
   desde o backup, `./devops/scripts/db-migrate.sh` aplica as pendentes.

7. **Suba a API** e confira `http://localhost:8000/health`:

   ```bash
   docker compose -f devops/docker-compose.yml up -d api
   ```

8. Apague `restore.sql` e `restore.sql.gz`: contêm dados pessoais.

Atenção: o script apaga os schemas **antes** de carregar o dump, em transações
separadas. Se o carregamento falhar (arquivo corrompido, por exemplo), o banco
fica sem os schemas. Nesse caso, rode o passo 5 de novo com outro arquivo
(`daily/`, `weekly/` ou `monthly/`). Para restaurar sobre um banco em uso,
faça antes um `./devops/scripts/db-backup.sh` do estado atual.

### Registro de execução

| Data | Onde | Volume | Tempo (equivale aos passos 1, 3, 5 e 6) | Resultado |
| --- | --- | --- | --- | --- |
| 28/11/2026 | PostgreSQL 16 local, **sem Docker**: os mesmos comandos SQL e `pg_dump -Z1`, mas não os scripts `db-*.sh` nem o contêiner de backup | 62 MB (20 mil eventos, 9 mil avaliações, 29 mil linhas de auditoria); dump de 3,9 MB | 2,4 s (carregar o dump: 1,3 s; `check.sql` e `smoke.sql`: 0,7 s) | Contagens de todas as tabelas iguais às da origem |

Esse ensaio valida a sequência e a ordem dos comandos, mas **não** é a medição
oficial: ela deve ser feita com o Docker, usando `time` no passo 5 e anotando o
tempo total desde o passo 1 numa nova linha desta tabela. Com bases deste porte
o tempo é dominado pelo preparo do ambiente (clonar, subir o banco, copiar o
arquivo), não pelo `psql`.

## Dockerfiles

Os Dockerfiles ficam em `devops/docker/` e são referenciados pelo Compose com contextos separados:

- `backend.Dockerfile` usa o contexto `../backend`;
- `frontend.Dockerfile` usa o contexto `../frontend`.

Assim, cada imagem instala apenas as dependências da sua aplicação.

## Problemas comuns

- **Porta ocupada:** altere `API_PORT` ou `WEB_PORT` no `devops/.env` e recrie os serviços.
- **Variáveis vazias:** confirme que `devops/.env` existe e foi criado a partir de `.env.example`.
- **Mudanças no banco não aparecem:** scripts de `db/init/` só rodam em volume novo. Use migrações (`db-migrate`) para evoluir o schema; `down -v` recria tudo e apaga dados.
- **Papéis `ilharole_app`/`ilharole_readonly` ausentes:** o `02-roles.sh` só roda no volume novo. Execute `db-roles` ou recrie o volume. A API conecta como `ilharole_app`; sem o papel, ela falha com erro de autenticação.
- **PgBouncer e prepared statements:** mantenha `PGBOUNCER_POOL_MODE=session` ou use `DB_STATEMENT_CACHE_SIZE=0` na API.
- **Docker daemon indisponível:** inicie o Docker Desktop e aguarde o motor ficar pronto.
