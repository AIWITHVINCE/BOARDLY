# Boardly — Development Roadmap

## 1. Purpose

This roadmap organizes Boardly's development into phases. Each phase should be tested before moving to the next one.

## Phase 1: Understand and Stabilize the Frontend

**Status: In progress**

- [x] Create the React and TypeScript frontend.
- [x] Build the initial owner and renter interface.
- [x] Add sample dashboard data and demo interactions.
- [ ] Review the existing frontend files and components.
- [ ] Run `npm run build` and fix any errors.
- [ ] Identify which features work and which are only visual demonstrations.
- [ ] Document important components and current limitations.

**Completion goal:** The existing prototype builds successfully, and its implemented features and limitations are understood.

## Phase 2: Design the Backend

**Status: Planned**

- [ ] Choose a Python backend framework.
- [ ] Define the API structure.
- [ ] Identify the data entities and their relationships.
- [ ] Define request and response formats.
- [ ] Plan authentication and authorization.
- [ ] Define validation and error-handling rules.

**Completion goal:** The backend design is documented before implementation begins.

## Phase 3: Build the Python Backend

**Status: In progress — FastAPI demo foundation implemented**

- [x] Create the backend project structure.
- [x] Set up the Python environment and dependencies.
- [x] Implement the initial application and health-check endpoint.
- [x] Implement request validation and generic error handling for implemented endpoints.
- [x] Add automated tests for the initial PostgreSQL schema.
- [x] Add authentication, owner-scope, CSRF, login-limit, property/room, and schema API tests.
- [x] Document how to run the backend locally.

**Completion goal:** The backend runs locally and its initial API endpoints pass tests.

## Phase 4: Add the Database

**Status: Backend persistence implemented and tested for property, room, tenant, assignment, rent, income, and expense records. Financial frontend integration remains pending.**

- [x] Select PostgreSQL.
- [x] Approve the owner-first database schema.
- [x] Implement SQLAlchemy models, environment-driven database connection configuration, and initial Alembic migration.
- [x] Verify the migration and schema constraints on a disposable local PostgreSQL test database.
- [x] Add persistent property and room records through authenticated owner-scoped APIs.
- [x] Add owner-scoped tenant records with notice acknowledgment and lifecycle actions.
- [x] Add room-assignment start, transfer, and end operations.
- [x] Add rent-charge, manual receipt, and reversal APIs using the approved schema.
- [x] Add income and expense APIs with void-and-replacement history.
- [x] Test persistent record creation, retrieval, financial calculations, and owner isolation.

**Completion goal:** Boardly stores and retrieves approved owner records through owner-authorized APIs instead of relying on frontend mock data. Backend financial APIs and database persistence are locally verified; frontend financial screens still use prototype state.

## Phase 5: Implement Core Business Features

**Status: Backend workflows implemented and tested; frontend financial integration and end-to-end screens remain pending.**

- [x] Implement email/password owner registration and login with Argon2id.
- [x] Protect owner-specific property and room records with session-derived identity and CSRF.
- [x] Implement persistent property and room management.
- [x] Implement tenant management and privacy-sensitive lifecycle handling using synthetic data.
- [x] Implement rent-charge tracking, manual receipts, reversals, and payment balances.
- [x] Implement income and expense tracking with correction history.
- [x] Calculate cash-basis totals and outstanding/overdue balances using backend logic.
- [x] Add tests for financial calculations and permissions.

**Completion goal:** The core owner workflows operate through the backend and database.

## Phase 6: Connect the Frontend and Backend

**Status: Planned**

- [x] Connect authentication and property/room setup to the API.
- [ ] Replace remaining mock-data operations with API calls where approved.
- [ ] Add loading, success, empty, and error states.
- [ ] Handle API validation errors.
- [ ] Test owner and renter workflows end to end.
- [ ] Verify that users cannot access unauthorized records.
- [ ] Confirm that data persists after refreshing or signing out.

**Completion goal:** The frontend uses real backend data for implemented features.

## Phase 7: Prepare for Deployment

**Status: Planned**

- [ ] Verify the production frontend build.
- [ ] Configure production environment variables.
- [ ] Deploy the backend.
- [ ] Provision and secure the production database.
- [ ] Deploy the frontend.
- [ ] Configure HTTPS, CORS, and production routing.
- [ ] Test the deployed application.
- [ ] Configure logs, monitoring, and database backups.
- [ ] Document deployment and recovery procedures.

**Completion goal:** The production environment works securely and has been tested.

## Phase 8: Add AI Features

**Status: Planned — after core backend and data security**

- [ ] Select an AI model or provider.
- [ ] Design secure backend tools for retrieving authorized data.
- [ ] Implement the AI business assistant.
- [ ] Add AI-generated listing descriptions.
- [ ] Explore property recommendations.
- [ ] Prevent AI from inventing financial data or payment status.
- [ ] Evaluate responses for correctness, privacy, and reliability.

**Completion goal:** AI features use trusted application data and enforce the same access permissions as the rest of Boardly.

## Phase 9: Improve and Expand

**Status: Future**

- [ ] Explore automated payment verification through a supported integration.
- [ ] Improve analytics and reporting.
- [ ] Add additional owner and renter features based on user feedback.
- [ ] Improve performance, accessibility, and usability.
- [ ] Review security and operational costs regularly.

**Completion goal:** Improvements are guided by testing, feedback, and actual product needs.

## Development Rules

1. Inspect existing code before modifying it.
2. Build one feature at a time.
3. Do not mark a task complete until it has been tested.
4. Do not replace working functionality without understanding its dependencies.
5. Do not store secrets in source code or documentation.
6. Keep mock data separate from real production data.
7. Update documentation when architecture or implementation changes.
8. Do not implement AI before the relevant data, permissions, and backend tools are ready.
