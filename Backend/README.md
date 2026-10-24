# Boardly Backend

## 1. Overview

The Boardly backend will handle the server-side logic of the Boardly platform. It will connect the frontend to the database and provide secure access to application features and private services.

Boardly is a boarding-house management and discovery platform designed primarily for boarding-house owners, with features that help renters find suitable accommodation.

## 2. Responsibilities

The backend is planned to handle:

- **Authentication and authorization:** Manage user identity and control access to protected features.
- **Property and room management:** Store and manage boarding-house listings, rooms, and availability.
- **Tenant management:** Manage tenant records and relevant rental information.
- **Rent and payment tracking:** Record rent payments and their verification status.
- **Financial management:** Manage income, expenses, and profit calculations.
- **API services:** Allow the frontend to communicate with the backend.
- **AI integration:** Connect to a local Ollama model for approved AI-assisted features.

## 3. Backend Technology Stack

| Component | Planned technology | Status |
|---|---|---|
| Backend language | Python | Selected |
| Backend framework | FastAPI | Implemented |
| Database | PostgreSQL | Selected; schema/migration tested locally |
| ORM | SQLAlchemy | Implemented |
| Migrations | Alembic | Implemented |
| Local AI | Ollama | Not connected |
| Frontend | React, TypeScript, Vite | Existing |
| Email verification | To be determined | Deferred |

The approved PostgreSQL schema, additive authentication and tenant-lifecycle migrations, owner registration/login, server-side sessions, CSRF protection, shared login throttling, and owner-scoped property/room/tenant/assignment persistence are implemented and tested on a disposable local PostgreSQL database. Financial APIs, production database configuration, deployment configuration, and password recovery remain unimplemented.

## 4. Architecture

The planned architecture is:

1. The frontend sends requests to the backend API.
2. The backend validates requests and checks permissions.
3. The backend applies business rules and accesses the database when needed.
4. The backend returns an appropriate response to the frontend.
5. For approved AI features, the backend communicates with the local Ollama service.

Private database credentials and other secrets must remain on the backend side.

## 5. Security Rules

- Never store private credentials in frontend code.
- Never commit real `.env` files or secrets to Git.
- Validate input on the backend, even when the frontend already validates it.
- Check authorization before accessing or modifying protected data.
- Use parameterized database queries or safe database abstractions.
- Keep financial calculations in backend application logic, not in AI-generated answers.
- Never let the AI invent payments, financial records, or room availability.
- Do not treat a payment as verified based only on a frontend claim.
- Avoid exposing passwords, tokens, and other sensitive information in logs or error messages.

## 6. Development Status

**Current status: PostgreSQL-backed owner authentication, protected property/room/tenant/assignment APIs, and shared login throttling implemented; financial workflows remain pending.**

- [x] Frontend project exists.
- [x] FastAPI application with PostgreSQL-backed property/room endpoints.
- [x] Python backend environment setup.
- [ ] Production PostgreSQL configuration.
- [x] SQLAlchemy database models and initial Alembic migration (verified on a disposable local PostgreSQL test database).
- [x] Local PostgreSQL persistence for authenticated property/room workflows.
- [ ] Production database configuration.
- [x] Persistent owner property, room, tenant, and room-assignment workflows.
- [x] Email/password owner registration and login with Argon2id hashes.
- [x] Database-backed cookie sessions, session-derived owner identity, CSRF checks, and shared login throttling.
- [x] Frontend authentication and authenticated property/room setup integration.
- [x] Tenant and room-assignment APIs with privacy acknowledgment and lifecycle metadata.
- [x] Owner-scoped tenant audit history.
- [ ] Rent, income, expense, and financial audit workflows.
- [ ] Ollama integration.
- [x] PostgreSQL schema tests.
- [x] Authentication/authorization tests for the implemented workflows.
- [ ] Production configuration, recovery, broader security review, and deployment checks.

## 7. Local runtime configuration

The backend does not read .env files. Set BOARDLY_ENV=development explicitly for localhost HTTP, which enables the Vite default origins http://localhost:5173 and http://127.0.0.1:5173 and the separate non-secure development cookie name. If BOARDLY_ENV is omitted, the backend uses production-safe cookie settings and no CORS origins. Production origins and trusted proxy behavior are intentionally unset until deployment is approved.

Login throttling requires BOARDLY_RATE_LIMIT_HMAC_KEY to contain at least 32 bytes. It is used only to derive keyed digests for normalized email and source-address limiter keys; configure it through the process environment or an approved secret manager, never source control or the frontend. The source limiter uses the direct client address and does not trust forwarded headers. A reverse-proxy deployment needs an explicit trusted-proxy design before source limits can identify individual clients.

Expired or revoked session records can be removed with python -m app.maintenance cleanup-security-records. Expired login limiter rows are also removed during login checks and by the same maintenance command. Schedule the cleanup command operationally after deployment; scheduling and hosting details remain undecided.

Password recovery is intentionally unavailable until an email-delivery mechanism is approved. Authenticated password changes are implemented and revoke all active sessions.

## 8. Database commands

Run commands from `Backend/`. Database configuration is read from the process `DATABASE_URL` environment variable; the application does not load `.env` files. Do not put connection strings or credentials in source control or frontend configuration.

```powershell
$env:DATABASE_URL = "<local PostgreSQL connection URL>"
.\.venv\Scripts\alembic.exe upgrade head
```

Schema tests require `BOARDLY_TEST_DATABASE_URL` to point to a dedicated PostgreSQL database on localhost whose name contains `test`. The tests apply the migration and verify core schema constraints; they do not create production data.

```powershell
$env:BOARDLY_TEST_DATABASE_URL = "<dedicated localhost test database URL>"
.\.venv\Scripts\python.exe -m pytest -q tests\test_database_schema.py
```

## 9. Development Principles

Boardly will be developed incrementally. Each feature should be designed, implemented, tested, and documented before moving to the next major feature.

The project will prioritize security, data integrity, privacy, maintainability, and practical requirements appropriate to its current stage.

Features must be documented as implemented only after they have actually been built and verified.
