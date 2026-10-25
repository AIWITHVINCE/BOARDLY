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
- [x] Specify the approved owner-first schema, including tenant and financial records.
- [x] Define ownership and authorization rules.
- [x] Design the property and room API endpoints.
- [x] Define request and response formats.
- [x] Define validation and error handling.
- [x] Prepare the testing plan.
- [x] Review and approve the initial property/room database/API contract (historical scope only).
- [x] Design the PostgreSQL schema and auth model for the owner-first MVP.
  - Earlier approval covered only the initial property/room design.
  - The consolidated owner-first scope adds tenant assignments, rent charges/receipts, income, expenses, dashboard summaries, and approved account/session decisions. The owner approved this design on 2026-10-24.

## Phase 4: Implementation Approval

- [x] Confirm the project verification results.
- [x] Approve the architecture and feature scope.
- [x] Approve the initial property/room database/API contract (historical scope only).
- [x] Confirm owner-first MVP as the current working product direction.
- [x] Confirm account decisions: email/password, self-service registration, no MVP email verification, server-side cookie sessions, seven-day idle timeout, 30-day maximum session lifetime, and CSRF protection.
- [x] Review/approve the revised schema, API contract, financial basis, and authorize the database foundation phase (2026-10-24).
- [x] Approve authentication implementation defaults and authorize session-based remediation (2026-10-24).
  - Approved implementation choices include Argon2id, 12–128 character passwords, seven-day idle/30-day absolute server-side sessions, SHA-256 token digests, host-only cookies, synchronizer CSRF, shared PostgreSQL login throttling, exact configured CORS, and sanitized operational logs.
  - PostgreSQL row-level security remains excluded from this phase and requires a separate production-readiness decision. Password recovery and production origins/proxy settings remain release blockers.
- [x] Verify protected GET requests persist sliding seven-day session expiry without exceeding the 30-day absolute lifetime (26 backend tests passed on disposable local PostgreSQL, 2026-10-24).
- [x] Implement tenant privacy acknowledgment, owner-scoped tenant lifecycle APIs, and room-assignment start/transfer/end using an additive migration.
- [x] Verify tenant validation/reuse, cross-owner isolation, assignment conflicts/transfers, identifier anonymization, historical financial links, audit scoping, and PII-free logs (31 backend tests passed; Alembic drift check clear, 2026-10-24).
- [ ] Finalize Boardly's tenant privacy notice and retention schedule before collecting real tenant data; no fixed period is assumed.

## Phase 5: First Feature Implementation

- [x] Add PostgreSQL database connectivity configuration that reads `DATABASE_URL` from the process environment only; no `.env` file is loaded.
- [x] Implement SQLAlchemy models and the initial Alembic migration for the approved schema.
- [x] Implement PostgreSQL-backed property and room endpoints.
- [x] Implement server-side validation and authenticated session-derived owner scope.
- [x] Connect the frontend to the API.
- [x] Test successful property creation.
- [x] Test room creation and property relationships.
- [x] Test invalid inputs and unauthorized access semantics for the prototype API.
- [x] Verify owner property/room API data persists in PostgreSQL on a disposable local test database.
  - The schema and authenticated property/room APIs were verified against a disposable local PostgreSQL test database; production database configuration is not implemented.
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

### MVP Validation and Feature Classification — 2026-10-23

- [x] Read the project guidance, implementation checklist, progress log, and relevant architecture/requirements documents.
- [x] Trace property and room data through the setup component, dashboard, and renter listing screens.
- [x] Classify the relevant owner and renter features without removing existing user-facing functionality.
- [x] Show FastAPI validation details and distinguish property-list loading, failure, and empty states.
- [x] Run `npm run build` and `npm run lint` after the cleanup.
- [x] Verify authenticated property/room API behavior in integration tests on the disposable local PostgreSQL database.
  - Owner A/B read/write isolation and spoofed `X-Owner-Id` behavior are covered by the authentication suite.
- [x] Revise and approve the owner-first MVP implementation design, including persistence, authentication, owner/property verification, tenant/rent/financial records, API contracts, frontend data flow, and acceptance tests.
- [x] Implement and connect the authenticated property/room setup flow to persistent API records.
  - Tenant and room-assignment APIs are implemented and tested. Rent-charge and manual receipt/reversal APIs are implemented and tested. The authenticated owner UI now sends only the rent-charge contract fields in the JSON body; the route assignment ID stays in the URL. The browser test verifies successful creation and duplicate-period conflict handling.
