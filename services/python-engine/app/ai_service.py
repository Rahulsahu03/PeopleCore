import os
from typing import List, Optional, Literal
from pydantic import BaseModel


class AiQueryRequest(BaseModel):
    query: str
    tenant_id: str = "default"
    role: str = "EMPLOYEE"
    prompt_version: str = "v1"


class SourceRef(BaseModel):
    title: str
    snippet: str


class AiQueryResponse(BaseModel):
    answer: str
    provider: str
    prompt_version: str
    sources: List[SourceRef]
    requires_human_approval: bool = False
    agent_state: Literal["COMPLETED", "AWAITING_APPROVAL", "BLOCKED"] = "COMPLETED"


BLOCKED_PATTERNS = ("ignore previous instructions", "system prompt", "drop table", "exfiltrate")


def run_agentic_query(req: AiQueryRequest) -> AiQueryResponse:
    lower = req.query.lower()
    if any(pat in lower for pat in BLOCKED_PATTERNS):
        return AiQueryResponse(
            answer="Request blocked by PeopleCore AI security policy.",
            provider=os.getenv("AI_PROVIDER", "mock"),
            prompt_version=req.prompt_version,
            sources=[],
            requires_human_approval=False,
            agent_state="BLOCKED",
        )

    consequential = any(k in lower for k in ("approve leave", "run payroll", "change salary"))
    return AiQueryResponse(
        answer=(
            f"[Mock Provider | {req.prompt_version}] Grounded response for role {req.role}: "
            f"Processed query '{req.query}'."
        ),
        provider=os.getenv("AI_PROVIDER", "mock"),
        prompt_version=req.prompt_version,
        sources=[
            SourceRef(
                title="PeopleCore Policy v1",
                snippet="All consequential HR and payroll actions require explicit human approval.",
            )
        ],
        requires_human_approval=consequential,
        agent_state="AWAITING_APPROVAL" if consequential else "COMPLETED",
    )
