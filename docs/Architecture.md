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

The confirmed technologies describe the frontend only. This document does not yet confirm a working backend, database, authentication service, or AI agent.


### Frontend
The React, TypeScript, and Vite application exists in the project root and provides the current user interface.

### Backend
A basic FastAPI application exists in the `Backend/` directory, with `/` and `/health` endpoints previously tested successfully.

These endpoints confirm basic API functionality only. They do not establish that the complete Boardly business logic, authentication, authorization, or database integration has been implemented.

### Database
PostgreSQL has not yet been configured for Boardly. Persistent backend data storage remains a planned implementation.

### AI Services
A production-connected AI service has not been confirmed. AI features remain subject to architecture planning and approval.

## 5. Planned Architecture

The following are planned areas, not confirmed implementations:

- **Frontend:** property discovery and owner-facing management interface.
- **Backend:** business rules, authentication, authorization, and API endpoints.
- **Database:** persistent property, room, tenant, payment, income, and expense records.
- **AI services:** assistant and recommendation features, subject to implementation planning.

### Deployment and Environment Boundaries

The development environment and production deployment are separate concerns.

The production hosting provider, domain, HTTPS configuration, environment-variable management, database hosting, backup strategy, monitoring, and deployment process have not yet been confirmed.

These decisions must be evaluated during architecture planning rather than assumed to be implemented.

## 6. Architecture Maintenance

Update this document whenever the actual project structure or system design changes. Clearly distinguish implemented components from planned components.

## 7. Data Flow and Mock Data

### Current Data Flow

Boardly currently uses frontend mock data rather than a backend API or database.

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
- Authentication and authorization have not been verified as implemented backend security controls.


### Future Data Flow

When a backend is implemented, the intended architecture is:

Frontend → Backend API → Database

The backend should validate requests, enforce user permissions, and apply business rules before saving or retrieving records. AI features should use approved backend tools and trusted application data when those features are implemented.

## 8. Architecture Decisions and Change Control

Record significant architecture decisions, including the problem, considered alternatives, selected approach, trade-offs, and approval status.

Do not replace existing technologies, introduce new infrastructure, or make significant changes to database design, authentication, privacy, or external integrations without following the approval requirements in `AGENTS.md`.

Keep this document synchronized with the actual implementation. Mark proposed decisions as Proposed and confirmed decisions as Approved or Implemented, as appropriate.