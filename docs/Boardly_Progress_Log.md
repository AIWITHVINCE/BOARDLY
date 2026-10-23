# Boardly — Progress Log

## Session 2026-10-19 01:33:23 +08:00

- Current phase: Project tracking and approval-gate maintenance
- Tasks attempted:
  - Inspected the existing checklist and project state.
  - Verified the repo structure and the active implementation status.
  - Confirmed that the progress log file did not exist.
  - Confirmed that no .env file contents were read or exposed.
- Tasks completed and verified:
  - Existing checklist reviewed and validated.
  - Current project status assessed against the verified repo state.
  - Checklist updated to reflect the actual state of work.
  - Progress log created for ongoing tracking.
- Tests run and actual results:
  - No application tests were run during this planning-only tracking update.
  - Result: NOT RUN
- Files changed:
  - [docs/Boardly_Implementation_Checklist.md](./Boardly_Implementation_Checklist.md)
  - [docs/Boardly_Progress_Log.md](./Boardly_Progress_Log.md)
- Blockers and unresolved decisions:
  - The project still requires implementation approval before any code changes begin.
  - Security/privacy/auth decisions remain pending explicit approval where required.
  - `.env` exclusion from Git is not confirmed from the existing `.gitignore` file, so environment-file protection remains a verification item.
- Approvals received or still required:
  - Approval received to create/update the tracking files.
  - Feature implementation approval still required before code changes.
- Recommended next action:
  - Await explicit approval for implementation of the first approved feature: Owner Property and Room Creation.

## Session 2026-10-19 01:35:29 +08:00

- Current phase: First-feature implementation and validation
- Tasks attempted:
  - Implemented the demo property and room API in the FastAPI backend.
  - Added a frontend property-and-room setup panel to the owner dashboard.
  - Validated local build and API behavior.
- Tasks completed and verified:
  - Frontend build passed with `npm run build`.
  - Backend health endpoint passed with `Invoke-RestMethod` against `http://127.0.0.1:8000/health`.
  - Property creation endpoint passed with a live POST request.
  - Room creation and room listing passed with live POST and GET requests.
  - Frontend feature wiring was validated by successful TypeScript build.
- Tests run and actual results:
  - `npm run build` -> PASS
  - `npm run lint` -> PASS with warnings, no errors
  - `Invoke-RestMethod -Uri 'http://127.0.0.1:8000/health'` -> PASS
  - Property POST + GET -> PASS
  - Room POST + GET -> PASS
- Files changed:
  - [Backend/app/main.py](../Backend/app/main.py)
  - [src/app/App.tsx](../src/app/App.tsx)
  - [src/features/properties/OwnerPropertySetup.tsx](../src/features/properties/OwnerPropertySetup.tsx)
- Blockers and unresolved decisions:
  - PostgreSQL schema, migrations, and persistent DB storage are not yet implemented.
  - This is a prototype owner-demo API, not a production auth or production database implementation.
  - A full production approval gate remains required before production deployment or auth changes.
- Approvals received or still required:
  - Implementation approval was received for the owner property and room feature scope.
- Recommended next action:
  - Continue with the remaining PostgreSQL-backed implementation and auth review only after explicit approval for the next phase.

## Session 2026-10-19 01:49:48 +08:00

- Current phase: PostgreSQL schema and auth-model design (planning only)
- Tasks attempted:
  - Reviewed the existing project architecture and backend/frontend state.
  - Reviewed Boardly architecture documentation and the current project structure.
  - Defined the design scope for the owner property and room flow without implementing any production code.
- Tasks completed and verified:
  - Verified that the current codebase is a frontend prototype plus minimal FastAPI backend, not yet a production database-backed system.
  - Verified the project does not yet include persistent PostgreSQL configuration or authentication flow.
  - Prepared the PostgreSQL schema and auth design proposal for the owner property and room flow.
- Tests run and actual results:
  - No application code changes or DB provisioning were performed.
  - Result: NOT RUN
- Files changed:
  - [docs/Boardly_Implementation_Checklist.md](./Boardly_Implementation_Checklist.md)
  - [docs/Boardly_Progress_Log.md](./Boardly_Progress_Log.md)
- Blockers and unresolved decisions:
  - PostgreSQL credentials, environment setup, and live DB access remain intentionally unrequested and not used.
  - Authentication method selection requires explicit product approval.
  - Privacy and retention decisions for owner data require review before public deployment.
- Approvals received or still required:
  - Design approval requested before implementation.
- Recommended next action:
  - Wait for explicit approval before implementing the approved database/auth design.

## Session 2026-10-19 02:12:01 +08:00

- Current phase: MVP validation and property-flow cleanup
- Tasks attempted:
  - Verified that the approved MVP decision excludes latitude and longitude from property creation.
  - Removed the coordinate fields from the backend property model and frontend form payload.
  - Re-ran project checks to confirm the cleanup did not break the frontend build.
- Tasks completed and verified:
  - Property creation request model updated to remove latitude and longitude.
  - Frontend property form and payload updated to match the approved MVP scope.
  - Frontend production build passed with `npm run build`.
  - Backend Python syntax compiled successfully with `python -m compileall Backend/app`.
- Tests run and actual results:
  - `npm run build` -> PASS
  - `python -m compileall Backend/app` -> PASS
  - Live FastAPI endpoint smoke test -> NOT RUN
  - Reason: the current environment does not have the backend runtime dependencies installed (`fastapi`, `uvicorn`).
- Files changed:
  - [Backend/app/main.py](../Backend/app/main.py)
  - [src/features/properties/OwnerPropertySetup.tsx](../src/features/properties/OwnerPropertySetup.tsx)
- Blockers and unresolved decisions:
  - The backend runtime environment is not currently restored, so live endpoint testing remains blocked.
  - No `.env` files or secrets were read or exposed during this work.
- Approvals received or still required:
  - Approval was already given for the MVP removal of latitude and longitude.
  - No further code changes were authorized beyond the approved feature cleanup.
