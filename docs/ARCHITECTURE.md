# PeopleCore – System Architecture

## 1. High-Level Architecture

```mermaid
flowchart LR
    User["Browser (5 Roles)"] --> FE["Next.js Frontend (App Router)"]
    FE -->|REST + JWT| API["Express.js Core API"]
    API -->|Prisma ORM| DB["PostgreSQL + pgvector"]
    API -->|Queue / Cache| Redis["Redis + BullMQ"]
    API -->|HTTPX / REST| PY["FastAPI Python Engine"]
    PY -->|Read Analytics / Vector| DB
    Worker["BullMQ Background Worker"] --> Redis
    Worker --> DB
```

## 2. Service Boundaries & Data Ownership
- **Next.js Frontend (`frontend/`)**: UI rendering, client-side form validation (Zod + React Hook Form), TanStack Query caching, role-aware navigation. Never trusted for authorization.
- **Express.js Core API (`backend/`)**: System of record for authentication (JWT + refresh token rotation), RBAC + resource-level authorization, employee lifecycle, attendance, leave, payroll orchestration, audit logging, and AI gateway.
- **Python FastAPI Service (`services/python-engine/`)**:
  - **Payroll Engine**: Pure `Decimal`-based gross/net pay, allowances, deductions, overtime, unpaid leave, and rounding.
  - **Workforce Analytics**: Headcount, attendance, leave utilization, hiring, and attrition reports.
  - **AI & Agentic Service**: Provider-agnostic LLM interface, versioned prompts, pgvector retrieval, and stateful agentic workflow with human-in-the-loop approval.
- **PostgreSQL + pgvector**: Single system of record with strict foreign keys, unique constraints (e.g., idempotent payroll period + employee), and `pgvector` embeddings.
- **Redis + BullMQ**: Asynchronous email/calendar notifications, document indexing, and scheduled payroll/attendance jobs.

## 3. Security & Data Integrity
- **RBAC Roles**: `EMPLOYEE`, `MANAGER`, `HR_OFFICER`, `PAYROLL_SPECIALIST`, `ADMIN`.
- **Salary Visibility**: Enforced server-side; employees only see their own payslips; managers cannot view direct reports' private salary structures.
- **Idempotent Payroll**: Unique constraint on `(payrollRunId, employeeId)` and `(periodStart, periodEnd, status)` prevents duplicate payroll execution.
- **Audit Trail**: Every consequential mutation (payroll run, leave approval, salary change, AI human approval) writes an immutable `AuditLog` with `correlationId`.
