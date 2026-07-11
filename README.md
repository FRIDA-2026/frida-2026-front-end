# FRIDA 2026 — Front-End

Next.js 16 front-end for the FRIDA anonymized data repository.

## Quick Start (Dev)

```bash
docker compose up --build
```

Opens at `http://localhost:3000`. Backend API at `http://localhost:8000`.
Hot-reload on both. Backend seeds `client@client.com`/`client` and `admin@admin.com`/`admin`.

## Production

```bash
docker compose -f docker-compose.yml up --build
```

Multi-stage build, no source mounts, no reload.

## E2E Tests

```bash
npm run test:e2e
```

Spins up all services, runs Playwright, tears down. See `TESTS.md`.

## Services

| Service | Port | Container |
|---|---|---|
| Frontend (Next.js) | 3000 | `frida-frontend` |
| Backend (FastAPI) | 8000 | `frida-backend` |
| PostgreSQL | 5432 | `frida-db` |
| Redis | 6379 | `frida-redis` |
| RabbitMQ | 5672, 15672 | `frida-rabbitmq` |

## Architecture

- `docker-compose.yml` — production compose (backend + frontend + infra)
- `docker-compose.override.yml` — dev overrides (auto-applied): hot-reload, seed data
- `docker-compose.test.yml` — E2E test orchestration with Playwright
- `Dockerfile` — multi-stage frontend production build
- `Dockerfile.dev` — lightweight frontend dev image