- Recommended next action:
  - Restore the backend Python environment or approve the next implementation step before proceeding with live API verification.

## Session 2026-10-19 02:14:00 +08:00

- Current phase: Backend environment restoration and endpoint verification
- Tasks attempted:
  - Inspected [Backend/requirements.txt](../Backend/requirements.txt) and the backend entry point.
  - Confirmed the required dependencies are `fastapi` and `uvicorn[standard]`.
  - Created a local project virtual environment in [./.venv](../.venv) and installed the project-defined backend dependencies only.
  - Started the FastAPI app in the restored environment and verified the `/` and `/health` endpoints live.
- Tasks completed and verified:
  - Dependency restoration completed successfully from the existing project requirements file.
  - A local env was successfully created and used for runtime verification.
  - Live `/` endpoint responded successfully.
  - Live `/health` endpoint responded successfully.
- Tests run and actual results:
  - `python -m venv .venv` -> PASS
  - `..\.venv\Scripts\python -m pip install -r .\Backend\requirements.txt` -> PASS
  - `..\.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 61870` -> PASS
  - `python -c "import json, urllib.request; base='http://127.0.0.1:61870'; print(json.loads(urllib.request.urlopen(base + '/').read().decode())); print(json.loads(urllib.request.urlopen(base + '/health').read().decode()))"` -> PASS
- Files changed:
  - [Backend/requirements.txt](../Backend/requirements.txt) was used as-is; no edits were made.
  - Local environment folder [.venv](../.venv) was created for the backend runtime only.
- Blockers and unresolved decisions:
  - Port 8000 and 8001 were already occupied by existing local listeners, so verification was performed on an available ephemeral port instead.
  - This is environment restoration only; it is not production readiness, database connectivity, or security certification.
- Approvals received or still required:
  - No additional approval was required for this restoration-and-verification task.
- Recommended next action:
  - Proceed only with the next explicitly approved backend step or keep the environment ready for the next feature gate.

## Session 2026-10-19 02:18:05 +08:00

- Current phase: MVP validation and property-flow cleanup
- Tasks attempted:
  - Reviewed the property setup flow in [src/features/properties/OwnerPropertySetup.tsx](../src/features/properties/OwnerPropertySetup.tsx).
  - Checked how property/room data is stored and passed through the frontend.
  - Identified inconsistencies with the approved MVP design and ran the project validation commands.
- Tasks completed and verified:
  - Confirmed the frontend property flow still met the approved MVP scope after removing latitude and longitude.
  - Added the missing `archived` property status option to align the form with the approved model.
  - Reworked the property-fetch state update pattern to avoid the React effect-state warning in the property setup component.
  - Frontend build passed with `npm run build`.
  - Frontend lint passed with warnings only; no lint errors were reported.
- Tests run and actual results:
  - `npm run build` -> PASS
  - `npm run lint` -> PASS (warnings only)
- Files changed:
  - [src/features/properties/OwnerPropertySetup.tsx](../src/features/properties/OwnerPropertySetup.tsx)
  - [docs/Boardly_Implementation_Checklist.md](./Boardly_Implementation_Checklist.md)
  - [docs/Boardly_Progress_Log.md](./Boardly_Progress_Log.md)
- Blockers and unresolved decisions:
  - The remaining lint warning is a React effect-state pattern warning in the property setup component; it does not block the build, but it is a non-blocking cleanup item.
  - The project still does not include real PostgreSQL, authentication, or production security implementation.
  - No `.env` files or secrets were accessed.
- Approvals received or still required:
  - The property-flow cleanup is consistent with the already-approved MVP and did not require a new design decision.
- Recommended next action:
  - Continue only with the next explicitly approved phase, keeping the work limited to the approved feature scope.

## Session 2026-10-19 02:23:21 +08:00

- Current phase: Documentation handoff and transition
- Tasks attempted:
  - Reviewed the current project state, architecture docs, and verified checks.
  - Created a handoff document for the next AI assistant to continue Boardly work without losing project context.
  - Updated the checklist and progress log to reflect the verified project state and pending next work.
- Tasks completed and verified:
  - Confirmed the actual repository state and current project stack from source and docs.
  - Documented verified results from the build, syntax validation, and live FastAPI endpoint checks.
  - Recorded current feature scope, approved MVP decisions, remaining work, and security restrictions.
  - Added the handoff file for the next assistant.
- Tests run and actual results:
  - `npm run build` -> PASS
  - `python -m compileall Backend/app` -> PASS
  - FastAPI `/` and `/health` live checks -> PASS on port 61870
- Files changed:
  - [docs/BOARDLY_HANDOFF.md](./BOARDLY_HANDOFF.md)
  - [docs/Boardly_Implementation_Checklist.md](./Boardly_Implementation_Checklist.md)
  - [docs/Boardly_Progress_Log.md](./Boardly_Progress_Log.md)
- Blockers and unresolved decisions:
  - PostgreSQL persistence and real auth/session implementation remain pending and blocked by the required architecture and security approval flow.
  - No `.env` file or secret values were accessed.
- Approvals received or still required:
  - The documentation handoff is aligned with the approved design and did not require a new implementation approval.
- Recommended next action:
  - The next assistant should begin with the next approved backend milestone: replacing the in-memory demo property/room flow with the real PostgreSQL-backed schema and ownership model while keeping the MVP decisions unchanged.

## Session 2026-10-23 — MVP validation and safe property-flow cleanup

- Current phase: MVP validation and property-flow cleanup
- Review findings:
  - The owner property setup component reads and writes property/room records through the FastAPI demo API.
  - The API stores records in process memory and uses the `X-Owner-Id` demo header; it is not persistent storage or production authentication.
  - The main owner dashboard, rooms, tenants, rent, expenses, and financial summaries use seeded/local frontend state separate from the API-backed setup component.
  - Renter discovery uses sample listings and local frontend interactions, not current API property/room records.
  - The frontend contains useful owner and renter prototype features. No clearly unnecessary or safely removable user-facing feature was identified; no feature was removed.
