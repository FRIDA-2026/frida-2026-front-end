# Frida 2026 — Front-end

Next.js 16 frontend with Tailwind CSS.

## Stack

**Node 22** | Next.js 16 (Turbopack) | Tailwind CSS 4 | shadcn/ui

## Setup

```bash
npm install
```

## Run

```bash
# Docker (recommended)
docker compose up -d

# or local
npm run dev
```

## Tests

```bash
# Full e2e suite (Docker Compose — backend, DB, Playwright)
npm run test:e2e

# Clean up containers after tests
npm run test:e2e:down
```

Open `http://localhost:3000` — seeded users:

| Email | Password | Role |
|---|---|---|
| admin@admin.com | admin | Admin |
| client@client.com | client | Client |

## License

Copyright 2026 Universidade Estadual do Ceará (UECE).

Source code is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE): free for research, teaching and other noncommercial use. See [NOTICE](NOTICE).

Commercial use requires a separate license from UECE.