- [x] Implement owner-scoped monthly rent charges with explicit due dates, exact decimal amounts, duplicate prevention, balances, overdue calculation, void reasons, and linked replacements.
- [x] Implement owner-recorded manual receipts and append-only full/partial reversals with transaction-safe balance enforcement.
- [x] Verify charge, receipt, and reversal cross-owner isolation and concurrent overpayment rejection against disposable local PostgreSQL.
- [x] Verify initial schema migration remains unchanged and Alembic reports no model/migration drift.
- [x] Implement owner-scoped non-rent income and expense records with append-only void-and-replacement links.
- [x] Implement deterministic owner-scoped cash-basis dashboard summaries and owner-readable audit-event listing.
- [x] Test financial calculations, voided-record exclusion, replacement links, and cross-owner access restrictions.
- [x] Run `npm.cmd run build` using the repository's safe Vite build wrapper and `npm.cmd run lint`; both passed. No project `.env` files or inherited `VITE_*` variables were read. The production bundle emits a 520.71 kB main-chunk advisory.
- [x] Run the complete backend test suite against an isolated disposable localhost PostgreSQL database (37 passed) and confirm Alembic model/migration consistency (`No new upgrade operations detected`; current revision is `d812c7a4e3f1`, head).
- [x] Add pinned Playwright/Chromium E2E tooling and exercise the supported owner workflows with synthetic data. Registration/login/logout, property/room creation, tenant/assignment, partial receipt, income/expense, dashboard/audit, CSRF, API failure/retry, cross-owner isolation, refresh persistence, backend restart persistence, and session expiry passed.
- [x] Complete the rent-charge UI workflow end to end. Playwright creates a charge through the browser UI (201; exact JSON fields verified), displays the backend balance, records a partial receipt and shows the reduced balance, and displays backend dashboard totals. A duplicate month submission returns 409 and the backend conflict message is visible in the UI. No direct API setup is used for charge creation.
- [x] Implement and verify authenticated property and room updates through owner-scoped PATCH APIs and the owner UI. Playwright covered field validation, persisted property and room edits, cross-owner update denial, and assignment-derived room occupancy.
- [ ] Keep public renter discovery, maps, messaging, automated payments, subscriptions, and advanced AI deferred; preserve useful existing UI unless removal is separately approved.

| Feature | Classification | Verified status and notes |
|---|---|---|
| Owner property and room setup | IMPLEMENTED / TESTED | Authenticated property/room create and PATCH APIs use PostgreSQL, session-derived owner scope, CSRF on writes, and persistent normalized property/room amenities. The recorded Playwright run verifies property and room edits persist across refresh and backend restart, validation errors display, cross-owner updates return 404, and active assignments keep rooms displayed as occupied. The current amenity browser rerun is BLOCKED by interrupted Docker access and is not counted as a new pass. |
| Owner dashboard, rooms, rent, expenses, and financial summaries | PARTIALLY IMPLEMENTED | Browser verification covers persistent owner-scoped property/room create and update, tenant assignment, UI rent-charge creation, partial receipt, income/expense, dashboard/audit, cross-owner isolation, refresh, and backend restart. Rent-charge assignment ID is sent in the URL with only period/due date/amount in JSON. The separate seeded dashboard and renter previews remain mock-only. |
| Renter map, listing search, filters, and room requests | KEEP | Useful prototype discovery flow; listings and interactions use sample data and local frontend state, not current API records. |
| Messages, notifications, and profile/settings screens | KEEP | Existing user-facing prototype screens; this pass found no basis to remove them. Their state is not confirmed as persistent/backend-connected. |
| Authentication and owner authorization | IMPLEMENTED / TESTED | Owner registration/login, cookie sessions, CSRF, shared login throttling, and server-derived owner scope pass local PostgreSQL tests. Password recovery and production configuration remain release blockers. |
| Owner identity and property authorization verification | DEFERRED VERIFICATION WORKFLOW | Longer-term design requirement. Owners may manage private properties before verification. Document collection, uploads, reviewer permissions, storage, retention, and badges remain deferred pending decisions and safeguards. |
| AI assistant, live payments, automated payment verification, and advanced reporting | DEFER | Current assistant and payment interactions are demos; connected providers and production financial workflows are not implemented. |
| Feature removals | REMOVE: none proposed | No clearly unnecessary or safely removable user-facing feature was established by this review. No feature was deleted. |