- Tasks completed:
  - FastAPI structured validation errors are now displayed instead of falling back to a generic message.
  - Property-list loading, request failure, and confirmed empty-list states are now distinguished.
  - Removed the synchronous effect-state pattern that produced an Oxlint warning; async state updates are guarded against updates after unmount.
  - Recorded KEEP, FIX, DEFER, and REMOVE classifications and the data-flow limitation in the implementation checklist.
- Files changed:
  - [src/features/properties/OwnerPropertySetup.tsx](../src/features/properties/OwnerPropertySetup.tsx) — clearer API error reporting and explicit loading/error/empty states.
  - [docs/Boardly_Implementation_Checklist.md](./Boardly_Implementation_Checklist.md) — current feature classification, validation results, and approval-gated follow-up.
  - [docs/Boardly_Progress_Log.md](./Boardly_Progress_Log.md) — this verified review record.
- Tests and checks run during this session:
  - `npm run build` -> PASS
  - `npm run lint` -> PASS with no warnings after the cleanup.
  - Automated frontend test suite -> NOT RUN; no test script or matching frontend test files were found.
  - Live property/room API workflow -> NOT RUN during this session.
- Approval and scope:
  - No features were deleted and no database, authentication, session, or security configuration was changed.
  - Connecting the API-backed property/room records to owner dashboard, vacancy, and renter-discovery screens is a material user-facing data-flow change and is pending explicit owner approval.
- Blockers and remaining risks:
  - Property/room records are in-memory only and may be lost when the backend process restarts.
  - The demo owner header is not real authentication or production authorization.
  - API-created properties and rooms do not currently update the separate dashboard and renter sample data.
  - PostgreSQL, real authentication, and secure multi-owner operation remain unimplemented and outside this task's scope.
- Recommended next action:
  - Obtain approval for the API-to-dashboard/listing integration scope, then define acceptance criteria and tests before changing those screens. Keep PostgreSQL and authentication as separate approved milestones.

## Session 2026-10-23 — Revised owner-first MVP design (planning only)

- Working direction received:
  - The owner-first MVP is the current working direction: secure owner accounts, persistent property/room management and availability, minimal tenant assignment, manual rent records, and accurate owner financial summaries.
  - Public renter discovery integration, maps, messaging, advanced AI, automated payments, subscriptions, and advanced analytics are deferred for this scope. Existing useful UI is to be preserved unless a removal is separately approved.
- Repository evidence reviewed:
  - [Requirements.md](./Requirements.md), [PROJECT_OVERVIEW.md](./PROJECT_OVERVIEW.md), [Architecture.md](./Architecture.md), [System_Architecture.md](./System_Architecture.md), [BOARDLY_HANDOFF.md](./BOARDLY_HANDOFF.md), the current checklist, frontend property setup/dashboard, and FastAPI entry point.
  - The current API supports in-memory property/room list/get/create operations. It has no update endpoints, persistence, real authentication, tenant/rent/income/expense records, or owner/property verification workflow.
  - The frontend property setup API state is separate from the owner dashboard's seeded/local state. Financial figures and renter listings are not API-backed.
  - PostgreSQL is the documented production target, but no database was connected and no migration/schema was created.
- Survey evidence:
  - The project documentation contains the product problem statements and requirements but no raw survey results, respondent counts, or findings.
  - Available session-history searches did not retrieve the earlier survey results. Any survey findings previously discussed are therefore treated as preliminary, unverified context, not repository evidence or representative market research.
- Proposed design scope recorded in the checklist:
  - New proposed data domains: owner account/session, property, room, tenant, tenancy/room assignment, rent charge, manually recorded rent receipt, non-rent income, expense, owner verification, property authorization verification, evidence metadata, and restricted review/audit records.
  - Proposed API domains: account/session; property and room CRUD; tenant/tenancy; rent charge and manual receipt; income/expense; owner summary; and restricted owner/property verification review.
  - Proposed authentication direction: server-managed revocable sessions and authorization derived from authenticated identity. The existing demo owner header is not an authorization model.
  - Proposed verification separation: account authentication, owner identity verification, and property-management authorization are distinct decisions. Unverified properties remain private/draft; no Verified Owner badge is awarded before review and approval.
  - Public listing visibility, document evidence types, secure evidence storage, retention, deletion, review access, and local/legal applicability require further owner decisions and qualified Philippine/local review before collection or implementation.
- Changes made:
  - Updated [Boardly_Implementation_Checklist.md](./Boardly_Implementation_Checklist.md) to record this design as proposed and implementation as gated on review/approval.
  - Updated [Boardly_Progress_Log.md](./Boardly_Progress_Log.md) with this planning record.
- Tests and implementation:
  - No application tests were run; this was a design-only task.
  - No application code, database schema, migrations, packages, environment files, secrets, or external services were accessed or changed.
- Pending decisions:
  - Review/approve the proposed data entities, API contract, session model, and owner/property verification boundaries before implementation.
  - Determine the minimum personal data and evidence required, who may review it, public listing eligibility, retention/deletion periods, appeals/re-review, and which Philippine/local legal or permitting requirements apply.
  - Reconcile older docs that state the backend is only planned with the current verified FastAPI demo API; no architecture documents were changed in this planning phase.
- Recommended next action:
  - Obtain owner review and explicit approval for the revised design, resolving data-collection and verification choices before any database, authentication, document handling, or frontend integration work.

## Session 2026-10-23 — Consolidated owner-first MVP design revision (planning only)

- Decisions confirmed by the owner:
  - Prioritize persistent owner property/room workflows, availability, minimal tenant assignment, manual rent tracking with partial receipts, expenses, and accurate dashboard summaries.
  - Support multiple properties per owner and minimize tenant personal data.
  - Use a cash-recording basis and prevent duplicate charges and rent-receipt double-counting.
  - Preserve the approved authentication decisions: email/password, self-service owner registration, no MVP email verification, server-side cookie sessions, seven-day idle timeout, 30-day maximum lifetime, and CSRF protection.
  - Preserve the core table names `users`, `owners`, `properties`, `rooms`, and `sessions`; keep coordinates excluded.
  - Allow unverified owners to manage private properties. Defer evidence collection/uploads, reviewer workflow implementation, and public verification badges until privacy/security/legal decisions are approved.
  - Defer public discovery, maps, messaging, automated payments, subscriptions, and advanced AI; preserve existing useful UI.
