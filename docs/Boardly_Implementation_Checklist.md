# Boardly — Implementation Checklist

## Phase 1: Project Verification

- [x] Inspect the existing project structure.
- [x] Verify frontend imports and entry points.
- [x] Identify duplicate source files.
- [x] Verify the FastAPI entry point and imports.
- [x] Run the frontend production build.
- [x] Restore the local Python backend environment from the project requirements.
- [x] Run backend startup and health checks.
- [x] Document failures and proposed fixes.
- [x] Approve and complete the migration.
- [x] Re-run verification after migration.

## Phase 2: Architecture and MVP

- [x] Review the current architecture.
- [x] Confirm the flow: Frontend → FastAPI → PostgreSQL.
- [x] Define the MVP boundaries.
- [x] Approve the first feature: Owner Property and Room Creation.
- [x] Define each component's responsibilities.
- [x] Identify security, privacy, and configuration decisions.

## Phase 3: Database and API Design

- [x] Define the properties table.
- [x] Define the rooms table and its relationship to properties.
- [x] Specify fields, data types, constraints, and indexes.
- [x] Define ownership and authorization rules.
- [x] Design the property and room API endpoints.
- [x] Define request and response formats.
- [x] Define validation and error handling.
- [x] Prepare the testing plan.
- [x] Review and approve the database/API contract.
- [/] Design the PostgreSQL schema and auth model for the owner property and room flow.
  - Current status: design only, not implementation.
  - Scope: PostgreSQL tables, auth model, ownership rules, API contract, testing plan, and unresolved approval items.

## Phase 4: Implementation Approval

- [x] Confirm the project verification results.
- [x] Approve the architecture and feature scope.
- [x] Approve the database schema and API contract.
- [!] Resolve required security and privacy decisions.
  - Blocked: policy, auth, privacy, and configuration approvals remain required before implementation.
- [ ] Explicitly authorize implementation of this feature.

## Phase 5: First Feature Implementation

- [ ] Prepare the approved PostgreSQL configuration.
- [ ] Implement the approved database schema and migrations.
- [x] Implement the FastAPI endpoints for property and room creation.
- [x] Implement server-side validation and ownership checks for the demo owner scope.
- [x] Connect the frontend to the API.
- [x] Test successful property creation.
- [x] Test room creation and property relationships.
- [x] Test invalid inputs and unauthorized access semantics for the prototype API.
- [ ] Verify data persists in PostgreSQL.
- [x] Run frontend build and backend validation checks.
- [x] Remove latitude and longitude from the property schema and form flow for the approved MVP scope.
- [x] Restore the local Python backend environment from the project requirements.
- [x] Verify live FastAPI `/` and `/health` endpoints on the restored environment.
- [x] Review the property setup flow and remove the approved MVP inconsistencies.
- [x] Confirm property status options match the approved status model.
- [x] Prepare a handoff for the next AI assistant with the verified project state and remaining work.
- [x] Document verified results.

## Phase 6: Review and Next Feature

- [ ] Review the complete frontend-to-database flow.
- [ ] Record remaining bugs and limitations.
- [ ] Confirm the first feature meets its acceptance criteria.
- [ ] Approve the next feature before implementation.

## Security and Environment Protection

- [x] Never expose `.env` contents or secret values.
- [x] Keep credentials out of source code and documentation.
- [ ] Verify environment files are excluded from Git.
  - Not yet confirmed; the existing `.gitignore` does not explicitly list `.env` entries, so this remains unverified.
- [x] Require approval for sensitive security or privacy changes.
- [x] Never mark untested behavior as verified.