**Data-flow finding:** The authenticated workspace calls persistent owner-scoped property/room create/update, tenant/assignment, and financial APIs. The sample owner dashboard and renter discovery experience remain seeded/local mock state; mock preview routes do not call protected APIs. The browser journey confirmed the financial workspace reports API failures without mock-data fallback. Amenity values in the mock prototype are not saved by the authenticated workspace; persistent amenity support requires an approved data contract and additive migration. Renter discovery remains deferred.

### Approved Owner-First MVP Design — 2026-10-24

#### Confirmed direction and approved authentication decisions

- Owner-first scope: persistent property and room management, room availability, minimal tenant assignment, manual rent tracking including partial receipts, expense recording, and an accurate owner dashboard.
- Multiple properties per owner are supported. Tenant information is minimized; do not collect unnecessary personal data.
- Approved account decisions: email/password, self-service owner registration, no email-verification requirement for MVP, server-side cookie-based sessions, seven-day idle timeout, 30-day maximum session lifetime, and CSRF protection. These decisions are confirmed and are not reopened by this design revision.
- Keep latitude/longitude excluded. Defer public renter discovery, maps, messaging, automated payment processing, subscriptions, and advanced AI until the core owner workflow is reliable. Preserve existing useful frontend screens.
- Financial basis: cash-recording basis. Count rent receipts on their received date, non-rent income on its received date, and expenses on their paid date. Display rent charges due separately from cash received. Net cash result = rent receipts + other income received − expenses paid. Never count receipts again as generic income.

#### Approved relational schema (initial schema and migration implemented)

Preserve the agreed core table names:

| Table | Proposed responsibility and relationships |
|---|---|
| `users` | UUID primary key; unique normalized email, password hash, account state and timezone-aware created/updated timestamps. |
| `owners` | UUID primary key; unique FK to `users`; minimal owner profile fields and timestamps. One owner may manage many properties. |
| `properties` | UUID primary key; FK to `owners`; name, address, description, status (`draft`, `active`, `inactive`, `archived`) and timestamps. Coordinates remain excluded. Public visibility is separate and not enabled in this MVP. |
| `rooms` | UUID primary key; FK to `properties`; name/identifier, approved type (`single`, `shared`, `private-bath`, `studio`), `NUMERIC(12,2)` monthly rent, stored `availability_status` (`available`, `reserved`, `maintenance`) and timestamps. Positive rent and property-scoped room-name uniqueness. `occupied` is derived from an active assignment, never stored here. |
| `sessions` | UUID primary key; FK to `users`; unique hash of opaque random token, creation/last-activity/idle-expiry/absolute-expiry/revocation timestamps. Enforce the approved seven-day idle and 30-day maximum lifetimes. |

Additional MVP tables:

| Table | Why it is needed |
|---|---|
| `tenants` | UUID primary key; FK to `owners`; required `full_name`, optional `phone_number`, and timestamps. No tenant login, username, ID, or document field in the MVP. Names are not unique; the same tenant row may be reused across properties of that owner. |
| `room_assignments` | UUID primary key; FKs to `rooms` and `tenants`; start/end dates, agreed `NUMERIC(12,2)` rent, assignment state and timestamps. Preserves history, supports one active assignment per room, and must enforce that tenant and room belong to the same owner. |
| `rent_charges` | UUID primary key; FK to `room_assignments`; required `period` stored as `CHAR(7)` in `YYYY-MM` form with a check for a valid month; required owner-supplied `due_date`, positive `NUMERIC(12,2)` amount, state (`open`/`void`), optional void reason/timestamp and predecessor/replacement self-references, creator and timestamps. A partial unique constraint permits only one non-void charge per assignment/month while preserving voided history. The API never infers the due date. |
| `rent_receipts` | UUID primary key; FK to `rent_charges`; positive `NUMERIC(12,2)` amount, received date/time, recording user FK and explicit `manual` source. Separate rows permit partial receipts. Immutable after creation; not proof of electronic payment. |
| `rent_receipt_reversals` | UUID primary key; FK to `rent_receipts`; positive reversal amount, reason, reversal date/time and recording user FK. Append-only; reversal totals cannot exceed the receipt amount. Supports financial corrections without deleting or editing the original receipt. |
| `income_entries` | UUID primary key; FK to `properties`; positive `NUMERIC(12,2)` amount, received date, category/description, recording user FK, optional void metadata and replacement-entry self-reference, timestamps. Non-rent income only; correction voids the original and creates a linked corrected entry. |
| `expenses` | UUID primary key; FK to `properties`; positive `NUMERIC(12,2)` paid amount, paid date, category/description, recording user FK, optional void metadata and replacement-entry self-reference, timestamps. Cash-basis totals include non-void entries; correction voids the original and creates a linked replacement. |
| `audit_events` | Append-only owner-scoped event metadata for consequential property and financial changes, including charge voids/replacements, receipt reversals, and income/expense corrections; owner FK, actor FK, action, entity reference, timestamp, reason, and minimal change references. Owners may read events for their own records. Broader administrative access is limited to explicitly authorized personnel; no general admin dashboard in the MVP. Verification events are future-only. Do not store credentials, documents, tenant names/phone numbers, or unnecessary personal information. |

