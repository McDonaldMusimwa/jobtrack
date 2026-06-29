# JobTrack

A full-stack job application tracking platform with a React frontend, an Express auth service, and a FastAPI main API — all orchestrated with Docker Compose.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Browser                              │
└───────────────────────┬─────────────────────────────────────┘
                        │ :3000
                        ▼
┌─────────────────────────────────────────────────────────────┐
│               Frontend  (React + Vite + TS)                 │
│                                                             │
│   /api/auth/*  ──proxy──►  auth-backend :4001               │
│   /api/*       ──proxy──►  main-backend :8000               │
└─────────────────────────────────────────────────────────────┘
          │                          │
          ▼                          ▼
┌──────────────────┐      ┌──────────────────────┐
│  Auth Backend    │      │   Main Backend       │
│  Express + TS    │      │   Python FastAPI     │
│  Nodemon (dev)   │      │   Uvicorn --reload   │
│  :4001           │      │   :8000              │
└────────┬─────────┘      └──────────┬───────────┘
         │                           │
         ▼                           ▼
┌──────────────────┐      ┌──────────────────────┐
│   auth-db        │      │   main-db            │
│   PostgreSQL 16  │      │   PostgreSQL 16      │
│   :5433          │      │   :5434              │
└──────────────────┘      └──────────────────────┘
```

## Services

| Service | Tech | Port |
|---|---|---|
| `frontend` | React 18, Vite 5, TypeScript, TanStack Query v5 | 3000 |
| `auth-backend` | Express 4, TypeScript, Nodemon, ts-node | 4001 |
| `main-backend` | Python 3.12, FastAPI, Uvicorn, SQLAlchemy (async) | 8000 |
| `auth-db` | PostgreSQL 16 | 5433 |
| `main-db` | PostgreSQL 16 | 5434 |

---

## Project Structure

```
jobtrack/
├── docker-compose.yml
├── .env.example
├── frontend/
│   ├── Dockerfile
│   ├── index.html
│   ├── vite.config.ts          # dev proxy, path aliases
│   ├── tsconfig.json
│   └── src/
│       ├── main.tsx            # QueryClientProvider entry point
│       ├── App.tsx
│       ├── vite-env.d.ts
│       └── lib/
│           └── queryClient.ts  # TanStack Query client config
├── auth-backend/
│   ├── Dockerfile
│   ├── nodemon.json            # watches src/**/*.ts
│   ├── tsconfig.json
│   ├── package.json
│   └── src/
│       └── index.ts
└── main-backend/
    ├── Dockerfile
    ├── requirements.txt
    └── app/
        ├── __init__.py
        └── main.py
```

---

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) 24+
- [Docker Compose](https://docs.docker.com/compose/install/) v2.22+ (ships with Docker Desktop)

### 1. Clone and configure environment

```bash
git clone <repo-url> jobtrack
cd jobtrack
cp .env.example .env
```

Open `.env` and set strong values for all `_PASSWORD` and `JWT_SECRET` fields before running.

### 2. Start all services

```bash
docker compose up --build
```

| URL | Service |
|---|---|
| http://localhost:3000 | Frontend |
| http://localhost:4001/health | Auth backend health check |
| http://localhost:8000/health | Main backend health check |
| http://localhost:8000/docs | FastAPI interactive docs (Swagger UI) |

### 3. Live reload (development)

All services support hot reload out of the box:

- **Frontend** — Vite HMR, changes to `frontend/src` reflect instantly in the browser
- **Auth backend** — Nodemon watches `auth-backend/src/**/*.ts` and restarts on save
- **Main backend** — Uvicorn `--reload` watches `main-backend/app/**/*.py`

To also leverage Docker's sync-watch (keeps container files in sync without a full rebuild):

```bash
docker compose watch
```

### 4. Stop services

```bash
docker compose down          # stop containers, keep volumes
docker compose down -v       # stop containers and delete database volumes
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in your values. Never commit `.env`.

| Variable | Default | Description |
|---|---|---|
| `AUTH_DB_NAME` | `auth_db` | Auth database name |
| `AUTH_DB_USER` | `auth_user` | Auth database user |
| `AUTH_DB_PASSWORD` | `auth_secret` | Auth database password |
| `MAIN_DB_NAME` | `main_db` | Main database name |
| `MAIN_DB_USER` | `main_user` | Main database user |
| `MAIN_DB_PASSWORD` | `main_secret` | Main database password |
| `JWT_SECRET` | `change_me_in_production` | Shared JWT signing secret |
| `JWT_EXPIRES_IN` | `7d` | JWT token lifetime |
| `NODE_ENV` | `development` | Node environment |
| `ENVIRONMENT` | `development` | Python environment |
| `VITE_AUTH_API_URL` | `http://localhost:4001` | Auth API base URL (browser) |
| `VITE_MAIN_API_URL` | `http://localhost:8000` | Main API base URL (browser) |

---

## Database Access

Connect directly to either database from your host machine using any PostgreSQL client (e.g. psql, TablePlus, DBeaver):

**Auth DB**
```
host:     localhost
port:     5433
database: auth_db
user:     auth_user
password: auth_secret
```

**Main DB**
```
host:     localhost
port:     5434
database: main_db
user:     main_user
password: main_secret
```

---

## API Overview

### Auth Backend (`http://localhost:4001`)

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |

### Main Backend (`http://localhost:8000`)

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/docs` | Swagger UI |
| GET | `/redoc` | ReDoc documentation |

---

## Tech Stack

**Frontend**
- [React 18](https://react.dev/) — UI library
- [Vite 5](https://vitejs.dev/) — build tool and dev server
- [TypeScript](https://www.typescriptlang.org/) — static typing
- [TanStack Query v5](https://tanstack.com/query/latest) — server state management and caching

**Auth Backend**
- [Express 4](https://expressjs.com/) — HTTP framework
- [TypeScript](https://www.typescriptlang.org/) — static typing
- [ts-node](https://typestrong.org/ts-node/) — run TypeScript directly
- [Nodemon](https://nodemon.io/) — file watching and auto-restart
- [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) — JWT signing and verification
- [bcryptjs](https://github.com/dcodeIO/bcrypt.js) — password hashing

**Main Backend**
- [FastAPI](https://fastapi.tiangolo.com/) — async Python web framework
- [Uvicorn](https://www.uvicorn.org/) — ASGI server with hot reload
- [SQLAlchemy 2 (async)](https://docs.sqlalchemy.org/en/20/) — ORM
- [asyncpg](https://github.com/MagicStack/asyncpg) — async PostgreSQL driver
- [Alembic](https://alembic.sqlalchemy.org/) — database migrations
- [Pydantic v2](https://docs.pydantic.dev/) — data validation
- [python-jose](https://github.com/mpdavis/python-jose) — JWT verification

**Infrastructure**
- [PostgreSQL 16](https://www.postgresql.org/) — relational database (two isolated instances)
- [Docker Compose](https://docs.docker.com/compose/) — multi-service orchestration
