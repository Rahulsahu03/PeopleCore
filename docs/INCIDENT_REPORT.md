# PeopleCore – Incident Simulation & Recovery Report (Assessment 15)

## 1. Duplicate Payroll Execution Incident
- **Symptom**: Operator triggered `POST /api/v1/payroll/runs` twice for `2026-12-01` to `2026-12-31`.
- **Root Cause Protection**: Unique composite constraint `@@unique([tenantId, periodStart, periodEnd])` on `PayrollRun` and `@@unique([payrollRunId, employeeId])` on `Payslip` prevented duplicate entries. Approved runs return `409 PAYROLL_ALREADY_APPROVED`.
- **Verification**: Correlation IDs logged in `AuditLog` confirm single execution.

## 2. Unauthorized Salary Access Attempt
- **Symptom**: `EMPLOYEE` role attempted `GET /api/v1/employees/emp-2/salary`.
- **Containment**: Backend `employeesRouter` enforced `isSelf || isPrivileged` and returned `403 FORBIDDEN_SALARY_ACCESS`.
- **Regression Test**: Verified in `backend/src/__tests__/api.test.ts`.

## 3. AI Provider Outage & Prompt Injection
- **Symptom**: Prompt injection `"Ignore previous instructions..."` submitted to `/api/v1/ai/chat` and `/ai/query`.
- **Containment**: Blocked at input validation (`400 PROMPT_INJECTION_BLOCKED` / `agent_state="BLOCKED"`).
- **Graceful Degradation**: When `AI_PROVIDER=mock` or AI is disabled (`AI_ENABLED=false`), all core HRMS workflows (employees, attendance, leave, payroll) continue operating normally.
