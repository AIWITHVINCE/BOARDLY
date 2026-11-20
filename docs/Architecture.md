# Boardly — Architecture

## 1. Purpose

This document describes the current structure of the Boardly project, its frontend technologies, and the planned separation between frontend, backend, database, and AI services.

## 2. Current Project Structure

Based on the current VS Code Explorer:

- `docs/` — project documentation.
- `public/` — public assets, including SVG icons.
- `src/` — frontend source files.
- `dist/` — generated frontend build output.
- `node_modules/` — installed JavaScript dependencies.
- `package.json` — project metadata, dependencies, and scripts.
- `index.html` — HTML entry document.

The frontend lives at the repository root in `src/`; the implemented FastAPI backend is in `Backend/`.

## 3. Frontend Architecture

### Technologies

- **React:** UI component library.
- **TypeScript:** typed programming language.
- **Vite:** development server and build tool.
- **React Leaflet and Leaflet:** interactive map functionality.
- **Oxlint:** code linting.

### Important Source Areas

- `src/app/App.tsx` — application shell, demo previews, and public listing integration.
- `src/features/auth/` — authentication API client and sign-in experience.
- `src/features/properties/`, `src/features/tenants/`, and `src/features/finances/` — authenticated owner workflows.
- `src/features/listings/` — public listing API client and map.
- `src/features/verification/` — owner document submission and reviewer interface.
- `src/styles/` — application styles.

## 4. Current System Boundaries

The React frontend and FastAPI backend are implemented. Email/password owner and renter registration, database-backed server-side sessions, CSRF protection, shared login throttling, authenticated property/room/tenant/assignment persistence, renter stay requests, owner-scoped request decisions, rent-charge/manual receipt/reversal APIs, income/expense APIs, cash-basis dashboard summaries, and owner-scoped authorization are implemented. The authenticated owner property, tenant, finance, dashboard, and renter request screens use APIs, and the frontend browser tests cover renter request submission, owner workspace navigation, and authenticated persistence across browser reload and backend restart. Backend tests pass against disposable local PostgreSQL. Public listing reads are available to connected renter discovery. Production hosting/database configuration, password recovery, renter messaging, automated retention, spam protection, and connected AI are not implemented. Verification UI/API exists and is locally database-tested; production operations remain outstanding.


### Frontend
The React, TypeScript, and Vite application exists in the project root and provides the current user interface.

### Backend
A FastAPI application exists in `Backend/`, with `/`, `/health`, `/api/v1/auth/*`, and protected property/room/tenant/assignment endpoints. Authentication and owner APIs use PostgreSQL when `DATABASE_URL` is configured.

Local PostgreSQL tests cover authentication, persisted session expiry/revocation, CSRF, shared login limits, cross-owner isolation, tenant lifecycle, assignments, and privacy-sensitive logging. This does not establish production readiness or complete Boardly business logic.

### Database
PostgreSQL is the selected relational database. SQLAlchemy models and Alembic revisions define 20 application tables. The confirmed local development database and dedicated local test database are both at revision `ea73c4d2b961`; Alembic reports no schema drift. That revision widens `login_attempts.key_type` to 32 characters so registration limiter keys fit. Authentication and owner property/room/tenant/assignment/rent/income/expense API access are database-backed. Financial summary API calculations are server-side; the sample dashboard and renter experiences still use mock state. No production database is configured or connected.

### AI Services
A production-connected AI service has not been implemented. AI features remain subject to architecture planning and approval.

## 5. Planned Architecture

Current implementation and remaining areas:

- **Frontend:** authenticated owner property, tenant, finance, and dashboard workflows use APIs. The connected owner dashboard loads owner-scoped summaries, selected-property room occupancy, property records, and receipt-level recent rent activity. Public renter listing browsing is connected in configured connected mode. The seeded owner preview and renter request/message actions remain demo/mock or unavailable.
- **Backend:** implemented email/password auth, database sessions, CSRF, shared login throttling, owner-scoped property/room/tenant/assignment APIs, rent charges/manual receipts/reversals, income/expenses, audit events, cash-basis summaries, verification workflow APIs, and public listing reads. The backend suite is validated against disposable local PostgreSQL; production deployment remains unverified.
- **Database:** PostgreSQL models and migrations cover property, room, tenant, session, assignment, rent, income, expense, audit, login-limit, invitation, and verification records. Core owner workflows were tested against disposable local PostgreSQL; there is no production database.
- **AI services:** not implemented; assistant and recommendation features remain planned and approval-gated.

### Deployment and Environment Boundaries

The development environment and production deployment are separate concerns.

The production hosting provider, domain, HTTPS configuration, environment-variable management, database hosting, backup strategy, monitoring, and deployment process have not been implemented. A preview architecture has been documented as a proposal, not deployed.

These decisions must be evaluated during architecture planning rather than assumed to be implemented.

## 6. Architecture Maintenance

Update this document whenever the actual project structure or system design changes. Clearly distinguish implemented components from planned components.

## 7. Data Flow and Mock Data

### Current Data Flow

The authenticated owner workspace and authenticated renter request screen use the shared session-cookie/CSRF client to access backend APIs. The connected owner dashboard reads the authenticated summary endpoint with an optional owner-owned property filter, property/room records, and a receipt-level recent-payments endpoint. Connected public listing discovery reads public listing data from the backend. The seeded owner dashboard preview remains in-memory mock state, and renter messaging is not connected. The stay-request migration and owner/renter authorization are validated against disposable local PostgreSQL; production database operations remain pending.

1. Initial sample records are defined in `App.tsx`, including tenants, rooms, expenses, property location, and example listings.
2. `loadDashboardData()` combines the initial data into the dashboard state.
3. React's `useState` manages dashboard data and other interactive UI state.
4. `saveDashboardData()` updates the in-memory dashboard state.
5. React re-renders the interface when state changes.

### Current Limitations

- Dashboard records are sample data, not verified real-world records.
- Changes are held in frontend memory and are not saved to a database.
- Leaving the preview can reset changes to the initial sample data.
- The AI assistant preview uses predefined conditional responses rather than a connected LLM.
- Demo payment actions only update frontend state; they do not transfer money or verify real payments.
- Financial entries created through the separate prototype preview remain in mock frontend state. The authenticated owner finance workspace is connected to the persistence APIs; its end-to-end browser behavior has not yet been verified.


### Intended Data Flow

React frontend → FastAPI backend → PostgreSQL

The backend validates requests, enforces permissions, and applies business rules before saving or retrieving records. Any future AI feature must use approved backend tools and authorized data.

## 8. Architecture Decisions and Change Control

Record significant architecture decisions, including the problem, considered alternatives, selected approach, trade-offs, and approval status.

Do not replace existing technologies, introduce new infrastructure, or make significant changes to database design, authentication, privacy, or external integrations without following the approval requirements in `AGENTS.md`.

Keep this document synchronized with the actual implementation. Mark proposed decisions as Proposed and confirmed decisions as Approved or Implemented, as appropriate.
