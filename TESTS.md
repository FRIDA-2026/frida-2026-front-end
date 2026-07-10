# Integration Tests

FRIDA has two test suites:

| Suite | Type | What it covers | Needs infrastructure |
|-------|------|----------------|---------------------|
| **Backend** | API integration + unit | Auth, users, datasets, anonymization, encryption, email, security | None (SQLite in-memory + FakeRedis) |
| **Frontend E2E** | Playwright browser | Login → datasets page smoke test | Docker Compose (PostgreSQL, Redis, RabbitMQ, backend, frontend) |

---

## Backend Tests

Self-contained — no external services needed. The `conftest.py` swaps PostgreSQL for in-memory SQLite (`sqlite+aiosqlite:///:memory:`), Redis for a `FakeRedis` dict, and mocks Celery/email calls.

### Prerequisites

```bash
cd frida-2026-back-end
python -m venv .venv
source .venv/bin/activate
pip install uv
uv sync --group dev
```

### Run all tests

```bash
pytest --cov=app --cov-report=term-missing
```

### Run with HTML coverage report

```bash
pytest --cov=app --cov-report=term-missing --cov-report=html
# open htmlcov/index.html
```

### Run a specific test file

```bash
pytest tests/test_auth.py -v
pytest tests/test_users.py -v
pytest tests/test_anonymization.py -v
```

### Run a specific test

```bash
pytest tests/test_auth.py::test_login_success -v
```

### Run dataset tests (organized in subdirectory)

```bash
pytest tests/datasets/ -v
```

### Run tests matching a keyword

```bash
pytest -k "anonymization" -v
pytest -k "dataset and download" -v
```

### What each test file exercises

| File | Type | Lines | What it covers |
|------|------|-------|----------------|
| `tests/test_users.py` | Integration (HTTP) | ~400 | Register, activate, soft/hard delete, restore, deactivate, reactivate, change/forgot/reset password, admin-only routes, validation, SQL injection, spam prevention, token invalidation |
| `tests/test_auth.py` | Integration (HTTP) | ~300 | Login (success, invalid password, pending/disabled/deleted user), refresh token, logout, token rotation, JWT tampering, `alg=none` rejection, Redis fail-closed |
| `tests/test_anonymization.py` | Integration + Unit | ~550 | Anonymization endpoints (proportional, structure-aware, k-anonymity), k-anonymity core logic (30+ tests), algorithm registry, config validation, task routing, upload size limits, streaming |
| `tests/test_user_service.py` | Unit (Service) | ~200 | Duplicate email, IntegrityError, hard-delete guard, admin creation, email failure resilience, invalid activation tokens |
| `tests/test_base_repository.py` | Unit (Repository) | ~300 | `cast_value` (bool/float/date/enum), `apply_filters` (eq/neq/like/ilike/gt/gte/lt/lte), max filters/values, sorting, create/delete |
| `tests/test_email_service.py` | Unit (Service) | ~90 | Email success/failure, unconfigured SMTP, password reset vs activation templates |
| `tests/test_encryption.py` | Unit | ~90 | AES-GCM round-trip, multi-chunk streaming, truncation detection, reordered chunk rejection, crypto-shredding |
| `tests/test_schemas.py` | Integration (HTTP) | ~80 | Password mismatch, missing uppercase/special char, invalid email format |
| `tests/test_security.py` | Integration (HTTP) | ~50 | Invalid token type (refresh as access), expired token, malformed token |
| `tests/test_exception_handlers.py` | Integration + Unit | ~75 | Validation error, unhandled exception, 404, AppException, EntityNotFoundException |
| `tests/test_dependencies.py` | Integration + Unit | ~45 | `get_dataset_service`, `get_current_user`, `get_db` yields, invalid sub in token |
| `tests/datasets/test_datasets_complete.py` | Integration + Unit | ~450 | Dataset CRUD: repository save/get/list/pagination, service create/get/list/delete, API routes (create JSON, get, list, update, delete, upload image), validation, multi-owner |
| `tests/datasets/test_dataset_download.py` | Integration + Unit | ~350 | Download: service-layer (processed/processing/metadata_only/deleted/not-found), API routes with real temp files, lifecycle test (metadata_only→processing→processed), multiple downloads |
| `tests/datasets/test_dataset_filters.py` | Integration + Unit | ~330 | Dataset status filtering: repository (metadata_only/processing/processed), API-level, lifecycle transitions, multi-dataset filter, deleted exclusion |
| `tests/datasets/test_dataset_repository.py` | Unit | ~70 | Repository list uniqueness with owners, `get_by_id` excludes deleted |