- Consolidated design recorded in the checklist:
  - Retains the five named core tables and proposes MVP tables `tenants`, `room_assignments`, `rent_charges`, `rent_receipts`, `income_entries`, `expenses`, and restricted `audit_events`.
  - Defines proposed fields/types, ownership relationships, API routes and payload conventions, owner scoping, error behavior, cash-basis period semantics, shared frontend source-of-truth approach, and acceptance tests for persistence, updates, assignments, partial receipts, financial calculations, session/CSRF rules, and cross-owner isolation.
  - Keeps `owner_verification_cases` and `property_verification_cases` plus evidence/reviewer records as future, gated data domains—not document upload or collection work for the MVP.
  - Lists remaining security implementation review details separately from the already-approved account/session decisions.
  - Records unresolved business decisions: occupancy source of truth, rent charge cadence/period semantics, overpayment handling, tenant record reuse/minimal fields, and financial correction semantics.
- Files changed:
  - [docs/Boardly_Implementation_Checklist.md](./Boardly_Implementation_Checklist.md) — consolidated proposed design, dependencies, APIs, relationships, ownership, error handling, frontend data flow, and acceptance tests.
  - [docs/Boardly_Progress_Log.md](./Boardly_Progress_Log.md) — this decision and planning record.
- Tests and implementation:
  - No application tests were run; this was documentation-only planning.
  - No application code, package manifest, database schema/migration, database connection, `.env` file, secret, or external service was accessed or changed.
- Status:
  - Owner-first product direction and authentication/session decisions are confirmed.
  - Revised complete schema/API/business-rule design is proposed and awaits owner review before implementation authorization.
  - No owner verification documents are requested or collected. No upload, badge, reviewer permission, storage, retention, or deletion workflow is implemented.
- Recommended next action:
  - Review the consolidated design and decide the remaining occupancy, charge-period, receipt-overpayment, tenant-reuse, and financial-correction rules. Then explicitly approve the schema/API design and the next implementation phase.

## Session — Final owner-first MVP design decisions incorporated (planning only)

- Owner decisions now settled and recorded in the checklist:
  - Room occupancy is derived from an active assignment. The API returns both stored `availability_status` and effective `status`; clients cannot set `occupied` directly.
  - Rent charges are created manually for a monthly `YYYY-MM` period. Automatic recurring charge generation remains deferred.
  - Partial receipts are supported; overpayment is rejected atomically. Receipt corrections use append-only, reasoned reversals and new corrected receipts.
  - An owner may reuse a tenant record across their own properties. Tenant names are not unique, and records remain private and owner-scoped.
  - Charges and receipts are not edited/deleted to correct mistakes. Charges are voided with reasons and linked replacements; receipts are reversed wholly/partially with cumulative reversals capped at their original amount. Income and expenses are similarly voided and replaced. Audit history is retained.
- Design consistency corrections:
  - A partial unique constraint now allows one non-void charge per assignment/month while preserving voided charge history and allowing a linked corrected charge for the same month.
  - API contracts now include owner-scoped tenant listing/creation for reuse and explicit income/expense void operations.
  - Acceptance tests now cover owner-scoped tenant reuse, derived occupancy, monthly charge replacement, partial/full receipt reversal, concurrent overpayment protection, audit history, and corrected financial totals.
  - Settled business rules were removed from the unresolved-decision list.
- Decisions that were still open at this earlier checkpoint (resolved by the later 2026-10-23 entry below):
  - Whether display name alone is sufficient tenant information for the initial workflow.
  - Whether owners may view financial audit-event details or those details are restricted to privileged administrators.
  - The default due-day convention for manually created monthly charges.
- Files changed:
  - [docs/Boardly_Implementation_Checklist.md](./Boardly_Implementation_Checklist.md) — reconciled schema constraints, relationships, endpoint descriptions, correction rules, acceptance tests, and remaining decisions.
  - [docs/Boardly_Progress_Log.md](./Boardly_Progress_Log.md) — recorded the final decisions and design-only status.
- Tests and implementation:
  - No application tests were run; this task only updates design documentation.
  - No application code, migration, package, database connection, `.env` file, secret, or external service was accessed or changed.
- Status and next action:
  - The consolidated owner-first MVP design now incorporates the latest decisions and awaits owner review and explicit approval before implementation.
  - At that checkpoint, the next step was to resolve the three listed product/data decisions. The following entry records that the owner has since resolved them. Security review of implementation safeguards remains required but does not reopen the approved authentication decisions.

## Session 2026-10-23 — Final tenant, audit, and rent due-date design (planning only)

- Owner decisions incorporated:
  - Tenant records use an internal unique ID, required `full_name`, and optional `phone_number`; no username or tenant login in the owner-first MVP.
  - Tenants may be reused across properties of the same owner; names are not unique. Tenant details are restricted to that owner and never appear in public listing payloads or another owner's account.
  - Owners may read audit history for their own property and financial records. Any broader administrative access requires explicitly authorized personnel; there is no general MVP admin dashboard.
  - Every monthly rent charge requires an owner-supplied due date. The rental period is `YYYY-MM`; no due date is inferred from a default day.