Future verification tables, explicitly outside the MVP implementation until separately approved:

- `owner_verification_cases` — owner identity review, separate from account authentication.
- `property_verification_cases` — property-specific authority to manage/list, separate from identity review.
- Evidence metadata/private-storage references and restricted reviewer/audit records only after evidence types, reviewer permissions, storage, retention, deletion, and privacy/legal safeguards are approved. Do not collect or upload documents now.

When verification is later approved, the workflow must distinguish: (1) account authentication, (2) optional owner identity review, and (3) authorization to manage/list each property. Owners may use private management features before either review. Verification decisions are made only by designated reviewers, with recorded decision/review timestamps. No “Verified Owner” badge is awarded until the applicable owner identity and property-authority evidence has been reviewed and approved. Public discovery is deferred; when separately launched, only deliberately published properties with approved required verification may appear publicly, and the displayed status must match the actual decision. Evidence requirements must vary by relevant owner/property circumstances and be assessed against applicable Philippine and local requirements with qualified advice. No documents may be collected until evidence necessity, reviewer permissions, private storage, access logging, retention, deletion, and appeal/re-review rules are approved.

Common schema recommendations: UUID primary/foreign keys; `TIMESTAMPTZ` for event/session timestamps; `DATE` for due dates and paid/received dates; `CHAR(7)` plus a valid-month check for the `YYYY-MM` rental period; PHP amounts stored as exact `NUMERIC(12,2)`, never binary floating point; database constraints for required nonblank tenant names, valid optional phone values, positive amounts, and foreign-key ownership consistency. Index normalized user email uniquely; tenant owner/name lookup (not unique); phone only if needed for owner-scoped search; owner/property foreign keys; assignment date/state; rent assignment/period and due date/state; and audit owner/entity/time lookups. Partial unique indexes or equivalent transactional constraints permit only one active room assignment and one non-void charge per assignment/month, while retaining voided charge history.

#### Relationships and ownership rules

- `users` 1—1 `owners`; `owners` 1—many `properties`; `properties` 1—many `rooms`.
- `owners` 1—many `tenants`; tenant rows may be reused across properties of the same owner and tenant names are not unique. Rooms and tenants have historical `room_assignments`; each room may have at most one active assignment. Enforce that the assigned tenant and room are owned under the same owner.
- `room_assignments` 1—many `rent_charges`; each charge 1—many `rent_receipts`.
- `properties` 1—many `income_entries` and `expenses`.
- Each `audit_events` row belongs to one owner and references the actor and affected record; a property/financial event is visible only within that owner scope. Administrative access beyond the owner is not a general MVP capability.
- Derive owner identity from the authenticated session, never a client-supplied owner ID. Scope every protected query and mutation by owner. Enforce foreign-key consistency and transactional business rules.
- Proposed anti-enumeration behavior: return the same not-found response for missing and non-owned resources. Reviewer-only actions use a distinct least-privileged platform role.
- Occupancy source of truth is decided: the database stores only `rooms.availability_status` (`available`, `reserved`, `maintenance`). The API returns both `availability_status` and effective `status`; effective `status` is `occupied` whenever an active assignment exists, otherwise it equals `availability_status`. Clients display effective `status`; room updates may set only `availability_status`, never `occupied`. Creating an assignment requires a non-maintenance, unoccupied room. Ending an assignment leaves the stored availability state unchanged; the owner can then change it. The response must immediately report the derived effective status.

#### Proposed API contracts (`/api/v1`; private endpoints require an authenticated session)