**Total: ~3,200 lines across 17 files.**

---

## Frontend E2E Tests (Playwright)

Full-stack browser tests that spin up the entire application in Docker Compose.

### Test structure

```
frida-2026-front-end/
├── docker-compose.test.yml   # Orchestrates 6 services
├── Dockerfile                # Frontend production build
├── Dockerfile.playwright     # Playwright runner
├── playwright.config.ts      # Playwright config
├── tests/
│   ├── .env.test             # CI-safe secrets for test services
│   └── e2e/
│       └── smoke.spec.ts     # Smoke test: register via API, login via UI
```

### Infrastructure (6 containers)

| Service | Image | Purpose |
|---------|-------|---------|
| `db` | `postgres:17-alpine` | Database (health-checked) |
| `redis` | `redis:7-alpine` | Rate-limit / session store |
| `rabbitmq` | `rabbitmq:3-management-alpine` | Celery broker |
| `backend` | Build from `../frida-2026-back-end` | FastAPI app |
| `frontend` | Build from `.` | Next.js standalone |
| `playwright` | `mcr.microsoft.com/playwright:v1.52.0-noble` | Test runner |

All services share the `test-net` network. Backend waits for `db`, `redis`, and `rabbitmq` health checks before starting.

### Run E2E tests

```bash
cd frida-2026-front-end
npm run test:e2e
```

This runs:
```
docker compose -f docker-compose.test.yml up --build --abort-on-container-exit --exit-code-from playwright
```

- `--build` rebuilds all images (backend, frontend, playwright).
- `--abort-on-container-exit` stops everything if any container exits.
- `--exit-code-from playwright` forwards Playwright's exit code.

### Stop and clean up

```bash
npm run test:e2e:down
```

Removes all containers **and volumes** (`-v` flag) — databases are ephemeral.

### Run Playwright tests manually (without Docker)

> Requires backend, PostgreSQL, Redis, and RabbitMQ already running.

```bash
cd frida-2026-front-end
npx playwright test --reporter=list
```

Set `BASE_URL` and `BACKEND_URL` env vars if services aren't on default ports.

### Current smoke test

`tests/e2e/smoke.spec.ts`:
1. Registers a user via `POST /api/v1/auth/register` (unique email per run).
2. Navigates to `/login`, fills credentials, submits.
3. Waits for redirect to `/datasets` and asserts a heading contains "Dataset".

---

## Troubleshooting

### Backend tests

| Problem | Likely cause |
|---------|-------------|
| `ModuleNotFoundError: no module named 'app'` | Run from `frida-2026-back-end/` or set `PYTHONPATH=.` |
| `aiosqlite not installed` | Run `uv sync --group dev` |
| Tests fail on `async` fixtures | Make sure `pytest-asyncio` is installed and `asyncio_mode = auto` is in `pyproject.toml` |
| `FakeRedis` not working | Check `conftest.py` — the fixture `mock_redis` (autouse) should patch `redis_client.get_client` |

### Frontend E2E tests

| Problem | Likely cause |
|---------|-------------|
| `getaddrinfo EAI_AGAIN backend` | Containers not on the same network. `docker-compose.test.yml` uses `test-net` — make sure no custom network override. |
| `ECONNREFUSED frontend:3000` | Frontend container not ready yet. Increase `depends_on` or add a health check to the frontend service. |
| `401 from /api/v1/auth/register` | Smoke test calls `/auth/register` but the actual route may be `/users/register`. Check `app/api/routes/` for the correct endpoint. |
| Playwright can't find element | The `tests/.env.test` may have `RUN_SEED_DATA=True` which pre-populates the DB and could change the page state. |
