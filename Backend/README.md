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

## 3. Planned Technology Stack

| Component | Planned technology | Status |
|---|---|---|
| Backend language | Python | Planned |
| Database | PostgreSQL | Not installed or configured |
| Local AI | Ollama | Not connected |
| Frontend | React, TypeScript, Vite | Existing |
| Email verification | To be determined | Deferred |

The backend framework, database driver, authentication method, and deployment platform have not yet been selected or implemented.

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

**Current status: Planning**

- [x] Frontend project exists.
- [ ] Backend implementation.
- [ ] Python environment setup.
- [ ] PostgreSQL installation and configuration.
- [ ] Database schema and migrations.
- [ ] Backend API implementation.
- [ ] Authentication and authorization.
- [ ] Frontend-backend integration.
- [ ] Ollama integration.
- [ ] Automated testing and security checks.

## 7. Development Principles

Boardly will be developed incrementally. Each feature should be designed, implemented, tested, and documented before moving to the next major feature.

The project will prioritize security, data integrity, privacy, maintainability, and practical requirements appropriate to its current stage.

Features must be documented as implemented only after they have actually been built and verified.