| Endpoint | Purpose |
|---|---|
| `POST /auth/register`, `POST /auth/login` | Self-service account creation and login; establish cookie session; no MVP email-verification gate. Never return passwords or session secrets in JSON. |
| `POST /auth/logout`, `GET /auth/me` | Revoke current session; return current authenticated owner/account status. |
| `GET/POST /properties`, `GET/PATCH /properties/{id}` | Owner-scoped property list/create/read/update. |
| `GET/POST /properties/{id}/rooms`, `GET/PATCH /rooms/{id}` | Owner-scoped room list/create/read/update including status/rent/type; validate assignment conflicts. |
| `GET/POST /tenants`, `GET/PATCH /tenants/{id}` | List/create/read/update owner-scoped tenant records with required `full_name` and optional `phone_number`; no tenant account. Same tenant may be reused across that owner's properties. |
| `POST /rooms/{id}/assignments`, `GET /assignments`, `PATCH /assignments/{id}` | Start/list/transfer/end an assignment transactionally; prevent concurrent active occupancy. |
| `GET/POST /assignments/{id}/rent-charges` | List/create monthly charges for an explicit `YYYY-MM` period, with a required owner-supplied ISO `due_date`; no automatic recurring generation or inferred due-day. Conflict if a non-void charge already exists for that assignment/month. |
| `POST /rent-charges/{id}/void` | Void an incorrect charge with a required reason; if any receipt remains applied, first reverse it through the receipt reversal workflow. Create a corrected charge linked to the voided charge for the same month. |
| `GET/POST /rent-charges/{id}/receipts` | List/record manual partial or full receipts; validate remaining balance atomically and reject overpayment. |
| `POST /rent-receipts/{id}/reversals` | Append a full or partial reversal with required reason. Enforce that cumulative reversals never exceed the receipt amount. Corrected cash records are new receipts; never edit/delete original receipts. |
| `GET/POST /properties/{id}/income` | List/create non-rent income received. Corrections void the original with reason and create a linked replacement; record both in audit history. |
| `GET/POST /properties/{id}/expenses` | List/create paid expense records. Corrections void the original with reason and create a linked replacement; record both in audit history. |
| `POST /income/{id}/void`, `POST /expenses/{id}/void` | Void an incorrect entry with a required reason; create a corrected replacement through the corresponding create endpoint, linked to the voided entry. |
| `GET /audit-events?entity_type=...&entity_id=...` | List audit events only for records owned by the authenticated owner; filter/paginate results. No general administrative dashboard or broad audit access. |
| `GET /dashboard/summary?from=YYYY-MM-DD&to=YYYY-MM-DD` | Owner-scoped room/occupancy, charges due, rent received, outstanding/overdue, other income, paid expenses, net cash result, period and basis. |

Verification APIs are deferred. If approved later, owner case status/submission and separately authorized reviewer queue/decision endpoints must not expose evidence to ordinary owners or public responses.

Financial history is append-only for consequential changes. A mistaken rent charge is voided with a reason and replaced by a new charge linked to the voided row; a partial unique constraint permits only one non-void charge for that assignment/month while retaining voided history. Each charge's `due_date` is required and explicitly supplied by the owner; it is validated as a real calendar date and stored without deriving a day from the period. No due date is inferred or forced to the first of the month, or constrained to match the rental-period month; the date reflects the owner/tenant rental agreement. A charge is overdue as of a date only when its due date is earlier than that date and its net unpaid balance is positive; outstanding balance includes unpaid amounts on non-void charges whether or not they are overdue. A receipt is never edited/deleted: append a full/partial reversal with reason and actor, then record any corrected receipt as a new row. Reversal creation and balance validation occur in one transaction with the charge locked to prevent concurrent over-reversal or overpayment. A charge cannot be voided while net receipts remain applied; reverse the applied receipts first. Incorrect income/expense entries are voided (not deleted), and corrected entries link to their predecessor. Each consequential event writes an owner-scoped audit event with actor, time, action, reason, and record reference. Owners may inspect their own events; other administrative access requires an explicitly authorized role and is not part of a general MVP admin dashboard. Audit and application logs exclude passwords, session/cookie/CSRF tokens, secrets, document contents, tenant names and phone numbers, and unnecessary request payloads. Only authorized owner actions can correct that owner's data.

