# PeopleCore – Implementation Plan

## Phase 1: Repository Audit, Architecture & Design System
- Initialize Git repository, `.gitignore`, `.env.example`.
- Author `docs/PROJECT_AUDIT.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/ARCHITECTURE.md`.

## Phase 2: Frontend & All Module Pages
- Scaffold Next.js App Router + TypeScript + Tailwind CSS in `frontend/`.
- Build reusable enterprise design system (`Button`, `Input`, `Select`, `Modal`, `Drawer`, `Card`, `DataTable`, `Badge`, `Tabs`, `Pagination`, `Toast`, `ConfirmDialog`, `Skeleton`, `EmptyState`).
- Implement role-aware navigation shell and dedicated routes for all 13 modules + AI Assistant.

## Phase 3: PostgreSQL Schemas, Migrations, Express APIs & Auth
- Initialize `backend/` with Express, TypeScript, Prisma, Zod, JWT + refresh token rotation.
- Define complete Prisma schema (Users, Employees, Departments, Designations, Shifts, Attendance, Leave, SalaryStructures, PayrollRuns, Payslips, PerformanceReviews, Documents, AuditLogs, Onboarding/Offboarding, AI Documents/Chunks/Approvals).
- Implement RBAC middleware, resource-level authorization, and all REST endpoints.

## Phase 4: Connect Frontend Modules to Actual APIs
- Wire TanStack Query hooks and API client with automatic token refresh.
- Replace any local state with live API calls, loading/error/empty states, and form validation.

## Phase 5: Python Payroll Engine & FastAPI Analytics
- Build `services/python-engine/` with Decimal payroll calculator, configurable rounding, overtime, unpaid leave, and tax simulation.
- Build FastAPI analytics endpoints (headcount, attendance, leave utilization, hiring, attrition) and health/readiness probes.

## Phase 6: Attendance, Shifts, Leave & Payroll Business Logic
- Overnight shifts, timezone conversion, holiday calendar, leave overlap prevention, transactional leave balances, idempotent payroll runs.

## Phase 7: AI Retrieval, Assistant & Agentic Workflows
- Provider-agnostic LLM interface + deterministic mock provider.
- Versioned prompts, tenant/role-filtered pgvector retrieval, prompt-injection defense, sensitive data redaction.
- Stateful agentic workflow with checkpoints and human-in-the-loop approval.

## Phase 8: Integrations, Docker & Background Workers
- Email/calendar mock adapters, secure document storage, mock bank-file export.
- BullMQ workers, `Dockerfile`s, and `docker-compose.yml`.

## Phase 9: GitHub Governance & CI/CD
- Branch protection docs, PR templates, release notes, `.github/workflows/ci.yml` with deterministic AI evaluation gates.

## Phase 10: Testing, API Docs, Deployment & Incident Simulation
- Unit, integration, security, and E2E tests.
- OpenAPI/Swagger, Postman collection, deployment guide, incident simulation & `docs/FINAL_PROJECT_REPORT.md`.