- Design updates in the checklist:
  - Specified a `tenants` table with owner FK, `full_name`, optional normalized phone, validation rules, owner-scoped access and privacy safeguards.
  - Specified the monthly `rent_charges.period` as `CHAR(7)` with valid `YYYY-MM` constraints, a required stored `due_date`, and a partial unique constraint for one non-void charge per assignment/period.
  - Defined due-date calculations: outstanding is the unpaid balance on non-void charges as of the reporting date; overdue is the positive unpaid balance only after the supplied due date has passed. Charges due are shown separately from cash receipts.
  - Defined owner-filtered audit access, reasoned append-only financial corrections/reversals, and log minimization excluding tenant names/phone numbers, credentials, tokens, document contents, and unnecessary payloads.
  - Added acceptance tests for required/invalid names, optional and valid/invalid phone numbers, duplicate names, same-owner reuse, cross-owner isolation, public/log privacy, supplied due dates, due-date boundaries, and audit access control.
  - Updated implementation order to match the requested dependency sequence from design/security review through database, auth, core workflows, frontend source-of-truth integration, and end-to-end acceptance testing.
- Repository facts versus proposed design:
  - The existing implementation remains a demo/in-memory property API with separate mock/local owner dashboard and renter state; there is no persistent tenant, rent, expense, audit, or session implementation.
  - All schema, endpoint, validation, privacy, financial, and audit details added here are proposed design decisions, not implemented behavior.
- Files updated:
  - [docs/Boardly_Implementation_Checklist.md](./Boardly_Implementation_Checklist.md) — consolidated schema, API fields, privacy/access rules, financial due-date logic, acceptance tests, and implementation order.
  - [docs/Boardly_Progress_Log.md](./Boardly_Progress_Log.md) — recorded this planning revision and current status.
- Tests and implementation:
  - No application tests were run; this was a documentation-only task.
  - No application code, database migration, package, live database connection, `.env` file, secret, or external service was accessed or changed.
- Remaining blockers and next action:
  - No additional product decision blocks finalizing the schema/API design. Explicit owner approval of this consolidated design is still required before implementation.
  - Before real tenant information is collected, approve actual retention/deletion and notice procedures and review the implemented data flow against applicable Philippine privacy requirements, with qualified advice as appropriate.
  - Review implementation security safeguards without reopening the approved authentication decisions. Then begin the approved implementation sequence only after explicit authorization.

## Session 2026-10-24 — Safeguards review and PostgreSQL schema foundation

- Owner authorization:
  - The owner approved the consolidated owner-first MVP design and authorized the implementation phase, beginning with PostgreSQL connectivity, models, and migrations.
- Security safeguards review:
  - A read-only review found the existing demo API derives identity from caller-controlled `X-Owner-Id` and defaults missing identity to `demo-owner` in [Backend/app/main.py](../Backend/app/main.py). This permits unauthenticated owner impersonation against the demo in-memory records and must not be carried into persistent private-record access.
  - Password authentication, server-side session behavior, CSRF protection, production owner authorization, and safe application error logging are not implemented. The `sessions` table is only a schema; it does not establish authentication.
  - Hash configuration/password policy, login throttling and recovery, cookie/proxy assumptions, CSRF mechanism, production CORS origins, and safe application logging remain approval items before authentication or protected API implementation. PostgreSQL row-level security was not added; decide whether it is required before protected database APIs are built.
  - No security fix was applied to the demo owner header because that security change requires separate owner approval. The database models do not connect the existing demo API to PostgreSQL.
- Database implementation:
  - Added SQLAlchemy models for all 13 approved MVP tables: `users`, `owners`, `properties`, `rooms`, `sessions`, `tenants`, `room_assignments`, `rent_charges`, `rent_receipts`, `rent_receipt_reversals`, `income_entries`, `expenses`, and `audit_events`.
  - Added exact `NUMERIC(12,2)` monetary fields, timezone-aware timestamps, owner-consistent composite foreign keys, tenant field constraints, property/room values, sliding seven-day idle and 30-day absolute session lifetime constraints, and partial unique indexes for active room assignments and non-void monthly rent charges.
  - Added SQLAlchemy engine/session-factory configuration that reads `DATABASE_URL` from process environment only. Alembic likewise requires that variable and does not load `.env` files.
  - Added the initial Alembic migration, PostgreSQL and migration dependencies, and a test-only requirements file.
  - No production URL was configured or used; no production database was contacted. The existing Windows PostgreSQL service was not used. Verification used a separately initialized PostgreSQL 18 cluster bound to localhost on a temporary port, with a dedicated test database, then stopped and removed that temporary cluster.
- Tests and checks actually run:
  - From `Backend/`, `.\.venv\Scripts\python.exe -m pytest -q tests\test_database_schema.py` against the dedicated PostgreSQL test database — **9 passed**, including a `SELECT 1` connection check through the application engine factory.
  - From `Backend/`, `.\.venv\Scripts\alembic.exe check` against that database — **PASS**, no model/migration drift.
  - From `Backend/`, `.\.venv\Scripts\alembic.exe downgrade base` followed by `.\.venv\Scripts\alembic.exe upgrade head` against that same disposable test database — **PASS**; current revision `33b8bb2a2161`.
  - From `Backend/`, `.\.venv\Scripts\python.exe -m compileall -q app migrations tests` — **PASS**.
  - `git diff --check` — **PASS** (Git reported a line-ending normalization warning for `docs/Teck_Stack.md`, not a whitespace error).
  - The first schema test run exposed duplicate database constraint names; names were made table-specific. Final fresh-database migration and tests passed.
  - One later autogeneration attempt against a fresh database failed with Alembic's expected "Target database is not up to date" because the initial revision already existed. No schema change was applied; the final verification correctly applied that existing revision, tested it, downgraded it, and reapplied it successfully.
  - No API-level persistence, frontend-to-database flow, authentication, CSRF, cross-owner API authorization, production logging, backup, or recovery tests were run.
  - No frontend files were changed and no `.env` contents or secrets were accessed.
- Files changed:
  - `Backend/Requirements.txt`, `Backend/Requirements-dev.txt`
  - `Backend/app/db/base.py`, `Backend/app/db/models.py`, `Backend/app/db/session.py`
  - `Backend/alembic.ini`, `Backend/migrations/env.py`, `Backend/migrations/script.py.mako`, and the initial migration under `Backend/migrations/versions/`
  - `Backend/tests/test_database_schema.py`
  - `Backend/README.md`, `docs/Architecture.md`, `docs/Teck_Stack.md`, `docs/Development_Roadmap.md`, `docs/Boardly_Implementation_Checklist.md`