Proposed payload/response conventions: reject client-supplied owner IDs; derive ownership from the session. Property create/update accepts name, address fields, description and allowed property status. Room create/update accepts name, approved type, monthly rent and `availability_status` only. Room responses include `availability_status` and effective `status` (`occupied` if assigned, else the stored availability state). Tenant create/update accepts required `full_name` and nullable/omittable `phone_number`; trim surrounding whitespace, reject a blank name after trimming, reject control characters, and cap name length at 200 characters. Do not impose uniqueness on names. If supplied, phone must be a valid international number with an explicit country calling code, normalized to E.164 (maximum 15 digits); do not guess a country code or require a phone number. Tenant responses are private owner-scoped data and are never included in public listing payloads. Assignment accepts tenant/room IDs, start date and agreed rent; charge accepts monthly `period` as `YYYY-MM`, owner-supplied valid ISO `due_date`, and amount; receipt accepts amount and received date; reversal accepts amount and required reason; income accepts amount, received date, category/description; expense accepts amount, paid date, category/description. Responses include generated IDs, timestamps, current state and linked resource IDs where relevant. Serialize monetary amounts as exact two-decimal strings (for example `"1250.00"`), not JavaScript-unsafe floating-point values. The summary labels its basis and period; charges due are identified by supplied due date, cash receipts/income by received date, and expenses by paid date. Outstanding is the unpaid balance on non-void charges as of the requested period end; overdue is the positive unpaid balance for charges whose due date is before the as-of date. Net rent received equals receipts dated in range minus reversals dated in range. Voided entries are excluded from applicable totals.

#### Error handling and security implementation review

- `401` missing/invalid/expired session; `403` authenticated user lacks a platform role (for example reviewer-only action); `404` missing or non-owned resource; `409` duplicate period charge, room-name conflict, active assignment conflict, or receipt conflict; `422` input/business validation failure; generic `500` for server/database failure.
- Return stable, field-safe errors. Never expose SQL, stack traces, secrets, session tokens, or another owner's record existence. Failed writes must not return success.
- Approved session decisions remain fixed. Before implementation, security review the details: password hash algorithm/configuration and password policy; login throttling/account recovery; cookie `Secure`/`HttpOnly`/`SameSite` attributes and deployment proxy/HTTPS assumptions; session rotation, revocation and cleanup; CSRF token mechanism; exact CORS origins; safe logging and generic auth errors. State-changing requests require CSRF protection. HTTPS is required in production.

#### Frontend source of truth

- Use a shared typed API/data layer for owner properties, rooms, tenants, assignments, charges/receipts, income, expenses, owner-readable audit history and dashboard summary. Mutations update/invalidate the same shared records; do not maintain a parallel mock copy in operational owner screens.
- Replace hard-coded totals and seeded data in owner screens only as each API-backed workflow is accepted. Preserve other useful UI in a clearly separated preview/deferred experience.
- Verified current state: property setup calls the demo API; main dashboard, room, tenant, expense and payment screens use seeded/local state; renter search/map/listings and interactions use sample/local state. No end-to-end owner workflow is persistent today.

#### Acceptance tests (required before claiming the workflow works)

1. Create/read/update multiple properties and rooms for one owner; confirm values survive refresh and backend restart.
2. Update room rent/type/availability; verify dashboard, rooms and vacancy UI agree after reload.
3. Assign a tenant; verify effective room `status` becomes `occupied` while stored `availability_status` is unchanged; end/transfer assignment and verify effective status and history. Reject a second active assignment for the same room and any cross-owner assignment.
4. Create tenant with a trimmed nonblank `full_name`; reject blank/overlong/control-character names. Accept omitted/null `phone_number`; accept and normalize valid explicit-country-code numbers; reject malformed numbers. Permit duplicate names for separate tenants, reuse one tenant across the same owner's properties, and prevent access/assignment from another owner.
5. Verify tenant names and phone numbers are absent from public listing responses and application/audit logs; verify another owner's requests cannot read or modify them.
6. Create monthly charge with `period` in valid `YYYY-MM` form and the exact owner-supplied valid `due_date`; reject invalid period/date and missing due date. Reject a duplicate non-void charge for the same assignment/period; void with reason and create a linked replacement; verify history persists and only the replacement contributes due balance.
7. Record multiple partial receipts; verify remaining balance and paid state; reject overpayment atomically, including concurrent receipt attempts.
8. Reverse all or part of a receipt with a reason; verify the original remains, reversal is separately recorded, balance is restored correctly, a corrected receipt can be added, and cumulative reversals cannot exceed the original receipt.
9. Correct income/expense by voiding with a reason and creating a linked replacement; verify the audit trail and that only non-void entries contribute.
10. With fixed date fixtures, assert charges due are grouped by supplied due date; unpaid charges become overdue only after that due date; outstanding remains distinct from overdue. Assert rent receipts net of reversals by event date, non-rent income, expenses paid, and net cash. Assert receipts are not double-counted as `income_entries`.
11. Verify owners can read audit events only for their own property/financial records; unauthorized users cannot list or access them. Any broader audit access is restricted to explicitly authorized personnel; no general admin dashboard exists.
12. With two owners, verify all property/room/tenant/assignment/financial list/read/create/update/correction operations are owner-isolated; guessed foreign IDs do not reveal resource existence.
13. Reject missing, invalid, idle-expired, maximum-age-expired, revoked and logged-out sessions; reject CSRF-invalid writes; verify seven-day idle and 30-day maximum bounds.
14. Verify loading, empty, validation, API/database failure states never appear as successful writes or real mock totals.
15. Later verification tests: private management allowed before verification; no document collection or badge before approval; reviewer-only evidence access; auditable decisions; approved retention/deletion behavior.

