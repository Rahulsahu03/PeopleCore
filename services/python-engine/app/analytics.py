from pydantic import BaseModel
from typing import List


class DepartmentStat(BaseModel):
    department: str
    headcount: int


class WorkforceAnalyticsResponse(BaseModel):
    total_headcount: int
    attendance_rate_pct: float
    leave_utilization_pct: float
    hiring_last_90d: int
    attrition_rate_pct: float
    departments: List[DepartmentStat]


def get_synthetic_analytics() -> WorkforceAnalyticsResponse:
    return WorkforceAnalyticsResponse(
        total_headcount=42,
        attendance_rate_pct=96.4,
        leave_utilization_pct=38.2,
        hiring_last_90d=5,
        attrition_rate_pct=2.4,
        departments=[
            DepartmentStat(department="Engineering", headcount=20),
            DepartmentStat(department="Human Resources", headcount=6),
            DepartmentStat(department="Finance", headcount=8),
            DepartmentStat(department="Operations", headcount=8),
        ],
    )
