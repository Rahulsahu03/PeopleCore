from decimal import Decimal, ROUND_HALF_UP, ROUND_DOWN, ROUND_UP
from typing import Literal
from pydantic import BaseModel, Field

RoundingMode = Literal["HALF_UP", "DOWN", "UP"]

ROUNDING_MAP = {
    "HALF_UP": ROUND_HALF_UP,
    "DOWN": ROUND_DOWN,
    "UP": ROUND_UP,
}


class PayrollInput(BaseModel):
    employee_id: str
    basic_salary: Decimal = Field(ge=0)
    allowances: Decimal = Field(default=Decimal("0.00"), ge=0)
    bonuses: Decimal = Field(default=Decimal("0.00"), ge=0)
    overtime_hours: Decimal = Field(default=Decimal("0.00"), ge=0)
    overtime_rate: Decimal = Field(default=Decimal("0.00"), ge=0)
    unpaid_leave_days: Decimal = Field(default=Decimal("0.00"), ge=0)
    working_days_in_period: int = Field(default=22, gt=0)
    deductions: Decimal = Field(default=Decimal("0.00"), ge=0)
    tax_rate: Decimal = Field(default=Decimal("0.10"), ge=0, le=1)
    rounding_mode: RoundingMode = "HALF_UP"


class PayrollResult(BaseModel):
    employee_id: str
    gross_pay: Decimal
    overtime_pay: Decimal
    unpaid_leave_deduction: Decimal
    tax_amount: Decimal
    total_deductions: Decimal
    net_pay: Decimal


def quantize_money(value: Decimal, mode: RoundingMode = "HALF_UP") -> Decimal:
    return value.quantize(Decimal("0.01"), rounding=ROUNDING_MAP[mode])


def calculate_payroll(data: PayrollInput) -> PayrollResult:
    """Calculate employee payroll using exact Decimal arithmetic and configurable rounding."""
    mode = data.rounding_mode
    overtime_pay = quantize_money(data.overtime_hours * data.overtime_rate, mode)
    daily_rate = data.basic_salary / Decimal(data.working_days_in_period)
    unpaid_leave_deduction = quantize_money(daily_rate * data.unpaid_leave_days, mode)

    gross_pay = quantize_money(
        data.basic_salary + data.allowances + data.bonuses + overtime_pay, mode
    )
    taxable_income = max(Decimal("0.00"), gross_pay - unpaid_leave_deduction)
    tax_amount = quantize_money(taxable_income * data.tax_rate, mode)
    total_deductions = quantize_money(data.deductions + unpaid_leave_deduction + tax_amount, mode)
    net_pay = max(Decimal("0.00"), quantize_money(gross_pay - total_deductions, mode))

    return PayrollResult(
        employee_id=data.employee_id,
        gross_pay=gross_pay,
        overtime_pay=overtime_pay,
        unpaid_leave_deduction=unpaid_leave_deduction,
        tax_amount=tax_amount,
        total_deductions=total_deductions,
        net_pay=net_pay,
    )