- Current status and next recommended phase:
  - The schema foundation is implemented and verified on a disposable PostgreSQL test database. FastAPI property/room endpoints still use in-memory state, and no application code currently creates a database connection.
  - Next, resolve the security implementation approvals, then implement real email/password authentication and server-side sessions deriving owner identity from the authenticated user. Replace the demo owner header only after those protections are approved and test cross-owner access before persisting private records.
  - Decide whether PostgreSQL row-level security is required before protected database APIs. Resolve tenant data notice and retention/deletion decisions before any real tenant information is collected.

## Session 2026-10-24 — HIGH owner-identity issue blocked pending remediation approval

- Concrete authentication remediation defaults — proposal only; no implementation approval implied:
  - Passwords: use a maintained Argon2id implementation (`pwdlib` with its Argon2 extra) and a calibrated Argon2id profile (initial target 64 MiB memory, 3 iterations, parallelism 4, benchmarked on the deployment class). Store only the encoded Argon2id hash. Recommend a server-enforced minimum of 12 characters, a generous maximum (at least 128), breached/common-password rejection where practical, and no mandatory character-class recipe; the current mock UI's 8-character composition rule is not a backend requirement. Password policy and hash cost require owner approval.
  - Sessions: generate 32 random bytes with Python `secrets`, encode URL-safe for the cookie, and store only SHA-256(token) in the existing unique `sessions.token_hash` column; a fast digest is suitable because the source token has 256 bits of randomness. Keep the raw token only in the HttpOnly cookie. Preserve the approved seven-day sliding idle timeout and 30-day absolute lifetime. Rotate on successful login and privilege/security boundary changes; revoke the replaced session, revoke on logout, password change/reset, and account disablement, and provide a revoke-all operation for security recovery. Update last activity on authenticated requests with bounded write frequency. Define a periodic cleanup job for expired/revoked rows; its scheduling and retention are approval items.
  - Cookie: use a host-only `__Host-boardly_session` cookie (`Path=/`, no `Domain`, `HttpOnly`, `Secure`, `SameSite=Lax`) wherever HTTPS is available. Because browsers require `Secure` for the `__Host-` prefix, use a separate development-only cookie name for local plain-HTTP testing, with `Secure=False` only in that explicitly non-production mode. Clear cookies with matching attributes on logout. Lax fits the current first-party web application and blocks most cross-site sends while allowing ordinary navigation. Confirm production frontend/API site topology and HTTPS/proxy trust before fixing production cookie behavior; use `SameSite=None; Secure` only if an approved cross-site deployment makes it necessary.
  - CSRF: use a session-bound synchronizer token, generated from 32 random bytes, returned by an authenticated CSRF/current-session endpoint and held in frontend memory; require it in a dedicated header for every state-changing request, including logout. Compare in constant time and reject missing/invalid tokens. Do not put the CSRF token in a URL. The current session model has no CSRF digest column, so add one through a new additive Alembic revision if this design is approved; preserve the existing initial migration unchanged. Also validate `Origin` against the exact configured frontend origins for unsafe methods.
  - Login abuse controls: start with a database-backed rolling/fixed-window limiter keyed by normalized email and client network address, e.g. 5 failed attempts per account per 15 minutes plus a broader per-address ceiling; use progressive delay and generic responses, avoid permanent account lockout, and do not add Redis for the MVP. Store only a keyed digest of the address in limiter records if persistence is needed. Exact thresholds, address handling, and cleanup/retention need owner approval and tuning to avoid denial-of-service and privacy side effects.
  - CORS: `allow_credentials=True` only with explicit origins, methods, and headers; never wildcard origins. Keep the existing two localhost development origins only in development. Production origins are undecided until deployment domains are selected. Permit only required methods and headers (including `Content-Type`, the CSRF header, and `X-Request-ID` if adopted), and keep CORS separate from authentication/CSRF enforcement.
  - Logging: use structured event logs with request/correlation ID, route template, status, duration, event category, and outcome; include internal user ID only after authentication when operationally needed. Do not log request bodies, passwords, cookies, session/CSRF tokens, authorization headers, tenant data, or database exception text. Return generic auth/server errors and log sanitized error classes internally. Avoid retaining client IP in application logs by default; any abuse-limiter address key should be minimized/pseudonymized. Log fields, sink, access, and retention require owner approval.
- Authentication and API transition proposal:
  - Add registration/login/logout/current-session and CSRF endpoints. Registration accepts only normalized email and password for the MVP, creates `User` and linked `Owner` in one transaction, and does not collect property/contact/document-preview data or require email verification. Login establishes a server-side session; owner ID is obtained by resolving the authenticated session's user-to-owner relationship.
  - Protect every property/room route with a shared authenticated-owner dependency. Remove the `X-Owner-Id` parameter and `demo-owner` fallback from all routes; ignore no identity header as an alternate identity source. Query and mutate records with the session-derived owner ID in every data-access path. Until these protections exist, do not treat the current demo endpoints as safe for private or persistent data.
  - Keep the current seeded dashboard as an explicitly mock-only preview. Separate it from the API-backed `OwnerPropertySetup` flow in `src/app/App.tsx`; after login, mount the property setup against authenticated endpoints. Update `AuthExperience.tsx` to call the auth API and `OwnerPropertySetup.tsx` to use `credentials: 'include'`, session bootstrap, and the CSRF header. Do not send its property/contact/document-preview fields during account registration. The owner must choose whether the mock preview remains available alongside the authenticated experience or login replaces it.
