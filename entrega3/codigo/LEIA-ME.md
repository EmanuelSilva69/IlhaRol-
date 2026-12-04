# IlhaRolê: pacote de código

Este diretório contém o código-fonte da entrega final, sem `node_modules`, `.git`,
`dist`, caches ou arquivos `.env` reais.

## Estrutura

- `frontend/`: aplicação principal React + Vite integrada à API.
- `backend/`: API FastAPI, modelos, serviços, segurança e testes.
- `devops/`: Docker Compose, Caddy, migrações, seeds e scripts de banco.
- `design_cordel/`: front-end publicado em ilharole.vercel.app, com os temas Cordel e Tinta.
- `openspec/`: especificações e histórico de mudanças.
- `.github/`: workflows de integração contínua.

## Aplicação principal

```bash
cp devops/.env.example devops/.env
docker compose -f devops/docker-compose.yml up -d
./devops/scripts/db-migrate.sh
./devops/scripts/db-seed.sh
```

- Front-end: http://localhost:5173
- API: http://localhost:8000
- Swagger: http://localhost:8000/docs
- Conta demo: `produtor@example.com` / `demo1234`

## Aplicação publicada

```bash
cd design_cordel
npm install
npm run dev
```

- Validação local: http://localhost:5174
- Publicado: https://ilharole.vercel.app
- Testes: `npm test`
- Build: `npm run build`

A aplicação publicada demonstra a proposta visual e os fluxos essenciais com estado
no navegador. O aplicativo principal usa a API e o PostgreSQL.

## Repositório

https://github.com/EmanuelSilva69/IlhaRol-.git