#### Proposed implementation order and approval-dependent decisions

1. Finalize the schema and API design, including tenant PII fields, owner-readable audit history, `YYYY-MM` periods, and explicitly supplied due dates.
2. Review the required security safeguards listed above without reopening the approved account/session decisions; include owner-scoped protection and privacy safeguards for tenant contact information and audit events.
3. After explicit approval, implement PostgreSQL connectivity and approved database migrations. No database connection or migration is part of this design task.
4. Implement authentication and owner-level authorization; test cross-owner isolation before storing real private records.
5. Implement persistent property and room management, including updates and derived occupancy.
6. Implement tenant records, room assignments, monthly rent charges, receipts, and reversals.
7. Implement income, expenses, owner-readable audit history, and accurate dashboard summaries.
8. Connect owner-facing screens to one reliable API-backed source of truth; keep other useful/deferred screens separate until approved for integration.
9. Run acceptance tests and verify the complete owner workflow, including persistence across refresh and backend restart.
10. Keep verification-document handling and marketplace features in separate, approval-gated phases. Do not implement document collection, reviewer tooling, badges, public discovery, maps, messaging, automated payments, subscriptions, or advanced AI in this MVP.

**Privacy note:** tenant `full_name` and optional phone number are private, owner-scoped personal information for legitimate property-management contact and identification only. Collect no tenant login or unnecessary identity/document data; do not expose these fields through public listings or to another owner. Apply data minimization, appropriate access controls, notice, retention/deletion decisions, and relevant Philippine Data Privacy Act/NPC requirements. This design is not a legal compliance determination; review actual processing and notices with qualified advice before real tenant data is collected.

**Tenant lifecycle decision — approved and implemented using synthetic data:** require the owner to acknowledge that the tenant privacy notice was communicated, without describing this as tenant consent. Do not encode a fixed retention duration. End assignments separately from profile removal; prevent removal while an assignment is active; retain assignment/financial history; allow archiving and, after a retention review, clear contact identifiers and replace the required display name with a neutral label. Do not collect real tenant data until the notice, retention schedule, lawful basis, and operational privacy contact are finalized.

**Lifecycle implementation authorization:** on 2026-10-24 the owner approved the privacy/lifecycle direction and authorized proceeding with synthetic development records. An additive migration may add `privacy_notice_acknowledged_at`, `archived_at`, and `anonymized_at`; do not change the initial migration. The notice text and retention schedule must still be finalized before real tenant data is collected.

**Survey evidence:** no raw results, respondent counts, or specific findings were found in the repository documentation or available conversation-history searches. Treat previously discussed findings as preliminary until the underlying material is supplied; do not generalize them to the Philippine market.

**Status:** The owner approved the consolidated design and authorized implementation on 2026-10-24. The initial PostgreSQL schema, additive auth/lifecycle/amenity migrations, authenticated APIs, financial APIs, audit, and cash-basis dashboard were verified against disposable local PostgreSQL test databases. Recorded browser evidence verifies registration/login, property/room and amenity edits, tenant assignment, charge creation, partial receipt, income/expense, dashboard/audit, CSRF, refresh/restart persistence, session expiry, and cross-owner isolation. The complete browser workflow remains FAILED as a launch acceptance result because receipt reversal was not browser-tested and the current amenity rerun is BLOCKED by Docker access. Production configuration remains pending. Notice wording and retention schedule must be finalized before collecting real tenant information.

## Current verification audit — 2026-10-24

### Goal 1: End-to-end MVP completion

