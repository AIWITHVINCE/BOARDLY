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

The exact relationship between the `Backend/` and `Frontend/` folders needs further verification.

## 3. Frontend Architecture

### Technologies

- **React:** UI component library.
- **TypeScript:** typed programming language.
- **Vite:** development server and build tool.
- **React Leaflet and Leaflet:** interactive map functionality.
- **Oxlint:** code linting.

### Important Source Files

- `src/App.tsx` — likely the main application component; implementation needs inspection.
- `src/main.tsx` — likely the frontend entry point; implementation needs inspection.
- `src/App.css` — application styles.
- `src/index.css` — global styles.
- `src/AuthExperience.tsx` — authentication-related UI; implementation needs inspection.
- `src/PropertyMap.tsx` — property map-related UI; implementation needs inspection.
- `src/assets/` — frontend assets.

## 4. Current System Boundaries

The React frontend and FastAPI backend exist. Email/password owner registration, database-backed server-side sessions, CSRF protection, shared login throttling, authenticated property/room/tenant/assignment persistence, rent-charge/manual receipt/reversal APIs, income/expense APIs, cash-basis dashboard summaries, and owner-scoped authorization are implemented and locally tested. Production database access, production CORS origins, password recovery, connected financial frontend screens, and connected AI are not implemented.


### Frontend
The React, TypeScript, and Vite application exists in the project root and provides the current user interface.

### Backend
A FastAPI application exists in `Backend/`, with `/`, `/health`, `/api/v1/auth/*`, and protected property/room/tenant/assignment endpoints. Authentication and owner APIs use PostgreSQL when `DATABASE_URL` is configured.

Local PostgreSQL tests cover authentication, persisted session expiry/revocation, CSRF, shared login limits, cross-owner isolation, tenant lifecycle, assignments, and privacy-sensitive logging. This does not establish production readiness or complete Boardly business logic.

### Database
PostgreSQL is the selected relational database. SQLAlchemy models and additive Alembic revisions exist for the approved schema, session-bound CSRF digests, shared login-attempt counters, and tenant lifecycle metadata. Authentication and owner property/room/tenant/assignment/rent/income/expense API access are database-backed. Financial summary API calculations are server-side; the sample dashboard and renter experiences still use mock state. No production database is configured or connected.

### AI Services
A production-connected AI service has not been confirmed. AI features remain subject to architecture planning and approval.

## 5. Planned Architecture

The following are planned areas, not confirmed implementations:

- **Frontend:** property discovery and owner-facing management interface.
- **Backend:** implemented email/password auth, database sessions, CSRF, shared login throttling, owner-scoped property/room/tenant/assignment APIs, rent charges/manual receipts/reversals, income/expenses, owner-readable audit events, and cash-basis dashboard summaries.
- **Database:** PostgreSQL models/migrations include property, room, tenant, session, room assignment, rent, income, expense, audit, and login-limit tables. Property/room/auth/tenant/assignment persistence is locally tested; production connectivity remains planned.
- **AI services:** assistant and recommendation features, subject to implementation planning.

### Deployment and Environment Boundaries

The development environment and production deployment are separate concerns.

The production hosting provider, domain, HTTPS configuration, environment-variable management, database hosting, backup strategy, monitoring, and deployment process have not yet been confirmed.

These decisions must be evaluated during architecture planning rather than assumed to be implemented.

## 6. Architecture Maintenance

Update this document whenever the actual project structure or system design changes. Clearly distinguish implemented components from planned components.

## 7. Data Flow and Mock Data

### Current Data Flow

The seeded owner dashboard preview and renter discovery still use frontend mock data. The authenticated owner workspace uses backend APIs for persistent properties, rooms, tenants, room assignments, rent charges/receipts, income, expenses, audit history, and dashboard summary. Financial UI uses the shared session-cookie/CSRF API client. Browser-level end-to-end verification remains pending. Email/password authentication, database sessions, CSRF protection, login throttling, owner-scoped authorization, and persisted sliding idle-session refresh are implemented and locally tested.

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


### Future Data Flow

When a backend is implemented, the intended architecture is:

Frontend → Backend API → Database

The backend should validate requests, enforce user permissions, and apply business rules before saving or retrieving records. AI features should use approved backend tools and trusted application data when those features are implemented.

## 8. Architecture Decisions and Change Control

Record significant architecture decisions, including the problem, considered alternatives, selected approach, trade-offs, and approval status.

Do not replace existing technologies, introduce new infrastructure, or make significant changes to database design, authentication, privacy, or external integrations without following the approval requirements in `AGENTS.md`.

Keep this document synchronized with the actual implementation. Mark proposed decisions as Proposed and confirmed decisions as Approved or Implemented, as appropriate.