- Isolation and acceptance checks:
  - Reject all protected requests without a valid, unexpired, unrevoked session with `401`, including requests carrying a forged `X-Owner-Id`. Identity must never come from that header or request payload.
  - With two test owners, verify owner A cannot list, read, update, or delete owner B's property/room records, including guessed resource IDs; test both API-level owner filters and the approved owner-consistent database constraints. Verify create operations attach the authenticated owner's ID regardless of supplied IDs.
  - Cover registration validation/duplicate email behavior, password hash and verification, login errors without account enumeration, session expiry/rotation/revocation, CSRF accept/reject, CORS origins, and sanitized errors/logging. Run only against dedicated local test databases; no production data.
- Existing database artifacts: the untracked SQLAlchemy models, initial Alembic revision, and schema tests are existing local work and must be preserved. `users`, `owners`, and `sessions` already support the account/session relationships, token digest, expiry, and revocation fields. Authentication should build on these models. If CSRF digest or limiter persistence is approved, add a forward-only migration revision; do not edit or regenerate the initial migration. Run schema tests and Alembic drift/upgrade checks on a dedicated disposable local PostgreSQL database after implementation approval.
- Approval boundary before coding:
  - Owner approval is required for the password policy/hash profile; session digest/rotation/revocation and cleanup details; cookie and CSRF contracts plus deployment topology; limiter thresholds/storage; CORS production origins; logging fields/sink/retention; and whether mock preview remains beside the authenticated flow. The approved core requirements (email/password, self-service owner registration, no MVP email verification, server-side cookie sessions, seven-day idle/30-day maximum, CSRF, and session-derived owner identity) remain fixed.
  - PostgreSQL row-level security is a separate decision before protected database APIs; application-level owner-scoped access remains mandatory either way.

- Owner direction:
  - Treat caller-controlled `X-Owner-Id` as a HIGH-priority security issue.
  - The approved architecture requires server-side sessions and session-derived owner identity. Do not treat the header as authentication or retain the `demo-owner` fallback.
  - Provide the remediation plan and obtain approval for unresolved security implementation details before changing authentication code. Keep this issue blocked until the complete remediation is implemented and verified.
- Verified current integration points:
  - `Backend/app/main.py` uses `X-Owner-Id` and the `demo-owner` fallback for every demo property/room route; CORS currently allows credentials but uses wildcard methods and headers.
  - `src/features/properties/OwnerPropertySetup.tsx` hardcodes `demo-owner` and sends `X-Owner-Id` on requests.
  - `src/features/auth/AuthExperience.tsx` uses mock-only login/registration. Owner registration also presents property, contact, and local document-preview fields; these are not connected to backend authentication.
  - `src/app/App.tsx` enters an unauthenticated mock owner preview and currently mounts `OwnerPropertySetup` there, so that API-backed component must be separated from the preview before it can be protected without an ambiguous flow.
  - The `sessions` model has token hash, last activity, idle/absolute expiry, and revocation fields, but no session handling, CSRF storage/mechanism, or auth dependency is implemented. No safe application error-logging implementation was found.
- Proposed remediation plan (not approved for implementation):
  1. Add backend registration/login/logout/current-session endpoints. Use a maintained Argon2id password-hashing implementation; verify hashes server-side, never store or return plaintext passwords, and validate the password policy on the backend. The existing UI currently specifies 8+ characters with upper/lowercase, number, and symbol; confirm whether to enforce that policy or change it.
  2. Generate high-entropy session tokens with the OS CSPRNG, return the raw token only in the cookie, store only a one-way token digest in PostgreSQL, enforce the approved sliding seven-day idle and 30-day absolute expiry, rotate sessions at authentication boundaries, and revoke them on logout and account/password security events. Define expired-session cleanup. The digest, rotation, and cleanup details still need approval.
  3. Use an `HttpOnly` host-only cookie, `Secure` in production, and an explicitly approved `SameSite` value. Bind a synchronizer CSRF token to each session and require it in a custom header for state-changing requests. The current session schema has no CSRF-token field, so the approved mechanism may require a schema/migration update. Confirm HTTPS/proxy behavior and development-only cookie settings.
  4. Select bounded login abuse controls and their storage/thresholds; configure exact credentialed CORS origins, methods, and headers per environment; return generic authentication/database errors and log only minimal event metadata, excluding passwords, cookies, session/CSRF tokens, secrets, tenant details, and request bodies.
  5. Remove `X-Owner-Id` and the shared fallback from all property/room routes. Require an authenticated session and derive owner identity from its user-to-owner association. Preserve the owner sample dashboard as clearly unauthenticated mock data, but do not mount its API-backed `OwnerPropertySetup` in that preview. The real property setup flow will require login and cookie/CSRF-aware API requests; unauthenticated requests, including requests with a spoofed owner header, must receive `401`.
  6. Add backend tests for missing authentication, spoofed owner headers, idle/absolute-expired and revoked sessions, password hash/verification behavior, CSRF rejection/acceptance, generic errors, and owner A versus owner B read/write isolation. Run them on a dedicated local test database; do not use production data.
- Likely files affected if separately approved:
  - Backend: `Backend/app/main.py`, `Backend/app/core/config.py`, `Backend/app/db/session.py`, `Backend/app/db/models.py` plus a migration if CSRF/session fields change, new auth service/router/dependency modules, `Backend/Requirements.txt`, and new auth/authorization tests.
  - Frontend: `src/features/auth/AuthExperience.tsx`, `src/features/properties/OwnerPropertySetup.tsx`, and `src/app/App.tsx`; potentially a shared API client for credentials and CSRF handling.
  - Keep owner/property verification documents and uploads out of account registration; those workflows remain deferred and require separate privacy approval.
- Decisions requiring owner approval before authentication changes:
  - Password-hashing library/algorithm parameters and server-enforced password policy.
  - Session token digest approach, rotation/revocation events, and expiry cleanup.
  - Cookie attributes and environment/proxy behavior; CSRF token mechanism, storage/schema, and response/header contract.
  - Login throttling thresholds/storage, exact CORS origins and allowed methods/headers, and application logging fields/sink/retention.
  - Whether the authenticated owner interface should replace or sit alongside the existing mock preview, and how to keep the property setup API inaccessible from the unauthenticated preview. Do not send the preview's property/contact/document fields to authentication endpoints.
  - PostgreSQL row-level security remains a separate decision for protected database-backed APIs; application-level owner-scoped queries and the approved composite foreign keys remain required either way.