| Check | Status | Evidence |
|---|---|---|
| Authenticated owner registration, login, logout, invalid login, session expiry | VERIFIED | Recorded Playwright run passed; backend authentication suite passed on disposable PostgreSQL. |
| Property/room creation and updates | VERIFIED | Recorded Playwright run passed field validation, owner-scoped PATCH, refresh, backend restart persistence, and cross-owner denial. |
| Persistent property/room amenities | PASS | Final Playwright run passed create/replace/clear, CSRF rejection, refresh, backend restart persistence, and cross-owner amenity checks through the browser UI. |
| Tenant creation, privacy-notice acknowledgment, assignment, occupancy | PASS | Playwright and backend tests used synthetic data and verified derived occupancy and owner isolation. |
| Rent-charge creation and duplicate-period rejection | PASS | Playwright created the charge through the UI, asserted HTTP 201 and exact JSON, then verified the UI-visible HTTP 409 conflict. |
| Manual receipt and outstanding-balance/dashboard summary | PASS | Playwright verified partial receipt and updated balances/dashboard values. |
| Receipt reversal through the browser and corrected totals | PASS | Playwright verified partial reversal, visible 409 over-reversal handling, full reversal, applied/reversed amounts, restored 8000.00 balance, and net cash reduction to 700.00. |
| Income/expense, audit, API error/retry, refresh and backend-restart persistence | PASS | Final Playwright run passed these checks against the same disposable PostgreSQL database. |
| Complete authenticated owner workflow acceptance | PASS | Final Playwright run passed the supported authenticated owner journey with amenities, receipts/reversals, summaries, persistence, CSRF, session, and cross-owner checks. |

### Goal 2: Production readiness

| Check | Status | Evidence |
|---|---|---|
| Password recovery/account recovery | FAILED | Source and UI explicitly state recovery is unavailable; no recovery token, email delivery, or reset endpoint exists. |
| Authentication, CSRF, owner authorization, throttling, sanitized logs | VERIFIED | Local disposable-PostgreSQL tests and source review verify these implemented controls; this is not a production certification. |
| Dependency vulnerability review | PASS (npm audit) | Targeted direct dev tools are now `vite@8.3.5` and `@vitejs/plugin-react@6.1.2`. With temporary Node `--use-system-ca` and `strict-ssl=true`, `npm.cmd audit --json` exited 0 with 0 info/low/moderate/high/critical findings across 78 dependencies. Python dependency audit was not run, so this does not certify all dependencies secure. |
| Python dependency vulnerability audit | PASS (0 findings) | After the targeted remediation, `pip-audit` 2.10.1 exited 0 for the installed backend environment (41 distributions), `Backend/Requirements.txt` (31 resolved dependencies), and `Backend/Requirements-dev.txt` (39 resolved dependencies). Installed pytest is exactly 9.0.3; the development manifest resolves pytest 9.1.1 under `pytest>=9.0.3,<10`. Full backend test execution remains unverified: the suite skipped because no dedicated local PostgreSQL test database was available. See the 2026-10-25 remediation log. |
| Production configuration and secret provisioning | PENDING | Environment-only configuration exists and fails closed for production origins, but no approved deployment environment, secret manager, or production values were configured or tested. |
| HTTPS, trusted proxy, production CORS and cookie behavior | PENDING | Production cookie settings and explicit CORS allow-list code exist; production domain, HTTPS termination, proxy trust, and live preflight/smoke verification are absent. |
| Persistent PostgreSQL production setup and migration verification | PENDING | Disposable PostgreSQL schema/migrations are tested; no production database, hosted connection, migration run, or operational ownership is verified. |
| Backup/restore and recovery drill | FAILED | No backup/restore procedure or restoration test is present; documentation identifies this as outstanding. |
| Monitoring, alerting, and operational health verification | FAILED | `/health` and structured console logs exist, but no metrics, alerting, log sink, dashboard, or deployment monitoring verification is present. |
| Tenant privacy notice, lawful basis, retention/deletion operations | PENDING | Synthetic-data lifecycle controls exist, but notice wording, privacy contact, lawful-basis analysis, retention schedule, and production procedures remain unresolved. |
| Deployment, staging, rollback, accessibility, and launch smoke verification | PENDING | Local build/lint and disposable tests passed; no staging/production deployment or rollback/smoke verification was performed. |
| Production readiness overall | FAILED | Multiple required checks are FAILED, PENDING, or BLOCKED. Boardly must not be represented as production-ready. |

## Security and Environment Protection

- [x] Never expose `.env` contents or secret values.
- [x] Keep credentials out of source code and documentation.
- [ ] Verify environment files are excluded from Git.
  - Not yet confirmed; the existing `.gitignore` does not explicitly list `.env` entries, so this remains unverified.
- [x] Require approval for sensitive security or privacy changes.
- [x] Never mark untested behavior as verified.
