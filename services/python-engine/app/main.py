from fastapi import FastAPI
from app.payroll_engine import PayrollInput, PayrollResult, calculate_payroll
from app.analytics import WorkforceAnalyticsResponse, get_synthetic_analytics
from app.ai_service import AiQueryRequest, AiQueryResponse, run_agentic_query

app = FastAPI(
    title="PeopleCore Python Engine",
    version="1.0.0",
    description="Decimal Payroll Engine, Workforce Analytics, and AI/Agentic Service",
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "peoplecore-python-engine"}


@app.get("/ready")
def ready():
    return {"status": "ready"}


@app.post("/payroll/calculate", response_model=PayrollResult)
def payroll_calculate(payload: PayrollInput):
    return calculate_payroll(payload)


@app.get("/analytics/workforce", response_model=WorkforceAnalyticsResponse)
def workforce_analytics():
    return get_synthetic_analytics()


@app.post("/ai/query", response_model=AiQueryResponse)
def ai_query(payload: AiQueryRequest):
    return run_agentic_query(payload)