- Status:
  - **BLOCKED:** The HIGH vulnerability remains in the demo code and must not be treated as an acceptable identity mechanism. No authentication, CORS, cookie, CSRF, rate-limit, logging, frontend, or database code was changed during this planning update.
  - Documentation only: this progress-log entry records the proposed plan and approval gates. No tests were run for this entry; no `.env` file or secret was accessed, no production database was contacted, and no destructive operation was performed.

## Authentication and owner-isolation implementation — 2026-10-24

- Owner approval: the owner approved the authentication defaults and implementation sequence, then explicitly approved an additive PostgreSQL login-attempt table for shared throttling across backend workers. No other material security/schema decision was introduced.
- Implemented:
  - Added Argon2id password hashing using maintained `pwdlib` support and the library's recommended profile (locally inspected as `m=65536,t=3,p=4`). Passwords require 12–128 characters with no composition rules.
  - Added owner self-registration and login/logout/current-session/CSRF/password-change routes. Registration creates the user and owner transactionally; email verification and unapproved email recovery are not offered.
  - Added opaque 32-byte CSPRNG session tokens; only SHA-256 digests are stored. Session checks enforce seven-day idle and 30-day absolute expiry on protected requests. Logout and password changes revoke sessions; expired/revoked session cleanup is available via `python -m app.maintenance cleanup-security-records`.
  - Added a session-bound synchronizer CSRF token stored only as a digest, exact trusted-Origin checks on state-changing browser routes, and host-only cookie settings. Production uses `__Host-boardly_session`, Secure/HttpOnly/SameSite=Lax/Path=/ with no Domain; explicit local development mode uses a separate cookie name and localhost origins.
  - Added shared PostgreSQL throttling with account and source buckets, atomic PostgreSQL upserts and advisory transaction locks, five failed attempts per normalized account per 15 minutes, a 30-attempt source bucket per 15 minutes, progressive delay capped at 30 seconds, no permanent lockout, and 24-hour record expiry. Successful login clears the account failure bucket. The keyed limiter requires a 32-byte `BOARDLY_RATE_LIMIT_HMAC_KEY`; raw email and source identifiers are not stored in limiter keys.
  - Added JSON operational logs with request ID, route template, status, duration, category, and outcome. Request bodies, credentials, cookies, tokens, tenant contact data, IP addresses, and raw database errors are excluded.
  - Protected property/room endpoints now derive owner identity exclusively from a valid session and include owner predicates in data queries. Removed the demo header and fallback from application identity logic. The authenticated frontend flow uses cookies and in-memory CSRF state; seeded owner/renter previews remain mock-only and separate from protected API calls.
  - Added the CSRF digest column and login limiter table using two additive Alembic revisions. The original initial migration was preserved. Existing approved models remain intact; no tenant/financial APIs or PostgreSQL RLS were added.
- Files changed: `Backend/app/main.py`, `Backend/app/core/config.py`, new `Backend/app/core/{logging_config,rate_limit,security,settings}.py`, `Backend/app/db/{models,session}.py`, new `Backend/app/routers/auth.py`, `Backend/app/maintenance.py`, `Backend/Requirements.txt`, new `Backend/Requirements-dev.txt`, `Backend/alembic.ini`, new migrations `94ac7fe21b06` and `b06f11e860d2`, new `Backend/tests/{conftest,test_auth_api}.py`, `src/app/App.tsx`, `src/features/auth/{AuthExperience.tsx,api.ts}`, `src/features/properties/OwnerPropertySetup.tsx`, `Backend/README.md`, `docs/Architecture.md`, `docs/Boardly_Implementation_Checklist.md`, `docs/Development_Roadmap.md`, and `docs/Teck_Stack.md`.
- Verification performed on the disposable local PostgreSQL database only:
  - `python -m pytest -q -p no:cacheprovider tests` — **24 passed**. Coverage includes registration, valid/invalid login, session expiry/revocation, CSRF reject/accept, spoofed `X-Owner-Id`, cross-owner read/write isolation, account/source throttling, window expiry, concurrent increments, successful-login clearing, exact Origin/CORS behavior, password-change revocation, and cleanup.
  - Alembic `check` reported no model/migration drift; current revision was `b06f11e860d2 (head)`.
  - Downgrade from head to the original revision and re-upgrade to head both succeeded on the disposable database; the auth test suite passed after the round trip.
  - Direct TypeScript project check and Oxlint completed successfully. A Vite production build also returned success earlier in this session; however, Vite may automatically load `.env` files. This was recognized after that command had run. No `.env` contents or values were printed or deliberately read, and no further Vite command was run. Treat that build result as a verification caveat; rerun only after deciding how to disable Vite env-file loading for verification.
  - FastAPI health and OpenAPI smoke checks succeeded. The Python test suite imports and exercises the changed backend routes.
- HIGH finding status: the application code no longer uses caller-provided `X-Owner-Id` or `demo-owner` as identity; the relevant spoofing and cross-owner tests passed. This closes the identified code-level impersonation path in the tested implementation. It is not a production-readiness or complete security certification; production origins, HTTPS/proxy operation, secret provisioning, deployment controls, recovery, and broader review remain outstanding.
- Environment/operations: no `.env` file was intentionally opened, no production database/service was contacted, and no changes were committed or pushed. The disposable local PostgreSQL container used for tests was stopped after verification. No database credentials or secret values are recorded here.
- Remaining blockers/next backend phase: configure and verify production deployment only after hosting/origin/trusted-proxy and recovery decisions; establish approved backups before production data. Continue with the next approved backend phase—tenant and room-assignment workflow design/implementation—only after the owner resolves tenant notice, retention, and deletion requirements; then implement rent records. Do not collect real tenant data before those decisions. Audit-event API and broader authorized-personnel access remain future work.
