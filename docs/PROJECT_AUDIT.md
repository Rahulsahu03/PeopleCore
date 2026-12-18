# PeopleCore – Project Audit

## 1. Repository Inspection Summary
- **Inspection Date**: 2026-12-18
- **Workspace**: `c:\Users\rahul\OneDrive\Desktop\tayana 07`
- **Initial State**: Empty directory, no existing source code, no existing `package.json`, no existing database schemas, no git history.
- **Available Local Runtimes**:
  - Node.js `v22.23.1` / npm `10.9.8`
  - Python `3.11.9`
  - Docker `29.10.2`

## 2. Gap Analysis
Because the repository started greenfield, all 13 core HRMS modules, 5 RBAC roles, 15 mandatory assessments, and their AI & Agentic Engineering extensions must be built from scratch following the required architecture:
1. **Frontend (`frontend/`)**: Next.js App Router, React, TypeScript, Tailwind CSS, TanStack Query, React Hook Form, Zod, Recharts, Lucide icons.
2. **Core Backend (`backend/`)**: Node.js, Express.js, TypeScript, Prisma ORM (PostgreSQL), JWT with refresh token rotation, RBAC + resource-level authorization, BullMQ (Redis).
3. **Python Services (`services/python-engine/`)**: Python 3.11, FastAPI, Pydantic, Decimal-based payroll engine, workforce analytics, AI retrieval/model service, LangGraph-style stateful agentic workflow, pytest + HTTPX.
4. **Infrastructure & DevOps**: Docker Compose (PostgreSQL with pgvector, Redis, frontend, backend, python-engine, worker), GitHub Actions CI/CD, OpenAPI/Swagger, Postman collection, deployment & incident runbooks.

## 3. Technical Decisions
- **Monorepo Layout**: Clear service boundaries (`frontend/`, `backend/`, `services/python-engine/`, `docs/`, `infra/`).
- **Database**: PostgreSQL 16 with `pgvector` extension; Prisma ORM in `backend/` owns schema and migrations.
- **Testing**: Vitest + React Testing Library (frontend), Jest/Vitest + Supertest (backend), pytest + HTTPX (Python), Playwright (E2E).
- **AI Provider Abstraction**: Provider-independent interface supporting OpenAI-compatible endpoints and a deterministic `mock` provider for CI/CD and offline tests.
